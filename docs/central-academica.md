# Central acadêmica pessoal

Acesso: Portal do Aluno → Estudos → Minha central acadêmica.

- Cadastro e edição de disciplinas, docentes, notas de etapa e frequência; simulador separado usa as fórmulas existentes do IFCE.
- Agenda mensal em lista, tarefas concluídas/reabertas, revisões, horários semanais com detecção de sobreposição e metas quantitativas.
- Alertas internos de prazos e desempenho (não push). Central Pé-de-Meia usa a calculadora de frequência existente e links oficiais; não consulta pagamentos.
- Relatório via impressão do navegador, opção Salvar como PDF; sem servidor.
- Registros manuais, por padrão em memória. Opt-in de persistência local por UID e caminho da instalação; não criptografado e não apropriado para dispositivos compartilhados. Logout limpa memória e interface; cópia opt-in permanece até apagar/desativar. Não há sincronização entre aparelhos. Não grava Firestore.
- Offline durante sessão já aberta; cache público de JS permite recuperação quando disponível, mas login/recarga podem exigir rede. Não se contorna autenticação.
- Calendário pessoal, não calendário institucional sincronizado. Aplicação para outras escolas não foi alterada; o módulo está separado e poderá ser adaptado a outras regras sem mudar créditos.

## Homologação

Executar npm run test:ui. No navegador e celular: entrar com conta de teste, cadastrar/editar/excluir disciplina, agenda, meta e horário; verificar conflito, alertas, teclado, leitor de tela, modo tranquilo, impressão PDF, modo offline com sessão aberta, armazenamento opt-in, saída e login com outra conta, exclusão e erro de armazenamento. Conferir também calculadoras originais. Não usar dados reais nos testes.

Fontes: ROD arts. 97–105 (https://portal.ifce.edu.br/campus/acarau/ensino/regulamento-de-organizacao-didatica-rod/); MEC (https://www.gov.br/mec/pt-br/pe-de-meia).
