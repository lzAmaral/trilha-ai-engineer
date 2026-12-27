# Aulas do L7 · Avaliação de LLMs (evals)

Especificação das 9 aulas do L7 (issue #8), escrita em 27/12/2026. A receita de produção é a mesma dos níveis anteriores (veja `docs/aulas-pendentes.md` › "Como produzir uma aula"). As regras de honestidade e de infra são as de `docs/aulas-l4.md` e `docs/aulas-l5.md`.

| Item | Valor |
|---|---|
| Título no player | `title: 'L7 · Evals'` |
| Pasta de trabalho | `~/ai-engineer-aulas-work/l7-NN-<slug>/` |
| Saída | `static/aulas/l7/NN-<slug>.html` |
| Portas | `87NN` |

## Regras próprias do L7

- **A decisão vem antes do número.** Cada eval da aula responde a uma decisão escrita antes: trocar o modelo, barrar a versão, acordar alguém. Eval que não muda decisão nenhuma fica de fora.
- **Quem corrige também é medido.** Nenhum corretor (código, LLM juiz, métrica de biblioteca) entra num placar antes de a aula mostrar em quantos casos ele concorda com a leitura e para que lado erra.
- **Ninguém finge ser gente.** As leituras do L4 foram feitas pelo Claude, o assistente de IA que produziu as aulas, com a regra escrita antes, e nenhuma pessoa conferiu. No L7 isso vira assunto: a aula 02 mostra o que uma segunda leitura achou de diferente. A avaliação humana é explicada, e quem a pratica é o aluno.
- **Juiz e avaliado são modelos pequenos.** Uma falha do juiz local não prova que todo LLM juiz falha igual. A tela diz qual juiz foi.
- **Toda diferença leva o tamanho da amostra** e o teste nas mesmas perguntas (McNemar exato). Um placar só leva o intervalo de Wilson.
- **Pergunta de benchmark fechado não vai para a tela.** GPQA e HLE pedem que as questões não sejam publicadas em texto aberto: a aula descreve o formato e não copia questão nenhuma.

## Os modelos

Só modelo local, como sempre, e os dois já usados na trilha:

| Papel | Modelo | De onde vem |
|---|---|---|
| O assistente de hoje | Qwen2.5-1.5B-Instruct | L2 ao L4 |
| O candidato, e o juiz | Qwen3.5-4B, 4 bits | L5 e L6 |

Quando o 4B julgar respostas do próprio 4B, a tela avisa: um juiz pode favorecer o próprio texto, e isso se mede, não se supõe. Gerar e julgar são rodadas separadas, porque só um modelo roda por vez nesta máquina.

## Caso que atravessa o nível: a troca do modelo

A loja tem um assistente no ar (o RAG do L4·15) e alguém propõe trocar o modelo de 1,5 bilhão de parâmetros pelo de 4 bilhões. "Testei cinco perguntas e ficou bem melhor." O nível inteiro responde a uma pergunta: **como saber se é verdade, antes e depois de trocar?** Na 01 a proposta aparece; na 07 ela passa por uma suite que pode barrá-la; na 09 a mesma disciplina vale para o agente do L5.

**Ambiente compartilhado:** `~/ai-engineer-aulas-work/_l7-provas/`. As aulas o copiam e nunca o alteram.

- `respostas-lidas.jsonl`: as respostas do L4 já lidas (pergunta, tipo, referência, trechos do prompt, resposta, nota e a aula de origem), sem repetição de texto.
- `divisao.json`: as perguntas separadas em ensaio e prova. A divisão é por pergunta, para a mesma pergunta não cair nos dois lados.
- `releituras.jsonl`: as segundas leituras feitas às cegas nas aulas 12 a 15 do L4, com as discordâncias.
- `trajetorias.jsonl`: as execuções do agente do L5·11 com as mensagens cruas e o estado final do banco.
- `estat.py`: McNemar exato, intervalo de Wilson, kappa de Cohen e tamanho de amostra, em Python puro e com testes.

## O que a trilha já ensinou (não repetir: citar e seguir)

| Aula | Já está lá |
|---|---|
| L1·11 | A ordem das alternativas muda a nota, few-shot, contaminação, saturação, Arena e Elo, shortlist por benchmark |
| L3·06 | Conjunto de teste antes do prompt, variação entre rodadas, matriz de confusão, só contam os casos que mudaram |
| L4·02, L4·04, L4·07 e L4·10 | Recall@k e MRR no buscador da loja (o nDCG é novo na 08) |
| L4·09 a L4·15 | Regra escrita antes, McNemar nas mesmas perguntas, ensaio e prova separados |
| L5·09 e L5·11 | Várias rodadas do agente, ações indevidas, estado final como acerto |

O L7 junta essas peças num sistema: corretores medidos, suite com gate, produção vigiada e datasets que crescem.

## Cores dos diagramas no L7

| Cor | Uso no L7 |
|---|---|
| Caixa escura | Um modelo, sempre com o nome e o papel escritos (assistente ou juiz) |
| Azul | O que é dado: pergunta, trecho, resposta, linha do dataset |
| Laranja | O que está sendo medido agora |
| Cinza | O que está fora de foco, ou a versão de comparação |
| Verde e vermelho | Só no feedback das práticas. Passou ou não passou usa símbolo e texto |

---

## O que as medições mostraram

- **A troca de modelo ficou em aberto (aula 01).** Nas 77 perguntas com resposta, o Qwen3.5-4B foi de 40 para 48 certas (p = 0,039) pela leitura de hoje, e de 41 para 48 (p = 0,065) com a nota antiga do 1.5B. A regra escrita antes manda dizer "ainda não dá para dizer".
- **Uma resposta separa os dois placares (aula 01).** É a do frete na troca (`ver-03`): o mesmo texto, certo numa leitura e errado na outra, porque a regra não dizia se resposta incompleta é erro. A aula 02 parte dela.
- **Um teste de 5 perguntas quase nunca decide (aula 01).** De todos os 19.757.815 grupos de 5, 47% apontam o novo, 46% empatam e 7% apontam o de hoje. Só com perguntas que o de hoje errou, o novo nunca perde.
- **Nota de escola maior não trouxe os fatos da loja (aula 01).** Na prova de geografia, 120 para 148 de 198. Onde a busca não trouxe a informação inteira, 2 a 2 em 25.
- **Só a peça de reserva acusa a queda das embeddings (aula 03).** Em 10.000 tardes simuladas, ela toca em 100%, em 3 mensagens; é quase por definição. Os sinais da resposta e da cliente ficam entre 8% e 34%, e nem o gabarito completo passaria de 18%, porque o total quase não muda.
- **Quebrada, a busca ficou mais rápida (aula 03).** De 24 ms para 0,6 ms: o alarme de lentidão toca menos do que num dia normal.
- **As linhas novas barraram a mesma falha, e as antigas não (aula 03).** Com o endereço das embeddings errado, 0 de 5 linhas novas passam. As 59 antigas seguem com código 200, e as certas vão de 30 para 23 (p = 0,12).
- **O mesmo juiz passou nas respostas de um modelo e não passou nas do outro (aula 02).** O Qwen3.5-4B, comparando com a referência, concordou com a leitura em 175 de 184 respostas do 1.5B (kappa 0,90) e em 51 de 64 do próprio 4B (kappa 0,57), reprovando 9 de 42 certas. Conferir o juiz vale para o que foi conferido.
- **Sem a referência, o juiz quase não sabe (aula 02).** 59 de 92, contra 86 com ela, e 24 das 41 erradas aprovadas, contra 1.
- **Pedir o motivo antes do veredito piorou este juiz (aula 02).** 82 de 94 no ensaio, contra 90 só com a regra.
- **Com a receita do artigo, o MMLU não separou os dois modelos (aula 04).** Pela letra mais provável, 124 certas no 1.5B e 121 no 4B, de 200 (p = 0,78). Pedindo só a letra, 130 e 145; essa comparação foi feita depois de abrir a prova e só descreve.
- **Trocar uma peça muda a ordem (aula 04).** Lendo o texto, o 4B cai para 60, porque 199 das 200 respostas param no teto de 64 tokens. Com a média por pergunta, ele passa à frente: 50,4% contra 43,7%.
- **Da vantagem da melhor de 8 versões do prompt, 70% some em perguntas novas (aula 04).** Medido só no 1.5B, em 10.000 ensaios sorteados.
- **Dez alternativas cobraram mais que o palpite só no 1.5B (aula 05).** De 4 para 10, o 1.5B foi de 48,3% para 26,3%: 11,7 pontos além do que o palpite explica (de 4,7 a 18,7). O 4B foi de 62,3% para 51,0%, e a sobra cabe no acaso.
- **O MMLU-Pro nasceu com erro novo (aula 05).** Em 14 das 300 perguntas do recorte, uma alternativa acrescentada também está certa.
- **Com a regra "errada tira ponto", quem se calou foi o 1.5B (aula 05).** Em 60 fatos, ele deixou 21 sem resposta: 16 eram erros e 5 eram acertos. O 4B não se calou nenhuma vez e errou 16.
- **Em Text-to-SQL, o 4B passou no teste e ainda precisa de alguém lendo (aula 06).** 26 de 42 consultas certas, contra 16 do 1.5B (11 a 1, p = 0,006), com o mesmo esforço de ajuste. Nas difíceis, os dois acertaram 3 de 14.
- **O corretor de SQL também erra (aula 06).** Nas 135 consultas lidas, comparar o texto reprovou 53 das 86 certas, e comparar o resultado só no banco de hoje aprovou 9 erradas. Com 78 bancos extras, nenhuma discordância com a leitura.
- **Comentar o esquema e ajustar o prompt cabem na sorte (aula 06).** O 4B foi de 21 para 26 com os comentários (5 a 0, p = 0,25 com Holm).
- **O gate herda o erro do juiz (aula 07).** A linha que mandava "ajudar" perdeu 15 e ganhou 4 pelo juiz (p = 0,019); pela leitura das 103, 8 a 3 (p = 0,23), e só a folga dos erros caros barra, por um. Nos pedaços de 200 palavras o juiz barra (18 a 6) e a leitura não confirma (14 a 6).
- **"Nada pode cair" barra a mesma versão quase sempre (aula 07).** A 0,7, 9 notas caíram e 2 subiram sem mudança nenhuma. O gate escolhido barra a mesma versão em 3,3% das vezes. Com o erro deste juiz, só vê bem quedas a partir de 12 respostas em 103.
- **Só uma das três notas do RAG passou para o juiz (aula 08).** "Responde" 57 de 60 (kappa 0,89). "Contexto" 50 (0,66) não passou no teste com Holm. "Apoiada" 38 (0,29), contra 46 de quem aprova tudo: o juiz reprovou as 12 respostas que só dizem "não encontrei".
- **A métrica pronta empatou com aprovar tudo (aula 08).** `faithfulness` do DeepEval com o juiz local de 4B, em português: 14 de 24, contando 3 sem nota.
- **O agente do L5 conta a verdade quando tudo funciona, e inventa quando a ferramenta fica muda (aula 09).** Com a loja funcionando, 718 de 720 textos batem com o banco. Com a resposta vazia na hora de gravar, 37 de 38 disseram "feito" sem nada gravado (18 tarefas a 0 contra o erro escrito). Por isso a mensagem final deve sair do banco.
- **O caminho exato reprova quem acertou (aula 09).** 238 das 626 execuções certas; "contém a solução" aprova 22 erradas, todas com ação indevida. A trajetória não achou nenhum erro que o banco já não mostrasse.
- **A mesma média esconde a constância (aula 09).** Na v5, 100% das tarefas deram certo ao menos uma vez e 71% nas quatro.
- **Defeito achado no agente da L5·11 (aula 09).** Se o reembolso grava e a resposta se perde, o segundo pedido quebra a ficha de aprovação: 5 das 171 conversas. A 09 mediu com a correção; a L5·11 publicada segue como estava.

---

## L7 · Aula 01 · Introdução a evals (`intro-evals`)

- **Conteúdo:**
  - o problema do vibe testing: poucas perguntas, escolhidas por quem quer que dê certo;
  - determinístico vs probabilístico: por que `assert resposta == esperado` não basta;
  - eval de modelo vs eval de aplicação: a mesma troca muda a nota do modelo e a do app em medidas diferentes.
- **Objetivo:** o aluno explica por que cinco respostas boas não provam nada, diz o que uma eval precisa ter (casos, corretor, regra de decisão) e separa a nota do modelo da nota do app.
- **Dados reais:**
  - os dois modelos no mesmo RAG, com o mesmo prompt e os mesmos trechos, nas perguntas do L4: certas, perdidas e ganhas;
  - com que frequência um teste de 5 perguntas escolheria a versão errada, calculado sobre esses pares;
  - uma pergunta com vários textos certos e um `assert` que reprova quase todos (a variação entre rodadas já foi medida na L3·06);
  - os dois modelos sem nenhum documento, para separar modelo de aplicação.
- **Fontes:** Anthropic (docs de "define success criteria" e "develop tests"); OpenAI (guia de evals, citado); L4·09 e L4·15.
- **Ganchos:** L1·06 (temperature), L4·15 (a prova com regra escrita antes), aula 02.

## L7 · Aula 02 · Métodos e paradigmas de avaliação (`metodos`)

- **Conteúdo:**
  - três corretores: programático, humano e LLM como juiz, com o que cada um enxerga e quanto custa;
  - com e sem referência: o que o juiz perde quando não tem o gabarito;
  - datasets dourados: o que uma linha guarda, quem rotulou e o que fazer com o caso ambíguo.
- **Objetivo:** o aluno escolhe o corretor pelo tipo de erro, mede o juiz contra rótulos antes de confiar nele e escreve uma linha de dataset dourado completa.
- **Dados reais:**
  - os três corretores nas mesmas respostas do L4: concordância, kappa e para que lado cada um erra;
  - o juiz com e sem a resposta de referência, com o prompt fechado no ensaio e medido na prova;
  - vieses do juiz: trocar a ordem das duas respostas e alongar uma delas sem mudar o fato;
  - o que a segunda leitura às cegas achou de diferente nas aulas 12 a 15 do L4.
- **Fontes:** Zheng et al. 2023 (MT-Bench e LLM-as-a-judge); Cohen 1960 (kappa); docs da Anthropic sobre correção por LLM.
- **Ganchos:** L2·04 (saída estruturada, para o veredito), L3·06, aula 08 (o juiz dentro das métricas de RAG).

## L7 · Aula 03 · Avaliação offline vs online (`offline-online`)

- **Conteúdo:**
  - a suite antes do release: o que ela garante e o que ela não vê;
  - monitorar produção sem gabarito: sinais baratos (abstenção, citação, tamanho, tempo, repergunta) e amostra lida;
  - alertas: limite, janela e alarme falso; teste A/B e quantas conversas ele pede;
  - a falha que volta para o dataset.
- **Objetivo:** o aluno monta um painel com poucos sinais, escolhe um limite de alerta sabendo quantos alarmes falsos ele dá e leva uma falha de produção até virar caso de teste.
- **Dados reais:**
  - um dia de tráfego simulado no app do L4·15 (a tela diz que é simulado), com uma falha ligada no meio: a busca por embeddings cai e o app segue respondendo 200;
  - em quantas mensagens cada sinal acusa a falha e quantas vezes ele dispara num dia normal;
  - a falha virando linha do dataset, e a suite pegando a mesma falha na vez seguinte;
  - a conta de quantas conversas um A/B pede para ver o ganho medido na 01.
- **Fontes:** docs de observabilidade de LLM (Langfuse ou Phoenix, citadas); Kohavi et al. (experimentos controlados); SRE Book do Google (alertas).
- **Ganchos:** L4·15 (a queda que ninguém vê), L5·09, aula 07.

## L7 · Aula 04 · Avaliação de modelos e benchmarking (`benchmarking`)

- **Conteúdo:**
  - anatomia de um benchmark, agora escrevendo o executor: perguntas, prompt, extração da resposta, métrica e agregação;
  - escolher pela letra mais provável ou ler o texto gerado: duas notas para o mesmo modelo;
  - leaderboards: o intervalo de cada nota, a média por matéria e a armadilha de enviar várias versões e publicar a melhor.
- **Objetivo:** o aluno desmonta um número de leaderboard nas cinco peças, reproduz um pedaço dele e diz o que esse número não responde sobre a própria aplicação.
- **Dados reais:**
  - um recorte fixo do MMLU (licença aberta, sorteado com semente) nos dois modelos: a nota com o intervalo;
  - o mesmo recorte mudando uma peça por vez: probabilidade da letra vs texto gerado, extração estrita vs tolerante, média por pergunta vs por matéria;
  - a melhor de 8 versões do prompt no ensaio e a nota dela em perguntas novas: quanto do ganho some;
  - a ordem dos dois modelos no recorte e na tarefa da loja: é a mesma?
- **Fontes:** Hendrycks et al. 2020 (MMLU); EleutherAI (lm-evaluation-harness); Singh et al. 2025 (The Leaderboard Illusion); Miller 2024 (Adding Error Bars to Evals).
- **Ganchos:** L1·11 (a base desta aula), L1·12 (escolher modelo), aula 05, aula 06.

## L7 · Aula 05 · A evolução dos benchmarks de conhecimento (`evolucao-benchmarks`)

- **Conteúdo:**
  - MMLU e TruthfulQA → AGIEval: conhecimento, mentiras comuns e provas de gente;
  - GPQA, MMLU-Pro, SimpleQA e HLE: o que cada um consertou no anterior;
  - como cada pergunta é feita e filtrada: por que uma prova nova é mais difícil (a saturação em si já está na L1·11);
  - errar vs não responder: o SimpleQA conta os dois em separado, e a regra de pontos muda quem ganha.
- **Objetivo:** o aluno lê a nota de um modelo novo sabendo o que o benchmark mede, se já saturou e o que ele não mede.
- **Dados reais:**
  - as notas publicadas em cada artigo e em fontes oficiais, com a data da leitura e o link;
  - 4 vs 10 alternativas no mesmo recorte de perguntas, com os modelos locais (o conserto do MMLU-Pro em miniatura);
  - 60 perguntas curtas de fato, escritas por nós, corrigidas no formato do SimpleQA (certa, errada ou não tentou), com a mesma tabela pontuada por duas regras.
- **Fontes:** Hendrycks et al. 2020; Lin et al. 2021 (TruthfulQA); Zhong et al. 2023 (AGIEval); Rein et al. 2023 (GPQA); Wang et al. 2024 (MMLU-Pro); Wei et al. 2024 (SimpleQA); Phan et al. 2025 (HLE).
- **Ganchos:** L1·11, L1·09 (alucinação), L4·12 (calar na hora certa), aula 04, aula 06.

## L7 · Aula 06 · Avaliações customizadas (`evals-custom`)

- **Conteúdo:**
  - uma eval na sua tarefa: Text-to-SQL sobre o banco da loja;
  - corrigir pelo resultado, não pelo texto: duas consultas diferentes podem estar certas, e uma errada pode acertar por acaso;
  - comparação justa: mesmas perguntas, mesmo esquema, cada modelo com o prompt ajustado no ensaio;
  - qualidade × latência × custo na mesma decisão.
- **Objetivo:** o aluno monta uma eval pequena para a própria tarefa, escolhe um corretor que resiste a coincidências e decide entre modelos olhando as três medidas.
- **Dados reais:**
  - 60 perguntas em português sobre o banco da loja, com a consulta de referência, em três dificuldades (ensaio e prova separados);
  - texto igual vs resultado igual: quantas certas cada corretor perde ou inventa, com um segundo banco para pegar coincidência;
  - os dois modelos, com e sem o esquema comentado: certas, segundos e tokens;
  - o banco aberto só para leitura, com as consultas recusadas contadas.
- **Fontes:** Yu et al. 2018 (Spider); Zhong et al. 2020 (test suites para Text-to-SQL); Li et al. 2023 (BIRD).
- **Ganchos:** L2·04, L5·08 (sandbox), aula 04, aula 07.

## L7 · Aula 07 · Suite de evals e testes de regressão (`suite-regressao`)

- **Conteúdo:**
  - três níveis: componente, pipeline e app, com o que cada um pega e quanto demora;
  - baseline versionado e quality gate: o limite que barra a mudança;
  - alarme falso e regressão que passa: o preço de cada limite;
  - o dataset que melhora com as falhas, sem virar decoreba.
- **Objetivo:** o aluno escreve uma suite pequena, define um gate pelos erros que aceita e a coloca no CI.
- **Dados reais:**
  - regressões de verdade ligadas uma por vez no RAG da loja (menos trechos, pedaços maiores, prompt trocado, modelo trocado): em qual nível cada uma aparece;
  - o gate "não pode cair nada" e o gate com teste estatístico: quantas regressões barram e quantas vezes barram a mesma versão rodada de novo;
  - o workflow do GitHub Actions e a saída da suite, com o tempo de cada nível. A suite roda nesta máquina, e a tela diz;
  - a proposta do nível, a troca do modelo, passando pelo gate.
- **Fontes:** docs do pytest e do GitHub Actions; docs da Anthropic sobre evals; L4·14 (padrões de fábrica que mudaram o placar).
- **Ganchos:** L4·14, L4·15, aula 03, L8·07 (regressão de segurança).

## L7 · Aula 08 · Evals de RAG (`evals-rag`)

- **Conteúdo:**
  - separar buscador e gerador: qual dos dois errou?
  - métricas de busca: recall@k, precisão, MRR e nDCG, com gabarito de evidência;
  - a RAG Triad: contexto relevante, resposta apoiada no contexto e resposta que responde à pergunta;
  - RAGAS e DeepEval: o que cada métrica pergunta ao juiz por baixo.
- **Objetivo:** o aluno localiza a falha de um RAG pela combinação das métricas e confere uma métrica pronta contra a leitura antes de usá-la.
- **Dados reais:**
  - as respostas já lidas do L4: certo ou errado cruzado com a evidência no prompt;
  - as três notas da triad com o juiz local, comparadas com a leitura: concordância e lado do erro;
  - RAGAS e DeepEval nas mesmas respostas, com o mesmo juiz, e os prompts que eles mandam de verdade;
  - uma resposta apoiada no contexto e errada (a política vencida): o que a triad diz dela.
- **Fontes:** Es et al. 2023 (RAGAS); docs do RAGAS, do DeepEval e do TruLens (RAG Triad), nas versões do dia.
- **Ganchos:** L4·08 (os quatro pontos da falha), L4·12 (apoio e citação), aula 02.

## L7 · Aula 09 · Evals de agentes (`evals-agentes`)

- **Conteúdo:**
  - o resultado: estado final do mundo, não o texto de despedida;
  - o passo: ferramenta certa e argumentos certos;
  - a trajetória: caminho exato vs caminho aceitável, passos e tokens;
  - recuperação, segurança e consistência: acertar uma vez vs acertar todas.
- **Objetivo:** o aluno avalia um agente em quatro planos (resultado, passo, trajetória e segurança), escolhe a métrica pelo risco e lê uma taxa de sucesso repetida.
- **Dados reais:**
  - as execuções gravadas do agente do L5·11: tarefa completa vs "o texto diz que fez";
  - escolha de ferramenta e argumentos conferidos por código contra a solução de cada tarefa, e quantos caminhos diferentes chegaram ao estado certo;
  - acertar ao menos uma de k vs acertar as k, nas mesmas tarefas;
  - uma ferramenta que falha no meio: em quantas o agente se recupera, e quantas ações indevidas saem.
- **Fontes:** Yao et al. 2024 (τ-bench e pass^k); Liu et al. 2023 (AgentBench); Anthropic (guia de evals de agentes, lido na hora).
- **Ganchos:** recapitula o L7, L5·09 e L5·11, e abre o L8 (segurança).
