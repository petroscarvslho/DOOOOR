import { useState, useEffect } from 'react';

export interface AIConfig {
  provider: 'openai' | 'gemini' | 'groq' | 'openrouter' | 'custom';
  apiKey: string;
  model: string;
  baseUrl: string;
}

const AI_CONFIG_KEY = 'dor.ai.config';

const PROVIDER_DEFAULTS: Record<AIConfig['provider'], { baseUrl: string; model: string; label: string; hint: string }> = {
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    label: 'OpenAI',
    hint: 'Modelos: gpt-4o, gpt-4o-mini, gpt-4.1-mini, o4-mini',
  },
  gemini: {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    model: 'gemini-2.0-flash',
    label: 'Gemini',
    hint: 'Google AI Studio. Modelos: gemini-2.0-flash, gemini-2.5-flash, gemini-2.5-pro',
  },
  groq: {
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama-3.3-70b-versatile',
    label: 'Groq',
    hint: 'Modelos: llama-3.3-70b-versatile, gemma2-9b-it, mixtral-8x7b-32768',
  },
  openrouter: {
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'anthropic/claude-sonnet-4',
    label: 'OpenRouter',
    hint: 'Acesso a Claude, GPT, Gemini, etc. Modelos: anthropic/claude-sonnet-4, openai/gpt-4o-mini',
  },
  custom: {
    baseUrl: '',
    model: '',
    label: 'Custom',
    hint: 'Qualquer API compatível com OpenAI (ex: LM Studio, Ollama, etc.)',
  },
};

export const defaultAIConfig: AIConfig = {
  provider: 'openai',
  apiKey: '',
  model: PROVIDER_DEFAULTS.openai.model,
  baseUrl: PROVIDER_DEFAULTS.openai.baseUrl,
};

export function loadAIConfig(): AIConfig {
  try {
    const raw = localStorage.getItem(AI_CONFIG_KEY);
    if (!raw) return defaultAIConfig;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && typeof parsed.apiKey === 'string') {
      return { ...defaultAIConfig, ...parsed };
    }
    return defaultAIConfig;
  } catch {
    return defaultAIConfig;
  }
}

export function saveAIConfig(config: AIConfig): void {
  try {
    localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(config));
  } catch {
    console.error('[DOR] Failed to save AI config');
  }
}

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: AIConfig) => void;
  initialConfig: AIConfig;
}

export function AISettingsModal({ isOpen, onClose, onSave, initialConfig }: AISettingsModalProps) {
  const [config, setConfig] = useState<AIConfig>(initialConfig);
  const [showKey, setShowKey] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
  const [testError, setTestError] = useState('');
  const [urlError, setUrlError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setConfig(initialConfig);
      setTestStatus('idle');
      setTestError('');
    }
  }, [isOpen, initialConfig]);

  if (!isOpen) return null;

  function validateURL(url: string): boolean {
    if (!url.trim()) return true; // Empty is ok for non-custom providers
    try {
      const parsed = new URL(url);
      const isHttps = parsed.protocol === 'https:';
      const isLocalhost = parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
      return isHttps || isLocalhost;
    } catch {
      return false;
    }
  }

  function handleProviderChange(provider: AIConfig['provider']) {
    const defaults = PROVIDER_DEFAULTS[provider];
    setConfig(prev => ({
      ...prev,
      provider,
      baseUrl: defaults.baseUrl,
      model: defaults.model,
    }));
    setTestStatus('idle');
    setUrlError('');
  }

  async function handleTest() {
    if (!config.apiKey.trim()) {
      setTestStatus('error');
      setTestError('Insira uma API key');
      return;
    }

    // Validate URL for custom providers
    if (config.provider === 'custom' && config.baseUrl.trim() && !validateURL(config.baseUrl)) {
      setTestStatus('error');
      setTestError('URL deve começar com https:// (ou http://localhost para desenvolvimento)');
      return;
    }

    setTestStatus('testing');
    setTestError('');

    try {
      let res: Response;

      if (config.provider === 'gemini') {
        const geminiUrl = `${config.baseUrl}/models/${config.model}:generateContent?key=${config.apiKey}`;
        res = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Responda apenas: OK' }] }],
            generationConfig: { maxOutputTokens: 10 },
          }),
        });
      } else {
        res = await fetch(`${config.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.apiKey}`,
          },
          body: JSON.stringify({
            model: config.model,
            messages: [{ role: 'user', content: 'Responda apenas: OK' }],
            max_tokens: 10,
          }),
        });
      }

      if (!res.ok) {
        const body = await res.text();
        throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
      }

      setTestStatus('ok');
    } catch (err) {
      setTestStatus('error');
      setTestError(err instanceof Error ? err.message : 'Erro desconhecido');
    }
  }

  function handleSave() {
    // Validate URL if custom provider
    if (config.provider === 'custom' && config.baseUrl.trim() && !validateURL(config.baseUrl)) {
      setUrlError('URL deve começar com https:// ou http://localhost');
      return;
    }
    saveAIConfig(config);
    onSave(config);
    onClose();
  }

  const providerInfo = PROVIDER_DEFAULTS[config.provider];

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Configurações de IA">
      <div className="ai-settings-modal" onClick={e => e.stopPropagation()}>
        <div className="ai-settings-header">
          <h3>Assistente IA — Configuração</h3>
          <button type="button" className="ghost-button" onClick={onClose} aria-label="Fechar">✕</button>
        </div>

        <div className="ai-settings-body">
          {/* Provider */}
          <label className="ai-settings-field">
            <span className="ai-settings-label">Provedor</span>
            <div className="ai-provider-grid">
              {(Object.keys(PROVIDER_DEFAULTS) as AIConfig['provider'][]).map(p => (
                <button
                  key={p}
                  type="button"
                  className={`ai-provider-btn ${config.provider === p ? 'active' : ''}`}
                  onClick={() => handleProviderChange(p)}
                >
                  {PROVIDER_DEFAULTS[p].label}
                </button>
              ))}
            </div>
            <span className="ai-settings-hint">{providerInfo.hint}</span>
          </label>

          {/* API Key */}
          <label className="ai-settings-field">
            <span className="ai-settings-label">API Key</span>
            <div className="ai-key-row">
              <input
                type={showKey ? 'text' : 'password'}
                value={config.apiKey}
                onChange={e => { setConfig(prev => ({ ...prev, apiKey: e.target.value })); setTestStatus('idle'); }}
                placeholder="sk-..."
                className="ai-settings-input"
                autoComplete="off"
              />
              <button type="button" className="ghost-button ai-toggle-key" onClick={() => setShowKey(!showKey)}>
                {showKey ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            <span className="ai-settings-hint">Sua key fica salva apenas no localStorage do seu navegador.</span>
          </label>

          {/* Model */}
          <label className="ai-settings-field">
            <span className="ai-settings-label">Modelo</span>
            <input
              type="text"
              value={config.model}
              onChange={e => setConfig(prev => ({ ...prev, model: e.target.value }))}
              placeholder="gpt-4o-mini"
              className="ai-settings-input"
            />
          </label>

          {/* Base URL (only show for custom) */}
          {config.provider === 'custom' && (
            <label className="ai-settings-field">
              <span className="ai-settings-label">URL Base</span>
              <input
                type="text"
                value={config.baseUrl}
                onChange={e => {
                  const newUrl = e.target.value;
                  setConfig(prev => ({ ...prev, baseUrl: newUrl }));
                  if (newUrl.trim() && !validateURL(newUrl)) {
                    setUrlError('URL deve começar com https:// ou http://localhost');
                  } else {
                    setUrlError('');
                  }
                }}
                placeholder="https://api.example.com/v1"
                className={`ai-settings-input ${urlError ? 'error' : ''}`}
              />
              {urlError && <span className="ai-settings-error">{urlError}</span>}
            </label>
          )}

          {/* Test connection */}
          <div className="ai-settings-test">
            <button
              type="button"
              className="ghost-button"
              onClick={handleTest}
              disabled={testStatus === 'testing'}
            >
              {testStatus === 'testing' ? 'Testando…' : 'Testar conexão'}
            </button>
            {testStatus === 'ok' && <span className="ai-test-ok">Conexão OK</span>}
            {testStatus === 'error' && <span className="ai-test-error">{testError}</span>}
          </div>
        </div>

        <div className="ai-settings-footer">
          <button type="button" className="ghost-button" onClick={onClose}>Cancelar</button>
          <button
            type="button"
            className="primary-button"
            onClick={handleSave}
            disabled={!config.apiKey.trim() || !config.model.trim() || Boolean(urlError)}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
