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
