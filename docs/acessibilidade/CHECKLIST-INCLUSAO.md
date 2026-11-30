# Grêmio IFCE — critérios de inclusão e acessibilidade

Este checklist trata necessidades funcionais, não rótulos médicos. **Não coletar diagnósticos** nem presumir que pessoas com a mesma deficiência usam o aplicativo da mesma forma. Recursos podem ser combinados. O projeto **não está certificado como totalmente acessível**.

## O que o PR #40 oferece no código

| Necessidade | Apoio introduzido |
| --- | --- |
| Cegueira e leitores de tela | Etapas invisíveis do cadastro removidas da navegação assistiva; aviso textual da etapa atual; nomes de vídeos; estado de navegação, notificações e resultados do quiz anunciados sem depender de cores. Compatibilidade com linha Braille depende do sistema/leitor de tela. |
| Baixa visão e daltonismo | Texto maior, alto contraste, foco visível, descrições de imagens quando presentes e respostas do quiz também por texto. |
| Autismo e sensibilidade sensorial | Modo tranquilo desativa efeitos, reduz movimentação e gestos acidentais; leitura clara e orientações em etapas; sem som ou autoplay de áudio adicionado. |
| Deficiência intelectual, dificuldades de atenção e leitura | Texto com espaçamento maior, instruções simples, controles de estado identificáveis e navegação previsível. |
| Deficiência motora, tremores e mobilidade reduzida | Controles maiores, navegação por teclado e atalhos; entradas com etiquetas adequadas para comandos por voz/switch quando o navegador permitir. |
| Surdez, deficiência auditiva e surdocegueira | Uso sem exigir áudio; orientação para solicitar conteúdos textuais e legendas; a equipe **ainda deve produzir** legendas, transcrições e descrições pertinentes, inclusive para recursos em Libras quando aplicável. |
| Necessidades combinadas | Opções independentes, sem cadastrar deficiência, identidade ou preferência no Firebase. |

## Homologação humana obrigatória (pendente)

- [ ] Navegar do primeiro acesso até a saída usando somente NVDA, TalkBack, VoiceOver e, quando disponível, linha Braille.
- [ ] Testar o Portal e o Painel sem mouse: Tab, Shift+Tab, Enter, Espaço, Escape e tecnologias de acionamento alternativo.
- [ ] Ampliar o navegador a 200% e 400%, incluindo celular pequeno, sem perder botões, conteúdo ou foco.
- [ ] Verificar contraste real de texto/ícones/erros e garantir que nenhuma informação essencial dependa só de cor, forma, emoji ou som.
- [ ] Revisar com estudantes autistas e pessoas com dificuldades cognitivas a previsibilidade, a clareza da linguagem e o controle de animações; respeitar preferências individuais.
- [ ] Conferir todas as imagens de questões, QR Codes, gráficos e mídias com alternativas equivalentes; **a mensagem padrão não substitui descrição de conteúdo**.
- [ ] Disponibilizar legendas precisas, transcrições, audiodescrição e recursos em Libras conforme a necessidade do conteúdo; não chamar apenas de "disponível" um vídeo sem verificação.
- [ ] Avaliar tempo de resposta, exercícios cronometrados e alternativas de participação acessíveis, sem alterar permissões ou resultados de votação.
- [ ] Testar procedimentos de suporte sem exigir exposição de diagnóstico.
- [ ] Revisar WCAG 2.2 nível AA e documentar falhas remanescentes antes de homologar.

A aprovação de testes automáticos do GitHub ou Firebase Emulator **não certifica acessibilidade**. Nenhuma mudança em regras do Firebase, dados reais ou publicação é necessária para esta etapa de interface.

## Ampliação de todos os grupos priorizados — implementação no PR #40

1. **Libras e surdez:** cadastro opcional de vídeo real em Libras e indicação
   clara de legendas revisadas. Há transcrição obrigatória para **novos**
   vídeos; materiais antigos precisam de revisão. Não existe avatar de
   Libras gerado automaticamente, e **link informado** não substitui revisão
   por pessoa fluente.
2. **Surdocegueira e Braille:** o texto de questões e das aulas pode ser
   lido por tecnologias assistivas compatíveis com o sistema, e o QR possui
   orientação alternativa; linha Braille real segue pendente de teste.
3. **Motricidade severamente limitada:** alvos grandes, foco, teclado, ordem
   previsível e acionamento sem gesto. Testar com switch control, comando
   por voz e reconhecimento de fala do próprio sistema, sem exigir microfone
   ou permissão adicional do aplicativo.
4. **Comunicação alternativa (CAA):** frases prontas editáveis para suporte
   e sugestões. Nada é enviado automaticamente. Respostas por texto
   continuam disponíveis.
5. **Deficiência intelectual:** orientações passo a passo, rótulos claros,
   foco estável e sem envio automático de formulários.
6. **Dislexia, TDAH e atenção:** leitura espaçada, modo tranquilo e quiz de
   estudo sem limite de tempo sob escolha do aluno. **Não altera votações,
   inscrições ou prazos oficiais**.
7. **Cegueira e baixa visão:** descrição textual exigida no cadastro de
   novas questões com imagem, reaproveitando o campo de enunciado permitido
   pelo Firestore. Vídeos admitem transcrição e texto descritivo. Conteúdos
   antigos devem ser inventariados e corrigidos.
8. **Sensibilidade a flashes:** vídeos incorporados só são carregados ao
   pressionar Reproduzir, com aviso; movimento e animações da interface
   podem ser reduzidos. **Vídeos de terceiros não foram inspecionados**
   quadro a quadro: exigir triagem humana antes de recomendá-los.
9. **Deficiências múltiplas:** todas as opções de interface são
   independentes, podem ser combinadas e não registram diagnósticos.

### Critérios adicionais pendentes para homologação

- [ ] Revisar todos os vídeos antigos; elaborar transcrições fiéis, legendas
  verificadas, Libras quando necessário, audiodescrições e equivalentes textuais.
- [ ] Revisar imagens antigas de quiz, diagramas científicos, tabelas e PDFs
  publicados sem descrição; garantir equivalência e não divulgar a resposta
  por meio da descrição.
- [ ] Testar com leitores de tela, linha Braille, acionadores, controle por
  voz, sem mouse, navegação por toque e zoom de até 400%.
- [ ] Testar vídeos e efeitos para flashes e conteúdo potencialmente
  desencadeador de crises; o botão de reprodução não garante segurança do vídeo.
- [ ] Validar a adequação dos textos, instruções e conteúdos com estudantes
  autistas, surdos e usuários de CAA, respeitando necessidades individuais.
- [ ] Checar conformidade WCAG 2.2 AA e registrar exceções antes de homologar.
- [ ] Confirmar que nenhuma alternativa de participação exige informar
  diagnóstico ou publicar dados pessoais de estudantes.

Os campos adicionais de `videos` são admitidos pela permissão existente
de Marketing; questões usam o campo `enunciado` já previsto nas regras.
**Não foram alteradas regras, índices nem dados em produção.**

## Auditoria administrativa no código

Os cartões de Vídeos e Banco de questões exibem **apenas números** de
pendências, aproveitando os documentos já carregados e respeitando as
permissões existentes. O limite de 50 vídeos e 200 questões é sinalizado
como amostra parcial. O resultado não garante legendas sincronizadas,
Libras correto, descrição adequada nem ausência de flashes. Fazer revisão
humana dos documentos e testar zoom 200–400% no celular, inclusive com teclado,
leitor de tela e acionadores adaptados.
