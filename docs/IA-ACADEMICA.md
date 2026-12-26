# Central de IA acadêmica — preparação técnica

A branch `feat/central-ia-academica` adiciona quatro ferramentas ao Portal do Aluno:

1. Assistente acadêmico para dúvidas e explicações.
2. Gerador de simulados originais com gabarito comentado.
3. Resumo de PDFs (até 6 MB).
4. Análise orientativa de atividades, sem atribuição de nota oficial.

## Arquitetura e privacidade

- O navegador chama quatro Cloud Functions callable na região `southamerica-east1`.
- O servidor verifica autenticação, e-mail verificado, cadastro ativo e bloqueio vigente.
- A chave do Gemini fica em Secret Manager via Firebase Functions; nunca no HTML ou JavaScript público.
- O provedor configurado é Gemini 2.5 Flash.
- Limite inicial: 15 solicitações por dia e intervalo mínimo de 8 segundos por UID.
- Perguntas, respostas e PDFs não são gravados no Firestore pelo módulo. O servidor grava somente a contagem diária e o horário da última solicitação em `ia_uso/{uid}`.
- O PDF é enviado ao provedor para processamento. Antes de uso real, a instituição deve revisar os termos, a política de privacidade, a base legal e os avisos aos estudantes.
- A correção é formativa: qualquer pontuação sugerida é estimativa e não substitui a avaliação humana.

## Configuração necessária

A equipe técnica deve obter uma chave de API no provedor e configurá-la no projeto Firebase correto, sem incluí-la em commits:

```bash
firebase functions:secrets:set GEMINI_API_KEY
```

Depois, em um projeto Firebase de homologação (nunca diretamente no projeto de produção), instalar dependências e implantar somente as funções novas:

```bash
cd functions
npm install
cd ..
firebase deploy --only functions:assistenteAcademico,functions:gerarSimulado,functions:resumirMaterialPdf,functions:corrigirAtividade
```

A implantação requer que o segredo esteja configurado. Não houve configuração de segredo nem deploy nesta alteração.

## Testes

```bash
npm run test:ai
```

Também devem ser executados os testes existentes de UI, regras e backend, seguidos de testes manuais com contas fictícias. O módulo permanece indisponível até a implantação controlada das funções e a configuração do segredo.

## Limites conhecidos antes da homologação

- O arquivo PDF é limitado a 6 MB para manter a chamada callable dentro do limite de payload.
- A qualidade do resumo depende da legibilidade do PDF e do serviço externo.
- A IA pode cometer erros; estudantes devem conferir respostas em materiais e com educadores.
- O contador diário é uma proteção de uso, não um mecanismo de cobrança ou controle institucional.
- Não há histórico de conversas, armazenamento de documentos, publicação de notas ou integração com boletim oficial.
- A disponibilidade do modelo, custos, retenção do provedor e região de processamento devem ser verificados antes da liberação.

**Estado: implementação em branch para revisão; não homologada e não publicada em produção.**
