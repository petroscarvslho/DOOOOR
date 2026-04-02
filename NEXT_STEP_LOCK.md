# Next Step Lock

## Status atual
- **Módulo Documentos**: MVP avançado ✅ (10 templates, validação obrigatória, aviso de responsabilidade)
- **Roadmap Pré-Capacitor**: Etapas 0-8 quase todas concluídas ✅.
- Etapa 0 (Documentos MVP) ✅ — 10 templates, validação, aviso, receituário, solicitação exames. Pendente: histórico, PDF, TCLE inline.
- Etapa 1 (Dados clínicos) ✅ — descricaoTecnica, condutas, terceiraLinha, cross-links.
- Etapa 2 (Robustez código) ✅ — error logging, null checks, meta tags.
- Etapa 3 (CSS cleanup) ✅ — 201 linhas mortas removidas, duplicados consolidados.
- Etapa 4 (Performance React) ✅ — React.memo, utility classes, inline styles migrados.
- Etapa 5 (Bundle) ✅ — **642 kB → 354 kB (-45%)**. Dynamic imports. Zero warnings.
- Etapa 6 (UX polish) ✅ — Touch targets WCAG, empty states, print CSS, red flags estruturados.
- Etapa 7 (Testes) ✅ — **531 testes**, 18 arquivos.
- Etapa 8 (Docs) ✅ — CLAUDE.md, ROTEIRO.md, ROADMAP, TCLEs.
- Totais: 34 bloqueios, 83 doses, 29 protocolos, 22 condutas, 8 templates documentos.
- Build: **359 kB / 100 kB gzip** + DocumentsSection chunk 38 kB.

## Próximo passo travado
- **Etapa 0.3 restante — Refinamento do Módulo Documentos**:
  1. Histórico de documentos gerados (localStorage)
  2. Exportar como PDF (print CSS dedicado ou jsPDF)
  3. Templates customizáveis pelo usuário
  4. Campos CID-10 com autocomplete
  5. TCLE inline (pré-preenchido do procedimento)
  6. Assinatura digital (placeholder ICP-Brasil)
  7. Log de consentimento CID
- Após Etapa 0 completa → **Capacitor (iOS/Android)**

## Fora do próximo ciclo
- Login.
- Firebase.
- Sincronização online.
- Dashboard complexo.
- Dark mode (removido do roadmap).
