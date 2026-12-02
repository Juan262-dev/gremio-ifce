# IFCE — Pré-homologação técnica do lançamento 2027

**Resultado atual: NÃO HOMOLOGADO / NÃO PUBLICAR.**

Este documento identifica o que o código permite testar antes do primeiro
uso regular do aplicativo. Foi informado pelo responsável pelo projeto que
o Grêmio pretende iniciar uso no próximo ano. A declaração de autoria
autoriza desenvolvimento e revisão de código, mas **não confirma que o
Firebase esteja vazio**, nem constitui ata de homologação institucional.

## Critérios e evidências

| Verificação | Estado | Evidência ou próximo procedimento |
| --- | --- | --- |
| Portal e Painel preservam identidade visual original | Em teste | CI de navegação e inspeção visual em computador/celular |
| Quarentena de listas antigas de e-mails em eventos/enquetes | Código e emulador | Firestore Rules v2 exigem privacidadeVersao=2, sem expor dados legados a estudantes |
| Um voto privado por UID, total consistente e transacional | Código e emulador | tests/firestore.test.cjs; bloqueia segundo voto e leitura cruzada |
| Vagas e fila de espera concorrentes no servidor | Código e emulador | functions/event-service.cjs e tests/ifce-eventos-v2.test.cjs |
| Conferência por carteirinha e presença privada | Código e emulador | admin-carteirinhas.js e regras presencas_eventos |
| Migração real dos dados antigos de alunos | **PENDENTE** | Análise do Firebase original, backup real/restauração, validação UID e operação autorizada |
| Direitos de licença, marca e mídias de terceiros | **PENDENTE** | Documento de titularidade do código e revisão de uso da marca IFCE e material ENEM |
| Firebase Functions e índice implantados | **PENDENTE** | Testar em projeto temporário, IAM, custos, monitoramento e versão compatível |
| Exclusão de dados, atividades e relatórios integrados | **PENDENTE** | Alguns fluxos antigos foram bloqueados até integrar subcoleções privadas |
| Backup real criptografado e restauração demonstrada | **PENDENTE** | Operação pela TI, conta institucional, logs sem PII, prova de recuperação |
| Homologação funcional com duas contas de alunos + gestão | **PENDENTE** | Testar voto, evento cheio, cancelamento, primeira pessoa da fila, presença, relatórios |
| Aprovação institucional documentada | **PENDENTE** | Responsável da escola/direção deve confirmar finalidade, dados, direitos e liberação |

## Chave de liberação dos eventos (fail closed)

As Cloud Functions do IFCE agora **recusam inscrições e cancelamentos**
se o documento `config/sistema` estiver ausente ou não contiver
**todas** as condições explícitas:

- `eventosV2Habilitados: true`
- `manutencao: false`
- `painelCongelado: false`
- `privacidadeMigracaoBloqueada: false`

O valor `eventosV2Habilitados` **não deve ser ativado** antes de
comprovar que a migração, as regras, os índices e as Functions estão
implantados conjuntamente, que os dados estão isolados e que o backup
foi restaurado com sucesso em homologação. A direção/TI precisa
autorizar a liberação, com contas fictícias e evidências arquivadas.

Sem calendário ISO válido no evento, a função também recusa inscrições,
impedindo acesso a eventos com datas incorretas. Esta é uma proteção
de servidor: não depende de a interface esconder botões.

## Avanços no Painel e no Portal — PR de preparação

- **Diagnóstico da implantação no Painel TI**: lê apenas o ID do projeto
  configurado e `config/sistema` do servidor. Regras realmente publicadas,
  índices, Cloud Functions e dados antigos permanecem **a verificar
  manualmente**; o botão não escreve no Firebase nem declara homologação.
- **Eventos**: resumo de inscrições e vagas exige contagens válidas e
  modelo v2; relatório de totais sem e-mails, consulta de presenças privadas
  somente pelo administrador habilitado e exportação individual restrita à TI
  com confirmação sobre a sensibilidade do arquivo.
- **Exclusão de dados**: foram bloqueados fluxos de exclusão direta,
  exclusão em massa e marcação prematura de pedidos como concluídos.
  Novo inventário de documentos principais é **somente leitura** e admite
  explicitamente que votos, inscrições, presenças, Auth, vínculos indiretos
  e backups requerem processo institucional. Não é ainda um mecanismo
  de apagamento completo nem autorização para ignorar pedidos de titulares.
- **Celular e conexão lenta**: aviso de modo offline, mensagens acessíveis,
  alertas de falhas de leitura sem repetição excessiva e botões de
  tamanho adequado no celular; a identidade visual existente é preservada.

**Nada é publicado automaticamente** neste PR. A TI deve definir
procedimento operacional e prazo para atender pedidos de titulares antes
do uso regular. Uma futura operação destrutiva precisa de backend
autorizado, política de retenção e backup comprovado.

## Portal de eventos e cache offline mais seguros

Esta rodada **não altera** `firestore.rules` nem publica nada no Firebase.
O Portal consulta `config/sistema` e somente mostra botões de inscrição
quando `eventosV2Habilitados: true` e os três bloqueios de manutenção
estiverem explicitamente desativados. Caso contrário, mostra o estado
atual e informa que operações permanecem em preparação.

O Portal evita cliques duplicados, mostra resultado correto de cancelamento
e recarrega somente a inscrição privada do aluno após uma ação concluída.
O cache offline aceita apenas recursos públicos da interface, não guarda
páginas administrativas, parâmetros de URL ou respostas HTTP de erro.

As mudanças não garantem que as Cloud Functions estejam implantadas,
não substituem uma auditoria real do Firebase nem liberam dados antigos.

## Auditoria de regressão mais rigorosa

Os testes de privacidade foram ajustados ao estado atual deste PR:
o limite permitido de referências aos antigos campos `votosAlunos`,
`inscritos` e `espera` foi reduzido nos arquivos que já usam o
modelo privado. Assim, uma mudança futura não pode reintroduzir
silenciosamente campos pessoais nesses locais.

Ainda há leitores legados em partes do Painel e das regras para
compatibilidade e quarentena, que exigem substituição antes de uma
homologação completa.

## Relatórios de atividades sem contagens fictícias

O Painel não apresenta mais **zero presenças** como resultado inventado.
O relatório consulta os registros da subcoleção privada de presenças
apenas com permissão administrativa; caso a consulta seja negada, mostra
"não disponíveis para esta conta" em vez de divulgar dados ou afirmar
uma contagem incorreta. As interfaces não recebem listas de e-mails
de estudantes para produzir esse total.

## Proteção contra documentos órfãos

O Firestore **não apaga subcoleções automaticamente** quando o documento
pai é excluído. As regras desta fase bloqueiam exclusão direta de enquetes e
eventos, e o Painel explica a restrição. Isso preserva vínculos de votos e
inscrições privadas e evita deixar registros pessoais sem o evento de origem.

Para reativar a exclusão definitivamente, a TI deverá implementar fluxo
controlado de retenção/expurgo, com autorização, exclusão transacional ou
processamento paginado das subcoleções, auditoria e testes de restauração.
Nenhuma exclusão foi feita em dados reais.

## Sequência de lançamento — sem atalhos

1. Confirmar que o projeto Firebase de produção ainda não está em uso,
   por auditoria com autorização da TI, e identificar eventuais registros
   existentes. Nunca pressupor banco vazio apenas pela data de lançamento.
2. Preparar backup Firestore real protegido, exportação Auth e demais
   dados necessários; comprovar restauração **num projeto de ensaio**.
3. Ativar manutenção, congelamento do painel e
   \`privacidadeMigracaoBloqueada: true\` em \`config/sistema\`.
   Preservar acesso técnico de recuperação.
4. Aplicar, em ambiente de ensaio, as regras, índices, Cloud Functions
   e clientes **compatíveis entre si**. Não implantar partes isoladas.
5. Rodar \`migrate-ifce-v2.cjs\` primeiro em modo somente leitura,
   conferir contagens e UIDs sem salvar dados identificáveis em logs.
6. Executar migração controlada apenas após autorização, backup
   concluído e restauração ensaiada. Conferir que \`votosAlunos\`,
   \`inscritos\` e \`espera\` foram removidos dos documentos legíveis
   por estudantes. Se houver presenças antigas, parar e revisar.
7. Testar contas fictícias de aluno A, aluno B e gestor, privilégios,
   carteira, votação dupla, inscrição, fila/cancelamento, exportação e
   bloqueios. Registrar resultado sem e-mails nem senhas.
8. Concluir adaptações que ainda estão pendentes no Painel, sobretudo
   exclusão de dados e relatórios históricos, antes de ativar módulos.
9. Revisar direitos de uso de marca, logotipos, imagens, conteúdo
   educativo e definir licenciamento compatível.
10. Somente depois da revisão técnica e aprovação documentada da
    instituição, liberar manutenção e publicar via processo controlado.

## Evidência automatizada

- \`npm run test:ui\`
- \`npm run test:rules\` (Firestore Emulator)
- \`npm run test:privacy:migrate\`
- \`npm run test:privacy:backend\`
- \`npm run test:privacy:audit\`
- \`npm run test:operations\`
- \`npm run test:template:rules\`

Passar nos testes acima **não é homologação institucional** e
**não confirma o conteúdo do Firestore de produção**.

A publicação, a migração real e a habilitação de novos módulos devem
ficar bloqueadas até a finalização da lista, verificação de backups e
aceite documentado por quem responde pela escola.

## Validação reforçada de datas e contadores (preparação)

O servidor só aceita eventos v2 cujos campos `vagas`, `inscritosCount`,
`esperaCount` e `proximaOrdem` existam como **números inteiros válidos**.
Campo ausente, texto ou valor incoerente impede inscrição/cancelamento em vez
de ser convertido silenciosamente em zero. O valor explícito `vagas: 0`
continua representando um evento sem limite de vagas.

No Painel, resumos com `vagas` ausente mostram inconsistência, e o
calendário impede criar eventos com datas impossíveis ou anteriores ao dia
atual de **America/Fortaleza**. A checagem de servidor continua obrigatória.

Essas verificações usam dados fictícios nos testes e **não corrigem registros
reais automaticamente**. Não houve migração, alteração de regras publicadas,
homologação, deploy nem liberação de inscrições por essa mudança.


## Experiência de 2027 — seis melhorias adicionais (PR independente)

1. **Notificações dentro do Portal:** a central existente lista a situação
   de inscrições v2 da conta atual (confirmada/espera), sem persistir
   e-mails, UIDs, notificações ou tokens em novas coleções.
2. **Busca e filtros:** pesquisa local nos avisos, eventos, materiais e estudos
   já acessíveis ao estudante, com mês, tipo e situação; os dados não
   são recuperados globalmente por busca de texto no Firestore.
3. **Envios duplicados:** proteção adicional na aba ativa para sugestão,
   reivindicação e material, com liberação da trava após sucesso/falha.
   Inscrições v2 continuam usando transações existentes no backend.
   A trava de cliente **não equivale** a idempotência entre dispositivos.
4. **Acessibilidade:** teclado para etapas do onboarding, Escape e
   foco no painel de notificações, rótulos e status acessíveis para a busca.
   Verificação manual com leitor de tela e aparelhos reais é pendente.
5. **Relatório administrativo:** contagens agregadas da coleção de eventos
   v2 com dados consistentes, amostra máxima de 250; nenhum acesso às
   subcoleções privadas de inscrições ou votos. O relatório é parcial
   quando o limite é atingido.
6. **Testes:** testes automatizados de comportamento para pesquisa,
   acessibilidade, notificações privadas, travas simultâneas,
   resumo administrativo, permissão simulada, falhas e sintaxe.
   CI cobre também Firestore Emulator já existente. Testes manuais
   de ponta a ponta em aparelhos, navegadores e Firebase de homologação
   permanecem pendentes.

**O estado de lançamento permanece NÃO HOMOLOGADO.** Essas alterações
não modificam as regras, os índices, Cloud Functions ou dados de
produção. O PR #38 já foi integrado à main; as alterações deste PR foram reconciliadas preservando a paginação e as verificações anteriores.

## Rodada complementar — seis melhorias sem publicação automática

1. **Segurança Firebase:** painel TI mostra uma lista explícita de
   pendências (regras, índices, funções, migração, direitos, acessos,
   aprovação), sem transformar chaves de cliente em homologação.
2. **Backup/recuperação:** revisão local de JSON, identificação opcional
   do projeto de origem para novos arquivos, bloqueio de origem divergente,
   detecção de IDs repetidos e avisos sobre restauração parcial.
   Restauração real em projeto de ensaio continua pendente.
3. **Desempenho:** inventário administrativo usa agregação `count()`
   sem transferir até 1.000 documentos por coleção; avisos do Portal
   carregam 30 por vez e oferecem histórico sob demanda.
4. **Auditoria:** novos detalhes de logs ocultam padrões de e-mail,
   documento e credenciais; o histórico é ocultado na visualização quando
   possível, sem apagar registros de auditoria existentes.
5. **Outras escolas:** preparação guiada e preflight local checam os
   créditos de origem em ambas as páginas, isolamento por projeto e
   passos para homologação, sem instalar Firebase ou definir licença.
6. **Lançamento 2027:** checklist do Painel exige conferência externa
   e autorização institucional; não possui botão que altere estados
   de homologação no Firebase.

**Estado permanece NÃO HOMOLOGADO.** Testes de CI e preflight são
evidência de código, não de implantação de produção. Não houve
publicação de regras, Functions, migração, restauração ou liberação de
uso estudantil por esta rodada.

## Revisão de acessibilidade e inclusão

Acesso às preferências antes do login, sem enviar dados ao Firebase:
texto maior, contraste alto e movimento reduzido (inclusive preferência do
sistema operacional). O Portal e o Painel usam a mesma configuração local.

Garantias testáveis por código: rótulos para campos essenciais, status de
erros, foco visível, atalho para entrada/conteúdo, diálogo com botões de
estado, saída com Escape no diálogo nativo, ajustes opcionais e retorno ao
padrão. Assets públicos de acessibilidade podem ser armazenados offline
pelo Portal, sem dados pessoais em cache.

**Pendente para homologação humana:** testes com NVDA, TalkBack e VoiceOver;
uso por teclado sem mouse; zoom 200% e 400%; legendas, transcrições e
audiodescrição reais de cada vídeo; avaliação com estudantes com deficiência
e revisão WCAG 2.2. Não há alegação de certificação automática nem publicação.

## Ampliação de inclusão (PR #40, fase complementar)

As preferências de acessibilidade cobrem agora leitura clara, modo tranquilo
e botões maiores, combináveis com texto maior, contraste e movimento reduzido.
Etapas de entrada que não aparecem visualmente ficam inertes para teclado e
leitores de tela; avisos de navegação e quiz são textuais. Vídeos recebem
títulos acessíveis e imagens de questões admitem descrição, com aviso quando
ausente. **Descrições genéricas não substituem revisão humana da mídia**.

Consulte `docs/acessibilidade/CHECKLIST-INCLUSAO.md` para os grupos de
necessidades contemplados, limitações e testes manuais ainda pendentes.
Nenhuma adequação garante, sozinha, atendimento integral a todas as
deficiências. Não há coleta de diagnósticos nem mudança de regras do Firebase.

## Ampliação adicional de acessibilidade — materiais e comunicação (PR #40)

Cadastro de novos vídeos exige transcrição escrita e aceita legendas
revisadas, descrição textual de imagens/ações e link de vídeo em Libras
validado; o Portal oferece alternativas escritas, só inicia vídeos após
clique e sinaliza pendências dos vídeos antigos. Enunciados de novas
questões com imagem devem incluir descrição textual **sem revelar
resposta**. Suporte e sugestões têm frases de CAA editáveis e nenhum
envio automático. Quiz educacional admite retirar cronômetro quando
escolhido nas preferências, sem afetar eleições ou regras de inscrição.

Checklist de riscos e validações em
`docs/acessibilidade/CHECKLIST-INCLUSAO.md`. Exige revisão de conteúdo
por pessoas e testes com leitores de tela, tecnologia Braille e
dispositivos alternativos. **Não há certificação ou homologação real
automática.**


## Resiliência e revisão de dezembro de 2026

- Consultas com falhas transitórias têm até três novas tentativas (1, 3, 10 segundos); negação de permissão não é repetida. A saída cancela observadores e tentativas. Não há reenvio automático de gravações.
- Login administrativo exige leitura de segurança, cargo e punição no servidor; falha de rede não libera painel. Regras existentes continuam responsáveis pela autorização. Mensagem de erro do Portal é genérica, sem texto bruto potencialmente pessoal.
- Busca por digitação recebe debounce de 120 ms. Falhas de ferramentas opcionais são isoladas sem contornar login. Aviso de atualização do service worker não força recarga.
- Preparação offline por solicitação explícita: apenas recursos públicos autorizados, sem credenciais nem páginas administrativas; recursos de CDN e autenticação não são garantidos offline. O cache é de interface, não de dados privados.
- Testes de unidade e Playwright em Chromium com fragmentos reais de HTML e simulação de worker, sem conexão com Firebase. Testes ponta a ponta com login, emulador e leitores de tela reais permanecem PENDENTES.

Não é homologação institucional. Antes da liberação de 2027: confirmar backup/restauração real, regras e IAM publicados, migração, permissões, acessibilidade com usuários, termos e autorização institucional. Registrar evidências, plano de rollback e responsáveis; não publicar automaticamente.
