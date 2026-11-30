# Grêmio IFCE

Portal do Aluno e Painel Administrativo do Grêmio IFCE.

## Plataforma para outras escolas — Firebase prioritário

**Decisão técnica atual:** a evolução da versão universal acontece em
[`template-escolas/`](template-escolas/README.md), com **um Firebase e
uma hospedagem por escola**. O modelo Supabase de
[`template-supabase/`](template-supabase/README.md) foi mantido apenas
como experimento anterior e **não é requisito** para instalar a versão
Firebase. Nenhum banco Supabase é migrado ou apagado automaticamente.

Comece pelo [roteiro de retomada Firebase](template-escolas/RETOMADA-FIREBASE.md)
e pelo [verificador local de instalação](template-escolas/scripts/preflight-school.cjs).
**Não há conexão Firebase para validação de produção nesta etapa.**
A versão universal continua em homologação e não está liberada para
estudantes reais.

## Para outras escolas

Quer usar a ideia na sua escola? Comece pelo
**[Tutorial para escolas — como preparar a implantação](docs/modelo-reutilizavel/GUIA-PARA-ESCOLAS.md)**
e pela **[Ficha da Escola](docs/modelo-reutilizavel/FICHA-DA-ESCOLA.md)**.

> ⚠️ **A versão reutilizável ainda não está pronta para instalação.**
> O aplicativo atual é específico do IFCE. Não basta copiá-lo e mudar o
> projeto Firebase: as regras, contas e configurações precisam ser adaptadas
> e testadas antes de qualquer escola utilizar dados reais.

Documentos técnicos:
[arquitetura do modelo reutilizável](docs/modelo-reutilizavel/README.md) ·
[assistente inicial planejado](docs/modelo-reutilizavel/ASSISTENTE-CONFIGURACAO.md) ·
[roadmap e bloqueios de segurança](docs/modelo-reutilizavel/ROADMAP.md).

O Portal e o Painel atuais **não** são alterados por esta documentação.

## Base técnica independente (experimental)

O diretório [`template-escolas/`](template-escolas/README.md) contém uma
**primeira base mínima** de Portal e Painel conectáveis a um Firebase exclusivo
por escola, com regras separadas e votos/inscrições privados por UID.
**Ainda não está liberado para uso por outras escolas**: faltam licença,
segurança operacional, recursos completos e homologação. A instalação IFCE,
seu banco e o visual original continuam preservados.


## Funcionalidades propostas para 2027 (PR separado)

A experiência do Portal agora amplia a central de notificações existente
com o estado privado de inscrições da sessão atual, busca local de
avisos/eventos/materiais/estudos com filtros, travas de cliques repetidos
em envios de reivindicações, sugestões e solicitações de materiais e
melhor navegação por teclado. O Painel inclui relatório de contagens
agregadas de eventos v2 (até 250 registros por consulta), sem nomes,
inscrições individuais ou resultados eleitorais privados.

**Limites:** a busca só cobre o conteúdo já recebido pela sessão,
não faz pesquisa global no Firestore; notificações são somente dentro
do Portal, não push externo; a trava de envios opera nesta aba, sem
garantia entre dispositivos; o relatório não é censo institucional.
As inscrições v2 continuam protegidas pelas transações existentes.
Nenhuma nova regra, índice ou publicação é efetuada automaticamente.

## Revisão operacional adicional (sem alterar o visual)

O Painel IFCE agora apresenta pendências de homologação 2027 e
revisão local de arquivos de backup; logs administrativos novos
recebem ocultação preventiva de dados pessoais. O inventário de
coleções utiliza contagens agregadas e o Portal oferece avisos
paginados. O instalador experimental de outras escolas mantém
créditos originais verificados localmente.

**Nenhuma dessas verificações aprova a produção por conta própria.**
Consulte `docs/homologacao/IFCE-PRE-LANCAMENTO-2027.md`.

## Inclusão e acessibilidade

O Portal do Aluno e o Painel Administrativo oferecem preferências opcionais
de **texto maior, alto contraste e redução de animações**, acionadas por
"Acessibilidade" mesmo antes do login. Os ajustes são locais ao navegador,
sem cadastro de deficiência, sem envio ao Firebase e sem alterar permissões.

Foram adicionados acesso por teclado ao conteúdo principal, foco evidente,
rótulos acessíveis nos formulários e mensagens de erro anunciadas por leitores
de tela. Há uma orientação sobre solicitar versões em texto para vídeos sem
legendas. Isso **não garante legendas ou audiodescrição automaticamente**.

O visual e as funções IFCE originais permanecem no modo padrão. Para homologar
acessibilidade, ainda são necessários testes com leitores de tela, contraste,
zoom a 200%/400%, navegação apenas por teclado, vídeos com legendas reais
e participação de pessoas com diferentes necessidades.

## Inclusão: alternativas de participação e materiais acessíveis

Além das opções de alto contraste, leitura espaçada e modo tranquilo, o
**Portal e Painel** oferecem configuração de **quiz de estudo sem cronômetro**
(não altera votação), frases opcionais de **comunicação alternativa (CAA)**
para compor pedidos e sugestões sem precisar falar, e orientações sem
diagnósticos obrigatórios.

Para **novos vídeos**, a equipe de Marketing informa uma transcrição textual
revisada; pode também registrar uma descrição de informações visuais, um
link validado para versão em Libras e confirmação manual das legendas. Vídeos
já antigos permanecem, mas têm pendências explicitadas para revisão. Nenhum
vídeo externo começa a carregar antes do estudante escolher reproduzir,
reduzindo estímulos inesperados. Novas questões com imagem precisam de
descrição escrita no **enunciado** para manter o esquema do Firestore atual.

Não foi implementado reconhecimento automático de Libras, leitura em voz
sintética obrigatória, tradução de legendas, controle de linha Braille,
audiodescrição ou transcrição automática: são conteúdos/tecnologias
assistivas que exigem **produção, validação humana e testes em equipamentos
reais**. As adaptações do navegador podem auxiliar, mas não substituem
compatibilidade plena com dispositivos externos.

## Revisão de materiais acessíveis (PR #40)

Os módulos já autorizados de Marketing (vídeos) e Presidência (questões)
agora exibem contagens de pendências de acessibilidade calculadas nos próprios
resultados carregados, **sem novas consultas**, IDs ou dados pessoais.
Os vídeos são uma amostra de até 50 e as questões, de até 200 documentos,
conforme o limite já usado. Legendas, Libras e audiodescrição só podem ser
validadas por revisão humana. O Portal também identifica arquivos externos
com nome específico para leitores de tela, utiliza o botão de reprodução
manual nos vídeos da área Estudos e melhora zoom e telas pequenas.

## Relatórios operacionais agregados

O Resumo da Presidência mantém os indicadores originais e passa a oferecer
uma tabela acessível de **12 totais operacionais**, com exportação CSV apenas
de números e rótulos fixos. A tabela reutiliza as consultas já realizadas
por `carregarResumo()` e não busca novos dados ou informações pessoais.
O relatório é um retrato dos registros carregados, **não** uma série
histórica nem um levantamento certificado. A proteção real depende das
Security Rules publicadas; somente o painel da Presidência apresenta a função.

## Central de orientação aos estudantes

A seção **Preciso de ajuda** incorpora 11 orientações locais, pesquisáveis,
sobre acesso, Libras, leitores de tela, participação, carteirinha e dados.
A opção **Relatar uma barreira de acessibilidade** seleciona a categoria do
formulário existente e leva ao campo de texto; não envia nada até o estudante
confirmar. O acompanhamento **Meus pedidos** continua usando os chamados
autenticados e as Security Rules já existentes, sem banco adicional,
diagnóstico ou armazenamento do texto pesquisado. Perguntas frequentes
podem ser consultadas offline quando o Portal e o script público estiverem
em cache. Suporte humano e produção de materiais acessíveis permanecem
necessários.
