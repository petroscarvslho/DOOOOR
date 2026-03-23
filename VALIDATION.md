# Validation

## Objetivo
- Garantir validação real, simples e repetível a cada ciclo.
- Usar build, checagem manual e evidência visual sem transformar o projeto em processo pesado.

## Validação mínima por ciclo
1. Rodar `npm run build`.
2. Abrir o app com `npm run dev` quando a mudança afetar fluxo, estado ou interface.
3. Validar apenas o fluxo tocado no ciclo atual.
4. Registrar risco de regressão real no fechamento.
5. Dizer explicitamente se houve ou não evidência visual por screenshot.

## Regra de screenshot
- Screenshot é desejável quando o ciclo alterar interface, layout, fluxo visível ou estado exibido.
- Screenshot é complementar.
- Screenshot não substitui build nem teste manual.
- Se a captura não for prática ou não estiver disponível nesta sessão, isso deve ser dito explicitamente no fechamento, sem bloquear o ciclo.

## Screenshots mínimos
- `Print 1`: estado inicial da área alterada.
- `Print 2`: ação principal executada.
- `Print 3`: resultado final visível após a ação, quando houver.

## Fluxos base que devem continuar íntegros
- Preencher atendimento.
- Salvar paciente no cadastro local.
- Salvar atendimento no histórico local.
- Carregar paciente salvo.
- Carregar atendimento salvo.
- Exportar backup JSON.
- Importar backup JSON.
- Editar e restaurar modelos.
- Visualizar e imprimir texto final.

## Fechamento do ciclo
- Informar o comando executado para validação.
- Informar o que foi validado manualmente.
- Informar se houve screenshot.
- Se não houve screenshot, dizer isso explicitamente e o motivo quando necessário.
