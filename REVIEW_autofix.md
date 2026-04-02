# Revisão Automática — Projeto DOR

> Última execução: 2026-04-02 (scheduled task automático)

---

## Resultado da revisão

| Verificação | Status |
|---|---|
| `npx tsc --noEmit` | ✅ 0 erros |
| `npm run build` | ✅ OK (453ms, 21 chunks) |
| Cross-links protocolos (relacionados) | ✅ 0 IDs inválidos (29 protocolos) |
| Cross-links bloqueios (protocolosRelacionados) | ✅ 0 IDs inválidos (34 bloqueios) |
| Doses — campos obrigatórios | ✅ 83 medicamentos |
| Instrumentos | ✅ 19 instrumentos |
| Referência | ✅ 55 IDs |
| Condutas | ✅ 22 pathways |
| `console.log` acidentais | ✅ Nenhum encontrado |
| Hooks mortos importados | ✅ Não importados (useBackup, useHistory, usePatients) |
| Imports/variáveis não usados | ✅ Limpo (strict unused habilitado no tsconfig) |

---

## Autofixes aplicados

Nenhum — projeto está limpo. Nenhuma correção necessária.

---

## Pendências que precisam de decisão humana

Nenhuma detectada nesta revisão.

---

## Bundle size (produção)

| Chunk | Tamanho | Gzip |
|---|---|---|
| index (principal) | 359.77 kB | 100.16 kB |
| CSS | 104.54 kB | 19.62 kB |
| condutas (lazy) | 101.67 kB | 26.11 kB |
| instrumentos (lazy) | 78.74 kB | 16.50 kB |
| examGuide (lazy) | 68.72 kB | 19.32 kB |
| referencia (lazy) | 54.68 kB | 19.24 kB |
| bloqueios (lazy) | 53.39 kB | 16.01 kB |
| doses (lazy) | 53.19 kB | 16.90 kB |
| protocolos (lazy) | 48.31 kB | 16.67 kB |
| DocumentsSection (lazy) | 43.25 kB | 9.90 kB |
| exameFisico (lazy) | 22.16 kB | 5.76 kB |
| Componentes lazy (9) | 0.93–8.57 kB cada | — |

Bundle principal: **359.77 kB (100.16 kB gzip)**. 21 chunks totais. Code-splitting ativo.

---

## Comparativo com revisão anterior (2026-04-01)

| Métrica | 2026-04-01 | 2026-04-02 | Δ |
|---|---|---|---|
| Protocolos | 29 | 29 | 0 |
| Bloqueios | 34 | 34 | 0 |
| Doses | 83 | 83 | 0 |
| Condutas | 22 | 22 | 0 |
| Bundle principal | 360 kB | 360 kB | 0 |
| Bundle gzip | 100 kB | 100 kB | 0 |
| Chunks | 21 | 21 | 0 |

> Nenhuma mudança de dados clínicos ou bundle desde a última revisão. Projeto estável.

---

## Resumo executivo

Projeto DOR está saudável. Type check limpo (0 erros), build OK (453ms, 21 chunks), cross-links 100% válidos (29 protocolos + 34 bloqueios, 0 IDs inválidos), nenhum `console.log` acidental, hooks mortos não importados, nenhum import ou variável não usados. Nenhum autofix necessário — código está limpo. Sexto dia consecutivo sem mudanças (2026-03-29 → 2026-04-02). Total de 220+ entradas de dados clínicos validadas. O próximo passo travado (NEXT_STEP_LOCK) é refinamento do Módulo Documentos (histórico, PDF export, TCLE inline) antes do Capacitor.
