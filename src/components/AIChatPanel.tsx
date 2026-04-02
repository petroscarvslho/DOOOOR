import { useState, useRef, useEffect, useCallback } from 'react';
import type { AttendanceForm, SavedAttendance } from '../types';
import { type AIConfig, loadAIConfig } from './AISettingsModal';

interface AIChatPanelProps {
  form: AttendanceForm;
  historyItems: SavedAttendance[];
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/* ── Build clinical context from form ── */

function buildClinicalContext(form: AttendanceForm, historyItems: SavedAttendance[]): string {
  const parts: string[] = [];

  parts.push('## Contexto clínico atual');

  if (form.patientName.trim()) {
    parts.push(`**Paciente:** ${form.patientName.trim()}`);
  }
  if (form.patientBirthDate) {
    parts.push(`**Nascimento:** ${form.patientBirthDate}`);
  }
  if (form.chiefComplaint.trim()) {
    parts.push(`**Queixa principal:** ${form.chiefComplaint.trim()}`);
  }
  if (form.painScore) {
    parts.push(`**NRS:** ${form.painScore}/10`);
  }
  if (form.pegPainAverage || form.pegEnjoyment || form.pegGeneralActivity) {
    parts.push(`**PEG:** Dor ${form.pegPainAverage || '?'} | Prazer ${form.pegEnjoyment || '?'} | Atividade ${form.pegGeneralActivity || '?'}`);
  }
  if (form.painDuration) {
    parts.push(`**Duração da dor:** ${form.painDuration}`);
  }
  if (form.painPrimaryLocation) {
    parts.push(`**Localização:** ${form.painPrimaryLocation}`);
  }
  if (form.painCharacter) {
    parts.push(`**Caráter:** ${form.painCharacter}`);
  }
  if (form.painRadiation) {
    parts.push(`**Irradiação:** ${form.painRadiation}`);
  }
  if (form.mainHypothesis?.trim()) {
    parts.push(`**Hipótese:** ${form.mainHypothesis.trim()}`);
  }
  if (form.syndromeOrTargetRegion) {
    parts.push(`**Síndrome/Região-alvo:** ${form.syndromeOrTargetRegion}`);
  }
  if (form.redFlags?.trim()) {
    parts.push(`**Red flags:** ${form.redFlags.trim()}`);
  }
  if (form.allergies?.trim()) {
    parts.push(`**Alergias:** ${form.allergies.trim()}`);
  }
  if (form.careBranch) {
    parts.push(`**Ramo:** ${form.careBranch}`);
  }
  if (form.conduct?.trim()) {
    parts.push(`**Conduta atual:** ${form.conduct.trim()}`);
  }
  if (form.instrumentScores && Object.keys(form.instrumentScores).length > 0) {
    const scores = Object.entries(form.instrumentScores)
      .map(([_k, v]) => `${v.label}: ${v.score}/${v.max}`)
      .join(', ');
    parts.push(`**Instrumentos:** ${scores}`);
  }

  // Previous history summary
  if (historyItems.length > 0) {
    parts.push('\n## Consultas anteriores (resumo)');
    const recent = historyItems.slice(0, 5);
    for (const h of recent) {
      const line = [
        h.appointmentDate,
        h.form.painScore ? `NRS ${h.form.painScore}` : '',
        h.form.mainHypothesis?.trim() || '',
        h.form.conduct?.trim() ? `Conduta: ${h.form.conduct.trim().slice(0, 100)}` : '',
      ].filter(Boolean).join(' · ');
      parts.push(`- ${line}`);
    }
  }

  return parts.join('\n');
}

const SYSTEM_PROMPT = `Você é um assistente clínico para apoio à decisão em clínica da dor. Você ajuda o médico a raciocinar sobre diagnóstico diferencial, conduta terapêutica, escolha de procedimentos, doses de medicamentos e interpretação de instrumentos clínicos.

Regras:
- Responda SEMPRE em português brasileiro (pt-BR)
- Seja objetivo e direto — o médico está em consulta
- Cite diretrizes quando relevante (IASP, ASRA, SBA, SBED)
- Deixe claro quando algo é controverso ou depende de protocolo local
- NUNCA substitua a decisão médica — você é ferramenta de apoio
- Use formatação concisa: bullets curtos, sem parágrafos longos
- Se o contexto do paciente estiver disponível, use-o para personalizar a resposta

Você tem acesso ao contexto clínico do paciente atual e ao histórico de consultas anteriores.`;

/* ── Main Component ── */

export function AIChatPanel({ form, historyItems, isOpen, onClose, onOpenSettings }: AIChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [config, setConfig] = useState<AIConfig>(loadAIConfig);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Reload config when panel opens
  useEffect(() => {
    if (isOpen) {
      setConfig(loadAIConfig());
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    if (!config.apiKey) {
      setError('Configure sua API key primeiro.');
      return;
    }

    setError('');
    setInput('');
    const userMsg: ChatMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    // Build messages array with context
    const clinicalContext = buildClinicalContext(form, historyItems);
    const apiMessages = [
      { role: 'system' as const, content: `${SYSTEM_PROMPT}\n\n${clinicalContext}` },
      ...messages.filter(m => m.role !== 'system').map(m => ({ role: m.role, content: m.content })),
      { role: 'user' as const, content: text },
    ];

    try {
      abortRef.current = new AbortController();

      let assistantContent: string;

      if (config.provider === 'gemini') {
        // Google Gemini API uses a different format
        const geminiContents = [
          // System instruction as first user turn
          { role: 'user', parts: [{ text: `${SYSTEM_PROMPT}\n\n${clinicalContext}\n\nEntendido, estou pronto para ajudar.` }] },
          { role: 'model', parts: [{ text: 'Entendido. Estou pronto para ajudar com o caso clínico. Como posso ajudar?' }] },
          // Conversation history
          ...messages.filter(m => m.role !== 'system').map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }],
          })),
          // Current message
          { role: 'user', parts: [{ text }] },
        ];

        const geminiUrl = `${config.baseUrl}/models/${config.model}:generateContent?key=${config.apiKey}`;
        const res = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: geminiContents,
            generationConfig: { maxOutputTokens: 2048, temperature: 0.4 },
          }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          const body = await res.text();
          throw new Error(`HTTP ${res.status}: ${body.slice(0, 300)}`);
        }

        const data = await res.json();
        assistantContent = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sem resposta.';
      } else {
        // OpenAI-compatible API (OpenAI, Groq, OpenRouter, custom)
        const res = await fetch(`${config.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.apiKey}`,
          },
          body: JSON.stringify({
            model: config.model,
            messages: apiMessages,
            max_tokens: 2048,
            temperature: 0.4,
          }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          const body = await res.text();
          throw new Error(`HTTP ${res.status}: ${body.slice(0, 300)}`);
        }

        const data = await res.json();
        assistantContent = data.choices?.[0]?.message?.content || 'Sem resposta.';
      }

      setMessages(prev => [...prev, { role: 'assistant', content: assistantContent }]);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        // User cancelled
      } else {
        const msg = err instanceof Error ? err.message : 'Erro desconhecido';
        setError(msg);
        // Remove last user message on error so they can try again
        setMessages(prev => prev.slice(0, -1));
        setInput(text);
      }
    } finally {
      setIsLoading(false);
      abortRef.current = null;
    }
  }, [input, isLoading, config, form, historyItems, messages]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleCancel() {
    abortRef.current?.abort();
    setIsLoading(false);
  }

  function handleClear() {
    setMessages([]);
    setError('');
  }

  if (!isOpen) return null;

  const hasKey = Boolean(config.apiKey);

  return (
    <div className="ai-chat-panel" role="complementary" aria-label="Assistente IA">
      {/* Header */}
      <div className="ai-chat-header">
        <div className="ai-chat-title">
          <span className="ai-chat-icon" aria-hidden="true">🤖</span>
          <span>Assistente IA</span>
          {hasKey && <span className="ai-chat-provider">{config.provider}</span>}
        </div>
        <div className="ai-chat-header-actions">
          <button type="button" className="ghost-button ai-chat-btn" onClick={onOpenSettings} title="Configurações">
            ⚙
          </button>
          {messages.length > 0 && (
            <button type="button" className="ghost-button ai-chat-btn" onClick={handleClear} title="Limpar chat">
              🗑
            </button>
          )}
          <button type="button" className="ghost-button ai-chat-btn" onClick={onClose} title="Fechar">
            ✕
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="ai-chat-messages">
        {!hasKey && (
          <div className="ai-chat-setup">
            <p>Configure sua API key para usar o assistente IA.</p>
            <p className="ai-chat-setup-hint">
              Compatível com <strong>OpenAI</strong>, <strong>Groq</strong>, <strong>OpenRouter</strong> (acessa Claude, GPT, Gemini) e qualquer API OpenAI-compatible.
            </p>
            <button type="button" className="primary-button" onClick={onOpenSettings}>
              Configurar API
            </button>
          </div>
        )}

        {hasKey && messages.length === 0 && (
          <div className="ai-chat-welcome">
            <p className="ai-chat-welcome-title">Assistente clínico pronto</p>
            <p className="ai-chat-welcome-hint">
              O contexto do paciente atual é enviado automaticamente. Pergunte sobre diagnóstico diferencial, condutas, doses, ou peça uma revisão do caso.
            </p>
            <div className="ai-chat-suggestions">
              {[
                'Qual o diagnóstico diferencial mais provável?',
                'Sugira conduta baseada no quadro atual',
                'Quais bloqueios são indicados nesse caso?',
                'Resuma o caso para encaminhamento',
              ].map((suggestion, i) => (
                <button
                  key={i}
                  type="button"
                  className="ai-suggestion-chip"
                  onClick={() => { setInput(suggestion); inputRef.current?.focus(); }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`ai-chat-msg ai-chat-msg-${msg.role}`}>
            <div className="ai-chat-msg-bubble">
              {msg.role === 'assistant' ? (
                <div className="ai-chat-msg-content" dangerouslySetInnerHTML={{ __html: formatAIResponse(msg.content) }} />
              ) : (
                <div className="ai-chat-msg-content">{msg.content}</div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="ai-chat-msg ai-chat-msg-assistant">
            <div className="ai-chat-msg-bubble">
              <div className="ai-typing-indicator">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="ai-chat-error">
            <span>{error}</span>
            <button type="button" className="ghost-button" onClick={() => setError('')}>✕</button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {hasKey && (
        <div className="ai-chat-input-area">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Pergunte algo sobre o caso..."
            rows={2}
            disabled={isLoading}
            className="ai-chat-input"
          />
          <div className="ai-chat-input-actions">
            {isLoading ? (
              <button type="button" className="ghost-button ai-send-btn" onClick={handleCancel}>
                Parar
              </button>
            ) : (
              <button
                type="button"
                className="primary-button ai-send-btn"
                onClick={handleSend}
                disabled={!input.trim()}
              >
                Enviar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Simple markdown-like formatting ── */

function escapeHTML(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return text.replace(/[&<>"']/g, char => map[char]);
}

function formatAIResponse(text: string): string {
  // First, escape all HTML entities to prevent XSS
  const escaped = escapeHTML(text);
  
  return escaped
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Code inline
    .replace(/`(.+?)`/g, '<code>$1</code>')
    // Line breaks
    .replace(/\n/g, '<br/>')
    // Bullet points
    .replace(/<br\/>- /g, '<br/>• ')
    .replace(/^- /g, '• ');
}
