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
