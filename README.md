# Cáliber IA

Chat para análise de documentos e diagnóstico financeiro e de gestão, com base no conhecimento da Cáliber.

## Status

Fase 1 (teste): interface na Vercel, chamando um modelo gratuito de provedor, somente com documentos de teste ou fictícios.

## Configuração do provedor

A rota de chat aceita qualquer provedor com formato compatível com a OpenAI. Defina as variáveis `LLM_BASE_URL`, `LLM_API_KEY` e `LLM_MODEL` na Vercel. Exemplos estão em `.env.example`.

Fase 2 (produção): backend e documentos em servidor próprio da Cáliber, sem envio de dados a provedores externos.

## Decisões

As decisões de arquitetura ficam documentadas no projeto de origem (pasta de trabalho local da Cáliber, em `03-decisoes/`). Esta página resume o que está valendo.

- Interface: Vercel
- Código: GitHub (repositório privado)
- Base de conhecimento: 07-base-de-conhecimento (glossário, controladoria, finanças, vendas, performance, dados, estratégia, tributário)

## Licença e atribuição

A arquitetura de chat com documentos é inspirada no AnythingLLM (licença MIT). Se código do AnythingLLM for copiado ou adaptado, manter o aviso de direitos autorais dele.

## Dados

Nenhum documento real de cliente deve ser enviado para provedores externos nesta fase. Documentos reais só entram na fase 2.
