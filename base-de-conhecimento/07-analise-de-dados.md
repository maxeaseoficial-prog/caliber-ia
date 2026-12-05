# Análise de dados para gestão

## Antes de analisar
- Definir a pergunta de negócio. Ex.: "por que a margem caiu em março?", não "analisar vendas".
- Conferir a fonte: de onde vem o dado, quem alimenta, com que frequência, com que definição.
- Limpar: duplicados, datas erradas, valores zerados, mudanças de código de produto ou cliente.

## Medidas estatísticas
- Média: sensível a valores extremos. Em faturamento de clientes muito desiguais, a mediana costuma ser mais representativa.
- Mediana: valor central. Útil quando há outliers.
- Desvio padrão: quanto os valores variam em torno da média.
- Percentis (P50, P90): úteis para entender a distribuição, como tempo de atendimento.

## Comparações que enganam
- Mês com mais dias úteis parece melhor sem ser.
- Sazonalidade: comparar com o mesmo período do ano anterior.
- Base pequena: uma venda grande muda muito a taxa.
- Comparar percentuais sem ver o volume absoluto.
- Mudança de preço ou de política de crédito muda o resultado sem mudar o comportamento.

## Correlação e causalidade
- Correlação mostra que duas variáveis andam juntas. Não prova que uma causa a outra.
- Para afirmar causa, é preciso teste controlado (A/B), experimento ou análise que considere outras variáveis.

## Visualização
- Gráfico de linha: tendência ao longo do tempo.
- Barras: comparação entre categorias.
- Evitar eixos que exagerem diferenças. Usar sempre a escala e a unidade.
- Um dashboard deve responder a uma pergunta, não mostrar todos os números possíveis.

## Previsão
- Séries temporais: considerar tendência, sazonalidade e ruído.
- Cenários: otimista, base e pessimista, com premissas explícitas.
- Medir o erro da previsão anterior e ajustar.

## Ferramentas (referência)
- Planilhas para análises simples e modelos financeiros.
- SQL para extrair e cruzar dados de sistemas.
- Ferramentas de BI para dashboards recorrentes.
- Python ou R para análises estatísticas e automação.

## Erros comuns
- Tirar conclusão de amostra pequena.
- Ignorar o contexto do negócio ao interpretar um número.
- Mudar a definição de uma métrica no meio da análise.
- Não registrar as premissas usadas.
