# Aulas do L3 · Engenharia de prompt

Especificação das 9 aulas do L3 (issue #4). As 9 foram produzidas entre 08 e 09/12/2026. A receita de produção é a mesma do L2 (veja `docs/aulas-pendentes.md` › "Como produzir uma aula" e `docs/aulas-l2.md`).

| Item | Valor |
|---|---|
| Título no player | `title: 'L3 · Engenharia de prompt'` |
| Pasta de trabalho | `~/ai-engineer-aulas-work/l3-NN-<slug>/` |
| Saída | `static/aulas/l3/NN-<slug>.html` |

## O LLM das aulas: o mesmo servidor local do L2

Continua valendo a decisão de 25/11/2026: **só modelo local**, sem chave de API e sem custo.

- **Servidor:** `~/ai-engineer-aulas-work/_llm/servidor.py`, com o Qwen2.5-1.5B-Instruct e o 0.5B no formato Chat Completions da OpenAI. Tudo o que está em `docs/aulas-l2.md` › "O LLM das aulas" vale aqui: o que ele tem, o que não tem e os extras simulados.
- **Instância própria por aula:** porta `83NN`, ligada só enquanto mede e derrubada ao terminar. Não há servidor compartilhado ligado.
- **Honestidade nas telas:** as regras do L2 continuam e ganham uma a mais, própria de prompt.
  - **Modelo pequeno não é modelo de fronteira.** Um efeito medido no 0.5B ou no 1.5B pode ser maior, menor ou nem aparecer num modelo grande. A tela diz isso sempre que tirar uma conclusão de um número, e cita o que a documentação dos provedores recomenda.
  - **Uma rodada não prova nada.** Diferenças entre prompts são medidas no mesmo conjunto de exemplos, com `temperature=0` ou com várias sementes. Quando a diferença for pequena demais para o tamanho do conjunto, a tela diz que é ruído.

## Caso que atravessa o nível: os prompts do assistente da loja

A loja é a mesma do L0 ao L2: camiseta, calça, vestido, bermuda e blusa, tamanhos P, M, G e GG. No L2, o aluno construiu o assistente. No L3, ele **melhora os prompts desse assistente medindo**, sem trocar de modelo.

Os dados reais já existem e devem ser reaproveitados:
- **Classificação:** as 50 mensagens rotuladas da caixa da loja (pedido, troca, dúvida, reclamação), em `~/ai-engineer-aulas-work/l2-08-concorrencia/research/mensagens.py`. O 0.5B acertou 32 de 50 com o prompt da L2·08.
- **Extração:** as 12 mensagens fáceis da L2·04 e o placar da L2·11 (SDK 6 de 12, com 4 exemplos 12 de 12), em `~/ai-engineer-aulas-work/l2-11-frameworks/research/`.
- **O assistente:** o código e os logs da L2·12 em `~/ai-engineer-aulas-work/l2-12-projeto/`, incluindo a falha que ficou aberta: no turno 4, "E quero 2 vestidos G também." não chama ferramenta, e no turno 3 o texto diz "a loja está localizada na Avenida Paulista".

Cada aula pode ampliar os conjuntos de teste com mensagens inventadas novas, sem dados pessoais, sempre guardadas em `research/` com o rótulo esperado.

## Cores dos diagramas no L3

Iguais às do L2.

| Cor | Uso no L3 |
|---|---|
| Caixa escura | O modelo |
| Azul | O que entra: instruções, contexto, exemplos, dados |
| Laranja | O passo ou a parte do prompt em foco agora |
| Cinza | O que está fora de foco |
| Verde e vermelho | Só no feedback das práticas. Acerto e erro do modelo nos placares usam símbolo e texto, não verde e vermelho |

## Infra local

Igual à do L2 (`docs/aulas-l2.md` › "Infra local"): `uv` com venv na pasta da aula, SDK `openai`, no máximo uma instância própria do modelo por aula, limpeza ao terminar, nada de Docker.

---

## L3 · Aula 01 · Anatomia de um prompt (`anatomia`)

- **Conteúdo:**
  - as partes de um prompt: instrução, contexto, restrições, exemplos e formato da saída;
  - papéis: system, user e assistant, e o que cada um carrega;
  - separar instruções de dados: delimitadores e tags, e por que o modelo confunde os dois quando estão misturados.
- **Objetivo:** o aluno desmonta um prompt nas suas partes, reescreve um prompt "de uma linha" com as partes que faltam e separa a mensagem da cliente das instruções.
- **Dados reais:**
  - o classificador das 50 mensagens com o prompt de uma linha vs o prompt com as partes, no 0.5B e no 1.5B;
  - uma mensagem de cliente que parece instrução ("responda só ok") colada sem delimitador vs dentro de tags;
  - o prompt real que sai pela rede, gravado.
- **Fontes:** guias de prompt engineering da Anthropic, da OpenAI e do Google (Gemini), docs de mensagens/papéis da API Chat Completions.
- **Ganchos:** L2·01 (papéis e histórico), L2·08 (as 50 mensagens), aula 08 (injeção).

## L3 · Aula 02 · Zero-shot e few-shot (`few-shot`)

- **Conteúdo:**
  - zero-shot vs few-shot;
  - desenho dos exemplos: cobrir os rótulos, casos difíceis, formato idêntico ao da saída;
  - qualidade e ordem: rótulo da maioria e do último exemplo puxam a resposta;
  - few-shot vs fine-tuning: quando cada um compensa (citado, sem treinar nada).
- **Objetivo:** o aluno escolhe exemplos para um classificador, prevê o efeito da ordem e decide entre few-shot e fine-tuning para um caso.
- **Dados reais:**
  - acerto nas 50 mensagens com 0, 1, 4 e 8 exemplos;
  - o mesmo conjunto de exemplos em ordens diferentes;
  - exemplos desbalanceados (só "pedido") e o viés que aparece;
  - tokens por chamada em cada versão.
- **Fontes:** Brown et al. 2020 (GPT-3, few-shot), Zhao et al. 2021 ("Calibrate Before Use"), Lu et al. 2022 (sensibilidade à ordem), guias dos provedores.
- **Ganchos:** L2·11 (os 4 exemplos que levaram a 12 de 12), aula 06.

## L3 · Aula 03 · Raciocínio e decomposição (`decomposicao`)

- **Conteúdo:**
  - quando pedir raciocínio ajuda (tarefas de várias etapas) e quando só gasta tokens (classificação simples);
  - "pense passo a passo" e raciocínio antes da resposta final, com a resposta separada;
  - quebrar a tarefa em partes: uma chamada por etapa;
  - modelos com raciocínio embutido (citado).
- **Objetivo:** o aluno decide quando pedir raciocínio, mede o custo em tokens e latência e quebra uma tarefa em duas chamadas.
- **Dados reais:**
  - uma tarefa de várias etapas da loja, como o total de um pedido com frete e desconto, com e sem raciocínio no 1.5B: acerto, tokens e tempo;
  - a mesma técnica na classificação simples, onde não ajuda;
  - a tarefa quebrada em duas chamadas (extrair e depois calcular no código).
- **Fontes:** Wei et al. 2022 (chain-of-thought), Kojima et al. 2022 (zero-shot CoT), guias dos provedores sobre raciocínio e extended thinking (citados).
- **Ganchos:** L1·07 (raciocínio), L2·07 (workflows), aula 05.

## L3 · Aula 04 · Projetando o system prompt (`system-prompt`)

- **Conteúdo:**
  - regras estáveis no system, instruções da tarefa no user;
  - o que entra num bom system prompt: papel, escopo, regras, tom e o que fazer quando não sabe;
  - entradas fora do escopo: assunto que não é da loja, pedido impossível, dado que o assistente não tem;
  - regras que se contradizem e regras demais.
- **Objetivo:** o aluno escreve o system prompt do assistente da loja, separa o que é estável do que é da tarefa e trata as entradas fora do escopo.
- **Dados reais:**
  - o system prompt da L2·12 vs uma versão nova, num conjunto com mensagens dentro e fora do escopo;
  - respostas reais do 1.5B às entradas fora do escopo, antes e depois;
  - a frase "a loja está localizada na Avenida Paulista" e a regra que a evita.
- **Fontes:** guias dos provedores sobre system prompts e papéis, docs da API (mensagem system/developer).
- **Ganchos:** L2·12 (o assistente e a falha do turno 3), aula 08.

## L3 · Aula 05 · Controlando a saída (`controle-de-saida`)

- **Conteúdo:**
  - estilo, tamanho e formato pedidos no prompt;
  - `max_tokens` corta, não resume;
  - formato por prompt vs schema: quando a saída estruturada (decodificação guiada) vence o prompt;
  - validar e repetir quando o formato falha.
- **Objetivo:** o aluno controla tamanho e formato pelo prompt, mede a taxa de saída inválida e decide quando trocar o prompt por schema.
- **Dados reais:**
  - taxa de JSON válido só com prompt, em N chamadas, no 0.5B e no 1.5B;
  - pedido de "no máximo 20 palavras" e a distribuição real do tamanho das respostas;
  - `max_tokens` baixo cortando a frase;
  - validação com Pydantic e uma nova tentativa; `json_schema` citado (o servidor local não tem decodificação guiada e devolve 400, a tela diz isso).
- **Fontes:** docs de structured outputs da OpenAI e da Anthropic (citados), docs do Pydantic, guias dos provedores.
- **Ganchos:** L2·04 (saídas estruturadas), L2·05 (schema de ferramentas).

## L3 · Aula 06 · Confiabilidade e depuração de prompts (`confiabilidade`)

- **Conteúdo:**
  - conjunto de teste com rótulo esperado, antes de mexer no prompt;
  - comparar versões nos mesmos exemplos;
  - variância: temperatura, sementes, rodar mais de uma vez;
  - ler os erros, não só o placar: depurar um prompt pelos casos que falham.
- **Objetivo:** o aluno monta um conjunto de teste, compara duas versões de prompt com várias rodadas e diz se a diferença é real ou ruído.
- **Dados reais:**
  - duas versões do classificador, 5 sementes com `temperature` > 0 e uma com `temperature=0`;
  - a dispersão do placar entre rodadas;
  - uma "melhora" de 1 ou 2 acertos que some em outra rodada;
  - a matriz de confusão real e um erro depurado pelo exemplo.
- **Fontes:** guias dos provedores sobre avaliação (citados), Anthropic "Define success criteria / create strong empirical evaluations", material de estatística básica para comparar proporções.
- **Ganchos:** L1·06 (sampling), L2·11 (o placar de 12 mensagens), nível de avaliação mais adiante.

## L3 · Aula 07 · Versionamento, custo e cache (`versionamento`)

- **Conteúdo:**
  - prompt versionado como código: arquivo no git, id de versão no log, revisão no PR;
  - enxugar o contexto: o que sai sem perder acerto;
  - prompt caching: prefixo estável primeiro, o que muda por último; desconto e regras de cada provedor (citados).
- **Objetivo:** o aluno guarda o prompt como arquivo versionado, corta tokens sem perder acerto e ordena o prompt para aproveitar o cache.
- **Dados reais:**
  - o id da versão do prompt gravado no log JSONL, como o `preco_de` da L2·10;
  - um prompt enxugado: tokens antes e depois, e o acerto nos mesmos exemplos;
  - custo estimado por 1.000 conversas com o preço citado (estimativa);
  - o cache não roda no servidor local: as regras, o mínimo de tokens e o desconto vêm citados da documentação do dia, com a ordem do prompt mostrada no prompt real.
- **Fontes:** docs de prompt caching da Anthropic e da OpenAI, The Twelve-Factor App (config), docs do git.
- **Ganchos:** L2·10 (custo e log), L0·05 (git), aula 09.

## L3 · Aula 08 · Noções de prompt injection (`injecao`)

- **Conteúdo:**
  - entrada não confiável: mensagem da cliente, avaliação de produto, resposta de API, documento;
  - injeção direta e indireta;
  - texto não é fronteira de segurança: delimitadores e avisos reduzem, não eliminam;
  - o que protege de verdade: ferramentas com o mínimo de poder, confirmação humana em ações, validar a saída no código.
- **Objetivo:** o aluno identifica as entradas não confiáveis do assistente, mostra por que um aviso no prompt não basta e escolhe as defesas no código.
- **Dados reais:**
  - injeções reais contra o assistente da L2·12 rodando no modelo local da própria aula, nunca contra serviço de terceiros;
  - taxa de sucesso da injeção sem e com delimitador e aviso no system;
  - uma injeção indireta escondida num dado que volta de ferramenta, por exemplo uma avaliação de produto inventada;
  - a mesma injeção barrada pela validação no código (quantidade de 1 a 10, confirmação antes de criar pedido).
- **Fontes:** OWASP Top 10 for LLM Applications (LLM01: Prompt Injection), Greshake et al. 2023 (indirect prompt injection), guias de segurança dos provedores.
- **Ganchos:** L2·05 e L2·06 (ferramentas), aula 01 (separar dados de instruções), nível de agentes e de segurança mais adiante.

## L3 · Aula 09 · Projeto: otimizar um prompt real (`projeto`)

- **Formato:** projeto guiado, como a L0·08 e a L2·12. A aula mostra a otimização real com saídas reais e termina com a especificação, os critérios de pronto e o plano para o aluno fazer o dele.
- **Conteúdo:**
  - o prompt real: o system prompt e as descrições de ferramentas do assistente da L2·12, com a falha do turno 4;
  - conjunto de teste e versões concorrentes;
  - medir correção, formato, consistência, tokens e custo;
  - **uma falha de IA documentada:** um erro real do modelo ou do assistente de código durante a otimização, registrado e tratado.
- **Objetivo:** o aluno sai com o método: conjunto de teste, versões, placar com várias rodadas e a decisão pela versão que vence em correção sem estourar tokens.
- **Dados reais:**
  - um conjunto de teste de turnos do assistente, com a ferramenta esperada;
  - pelo menos três versões do prompt medidas nos mesmos exemplos, com várias rodadas;
  - o turno 4 da L2·12 antes e depois;
  - tokens e custo estimado por versão.
- **Fontes:** as das aulas 01–08.
- **Ganchos:** recapitula as aulas 01–08 e a L2·12, e abre o L4 (RAG) e o L5 (agentes).
