# Aulas do L4 · RAG

Especificação das 15 aulas do L4 (issue #5). A receita de produção é a mesma do L2 e do L3 (veja `docs/aulas-pendentes.md` › "Como produzir uma aula", `docs/aulas-l2.md` e `docs/aulas-l3.md`).

| Item | Valor |
|---|---|
| Título no player | `title: 'L4 · RAG'` |
| Pasta de trabalho | `~/ai-engineer-aulas-work/l4-NN-<slug>/` |
| Saída | `static/aulas/l4/NN-<slug>.html` |

## Os modelos das aulas: o mesmo servidor local, agora com embeddings e reranking

Continua valendo a decisão de 25/11/2026: **só modelo local**, sem chave de API e sem custo.

- **Servidor:** `~/ai-engineer-aulas-work/_llm/servidor.py`. Desde 09/12/2026 ele tem, além do Chat Completions do L2:
  - `POST /v1/embeddings` no formato da OpenAI, com três modelos abertos:

    | Nome no servidor | Modelo | Dimensões |
    |---|---|---|
    | `e5-small` | `intfloat/multilingual-e5-small` | 384 |
    | `e5-base` | `intfloat/multilingual-e5-base` | 768 |
    | `minilm-multilingue` | `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` | 384 |

    Os vetores saem com mean pooling e normalização L2. Os prefixos `query: ` e `passage: ` do e5 ficam por conta de quem chama, como manda a documentação do modelo.
  - `POST /v1/rerank` no formato da Cohere e da Jina, com o cross-encoder `cross-encoder/mmarco-mMiniLMv2-L12-H384-v1` (nome `mmarco-minilm`). O `relevance_score` é o sigmoide do logit.
  - `--sem-llm` sobe o servidor sem carregar o Qwen; ele é carregado sob demanda se uma aula pedir chat.
- **Instância própria por aula:** porta `84NN`, ligada só enquanto mede e derrubada ao terminar. Não há servidor compartilhado ligado.
- **Toda chamada de chat manda `repetition_penalty: 1.0`** (achado da L3·02, veja `docs/aulas-l3.md`).
- **Honestidade nas telas:** as regras do L2 e do L3 continuam, e ganham três próprias de busca.
  - **O conjunto de perguntas é pequeno.** Recall e acerto são medidos sobre 45–60 perguntas. Uma diferença de uma ou duas perguntas é ruído, e a tela diz o tamanho do conjunto junto de cada número.
  - **Modelos abertos pequenos não são os de API.** Embeddings e rerankers de API (OpenAI, Cohere, Voyage, Google) aparecem citados da documentação, nunca executados. Preço é estimativa, com a data da página citada.
  - **Recuperar não é responder.** Cada aula de RAG separa o placar da busca (a evidência veio no contexto?) do placar da resposta (o modelo usou a evidência?).

## Caso que atravessa o nível: os documentos da loja

A loja é a mesma do L0 ao L3: camiseta, calça, vestido, bermuda e blusa, tamanhos P, M, G e GG. No L2·12 o assistente inventou que "a loja está localizada na Avenida Paulista". No L4 ele passa a responder perguntas de política e atendimento **a partir dos documentos da loja**, citando de onde tirou e se abstendo quando o documento não diz.

- **Corpus compartilhado:** `~/ai-engineer-aulas-work/_l4-corpus/`. Leia o `README.md` dele antes de tudo.
  - `brutos/`: os documentos nos formatos reais (PDF com texto, PDF escaneado, HTML com lixo, DOCX com tabela, CSV).
  - `textos/` e `documentos.jsonl`: a extração de referência. A aula 01 refaz a extração; as outras partem daqui.
  - `perguntas.jsonl`: o conjunto de avaliação, com tipo (`fato`, `parafrase`, `codigo`, `tabela`, `multi`, `versao`, `fora`, `interno`), documentos esperados, trechos de evidência literais e resposta de referência.
  - Armadilhas de propósito: duas versões da política de trocas (só uma vigente), uma quase duplicata da FAQ, um aviso escaneado sem camada de texto, documentos distratores e um documento interno que não deve responder cliente.
- **Pedaços padrão:** a aula 02 escolhe, medindo, a estratégia de chunking que fica, e grava `_l4-corpus/chunks.jsonl` (id, doc, seção, texto, metadados). As aulas 03 em diante usam esse arquivo, para que os números de uma aula se comparem com os da outra.
- **RAG de base:** o pipeline da aula 09 é o ponto de partida das aulas 10–15, que o leem sem alterar a pasta da 09.
- Perguntas novas podem ser inventadas numa aula, sempre com rótulo e evidência, guardadas no `research/` da aula. O `perguntas.jsonl` compartilhado não muda depois da aula 02.

## Cores dos diagramas no L4

| Cor | Uso no L4 |
|---|---|
| Caixa escura | Um modelo: o LLM, o modelo de embeddings ou o reranker, sempre com o nome escrito |
| Azul | Documentos, pedaços e contexto que entram |
| Laranja | O passo ou o pedaço em foco agora |
| Cinza | O que está fora de foco ou foi descartado |
| Verde e vermelho | Só no feedback das práticas. Acerto e erro nos placares usam símbolo e texto |

## Infra local

Igual à do L2 e do L3: `uv` com venv na pasta da aula, SDK `openai` para chat e embeddings, no máximo uma instância própria do servidor por aula, limpeza ao terminar e **nada de Docker**. Bibliotecas de busca rodam dentro do processo: `numpy`, `qdrant-client` no modo local (sem servidor), `hnswlib`, `faiss-cpu`, `rank-bm25`. Postgres com pgvector não está disponível sem Docker, então pgvector aparece citado da documentação, ao lado do Qdrant executado.

---

## O que as aulas 12 a 15 mediram (27/12/2026)

Antes de medir, as respostas das aulas 09 e 10 foram refeitas com os modelos baixados de novo: 59 de 59 iguais nas duas, em texto e em fontes. As respostas foram lidas pelo Claude, com a regra escrita antes; nenhuma pessoa conferiu.

- **Citar não garante apoio (aula 12).** Pedido o número do trecho, 25 das 47 respostas citaram, sempre um trecho que existe; em 16 ele sustenta tudo. Com os trechos em outra ordem, 9 de 16 repetiram o número, e 5 seguiram o texto. O acerto não mudou (24 e 22, p = 0,69).
- **O prompt rigoroso ensina a calar (aula 12).** Nas 30 perguntas sem resposta, a recusa certa foi de 14 para 26 (12 a 0). O custo foi calar em 3 das 32 que tinham a resposta no prompt, o limite escrito antes.
- **O filtro segura o documento, não a resposta (aula 12).** Sem o documento interno, nenhuma das 18 respostas contou o que era da equipe (eram 8), e 8 erraram outra coisa. Tirar a política de 2025 levou de 13 para 15 certas em 28, o que cabe na sorte.
- **Nenhum dos três padrões avançados passou no teste (aula 13).** Rotear: regras 65, embeddings 71 e Qwen 63 de 87, e nenhuma troca passa. Cortar pela nota: abstenções de 14 para 18 em 30 (p = 0,125) e certas de 28 para 25 em 40. Duas buscas de 3 pedaços: 5 certas de 20, contra 7 de uma busca com 6 (p = 0,63).
- **Com os pedaços certos na mão, o modelo acerta 8 de 20 (aula 13).** Nas perguntas de dois documentos, o limite maior é o Qwen2.5-1.5B, não a busca.
- **Reescrever e buscar de novo não salvou nenhuma (aula 13).** Das 22 perguntas barradas pelo corte, nenhuma passou dele na segunda busca.
- **O framework igualado não muda a resposta (aula 14).** Com os mesmos pedaços, prefixos, prompt e parâmetros, LlamaIndex e LangChain deram 59 de 59 textos idênticos ao código à mão.
- **Os padrões de fábrica custaram acerto (aula 14).** De 47: 25 à mão, 16 no LlamaIndex e 13 no LangChain. A queda do LangChain passa no teste nas duas execuções; a do LlamaIndex fica no limite. Um padrão trocado por vez não mudou o placar (23 a 26).
- **O prompt da aula 09 nega sem base (aula 14).** Nas 28 perguntas que os documentos não respondem, ele admitiu em 11; o do LlamaIndex, em 23.
- **A melhoria do projeto cabe na sorte, e fica por outro motivo (aula 15).** Em 44 perguntas novas, 23 e 24 certas (1 a 0, p = 1). O filtro fica porque não mostrar documento interno é regra da loja, escrita antes. Com 44 perguntas, uma melhoria do tamanho da vista no reranking (6 a 3 em 59) só passaria no teste em 6 de cada 100 vezes.
- **A falha é da busca (aula 15).** Com a informação inteira nos trechos, 16 de 20 certas; sem ela, 0 de 10. Com outras palavras, 0 de 6.
- **O modelo copiou o exemplo do prompt (aula 15).** "A multa é de R$ 2,00 por dia [3]" saiu em resposta de verdade. O conferidor barrou, porque o valor não estava no trecho.
- **Sem embeddings, o total quase não muda e as respostas mudam (aula 15).** A reserva por palavras fez 23 de 44, com código 200, e 11 perguntas trocaram de resultado. É a entrada da L7·03.

## L4 · Aula 01 · Ingestão e processamento de documentos (`ingestao`)

- **Conteúdo:**
  - extrair texto de PDF, HTML e DOCX, e o que cada formato perde (tabelas, ordem de leitura, cabeçalho e rodapé);
  - OCR do PDF escaneado e a limpeza do texto;
  - duplicatas exatas e quase duplicatas;
  - reindexação: reprocessar só o que mudou, e o que fazer com a versão antiga de um documento.
- **Objetivo:** o aluno escolhe o extrator de cada formato, reconhece o lixo que entra no índice e decide o que reprocessar quando um documento muda.
- **Dados reais:**
  - o texto extraído de cada formato de `brutos/`, comparado com `textos/` (palavras perdidas, tabela achatada);
  - o OCR do aviso escaneado com o Tesseract local, com o pacote de português baixado para a pasta da aula (`TESSDATA_PREFIX`), e os erros que sobraram;
  - o lixo do HTML (menu, rodapé, cookies) antes e depois da limpeza, em palavras;
  - a quase duplicata da FAQ achada por similaridade de shingles, com o número;
  - hash de conteúdo por documento: o que é reprocessado quando a política de trocas muda.
- **Fontes:** docs do pypdf, python-docx, Beautiful Soup e Tesseract; Docling e Unstructured citados; Broder 1997 (shingles e MinHash).
- **Ganchos:** L0·04 (dados), L2·12 (a resposta inventada), aulas 02 e 05.

## L4 · Aula 02 · Estratégias de chunking (`chunking`)

- **Conteúdo:**
  - chunking fixo, recursivo, estrutural (por seção) e semântico;
  - tamanho e overlap: pedaço grande dilui, pedaço pequeno perde contexto;
  - metadados no pedaço: documento, seção, versão, público.
- **Objetivo:** o aluno escolhe a estratégia e o tamanho para um tipo de documento e justifica com recall medido.
- **Dados reais:**
  - número de pedaços e tamanho médio por estratégia;
  - recall@5 com o `e5-small` em cada estratégia e em 3 tamanhos, por tipo de pergunta;
  - a tabela de medidas cortada ao meio pelo chunking fixo, mostrada de verdade;
  - **saída para o nível:** a estratégia vencedora grava `_l4-corpus/chunks.jsonl`.
- **Fontes:** docs de text splitters do LangChain e do LlamaIndex; Anthropic "Contextual Retrieval" (citado); guias de chunking da Pinecone e da Weaviate.
- **Ganchos:** aula 01, aula 03, aula 09 (o efeito do k).

## L4 · Aula 03 · Fundamentos de embeddings (`embeddings`)

- **Conteúdo:**
  - o que é um embedding: um texto vira um vetor de tamanho fixo, e textos parecidos ficam perto;
  - dimensões, normalização e os prefixos `query:` e `passage:` do e5;
  - escolher o modelo: qualidade no seu conjunto, dimensão, tamanho, tempo e idioma; o MTEB como ponto de partida, não como resposta;
  - embeddings de modelos diferentes não se misturam.
- **Objetivo:** o aluno escolhe um modelo de embeddings medindo no próprio conjunto e explica por que trocar de modelo obriga a reindexar tudo.
- **Dados reais:**
  - recall@5, tempo para embedar o corpus e tamanho do índice com `e5-small`, `e5-base` e `minilm-multilingue`;
  - o efeito de esquecer os prefixos do e5;
  - índice feito com o `e5-small` e consulta feita com o `minilm-multilingue`: as duas têm 384 dimensões, a conta roda sem erro e o resultado é lixo, medido;
  - a faixa de similaridade comprimida do e5 (quase tudo acima de 0,8) vs a do MiniLM.
- **Fontes:** model cards do e5 (Wang et al. 2022/2024) e do MiniLM multilíngue; leaderboard MTEB (Muennighoff et al. 2023); docs de embeddings da OpenAI, Cohere e Voyage (citadas, com preço estimado).
- **Ganchos:** L1·03 (vetores dentro do LLM), aulas 04 e 05.

## L4 · Aula 04 · Similaridade e busca semântica (`busca-semantica`)

- **Conteúdo:**
  - cosseno, produto escalar e distância euclidiana, e quando dão a mesma ordem;
  - busca semântica do zero: uma matriz, um produto e um top-k;
  - onde ela falha: códigos exatos, números, negação, e a pergunta fora do corpus que ainda recebe uma resposta "parecida".
- **Objetivo:** o aluno implementa a busca com numpy, prevê quando as três medidas concordam e aponta os tipos de pergunta em que a busca semântica erra.
- **Dados reais:**
  - as três medidas em vetores normalizados (mesma ordem) e em vetores sem normalizar (ordem diferente);
  - a busca do zero com os pedaços padrão: tempo por consulta e recall@k por tipo;
  - as perguntas `codigo` e `fora`: o que volta e com que nota;
  - a tentativa de um limiar de similaridade para "não achei", e por que ela é frágil.
- **Fontes:** Manning, Raghavan e Schütze, "Introduction to Information Retrieval" (cap. 6); docs do numpy; Reimers e Gurevych 2019 (Sentence-BERT).
- **Ganchos:** aula 03, aula 06 (BM25 resolve os códigos), aula 12 (abstenção).

## L4 · Aula 05 · Bancos vetoriais e busca ANN (`vector-db`)

- **Conteúdo:**
  - o que um banco vetorial acrescenta à busca com numpy: persistência, atualização, filtros e escala;
  - Qdrant (executado no modo local) e pgvector (citado);
  - HNSW vs IVF: o trade-off entre recall, latência, memória e tempo de construção;
  - filtros por metadados: pré-filtro vs pós-filtro.
- **Objetivo:** o aluno indexa os pedaços com metadados, filtra por público e versão vigente e escolhe entre busca exata e ANN pelo tamanho da coleção.
- **Dados reais:**
  - os pedaços padrão no Qdrant local, com payload, e a busca filtrada que tira o documento interno e a política antiga;
  - o pós-filtro que devolve menos de k resultados;
  - HNSW (`hnswlib`) e IVF (`faiss-cpu`) contra a força bruta em uma coleção grande de vetores sintéticos, **dita sintética na tela**: recall@10, latência e tempo de construção variando `ef` e `nprobe`.
- **Fontes:** Malkov e Yashunin 2018 (HNSW); docs do FAISS (IVF); docs do Qdrant e do pgvector; ann-benchmarks.
- **Ganchos:** aula 04, aula 01 (reindexação), aula 07.

## L4 · Aula 06 · Busca esparsa e híbrida (`hibrida`)

- **Conteúdo:**
  - BM25: frequência do termo, raridade do termo e tamanho do documento;
  - denso vs esparso: o que cada um acha e o que cada um perde;
  - busca híbrida com Reciprocal Rank Fusion (RRF).
- **Objetivo:** o aluno calcula um placar BM25 à mão, prevê qual busca ganha em cada tipo de pergunta e combina as duas com RRF.
- **Dados reais:**
  - BM25 implementado à mão, conferido com `rank-bm25`;
  - recall@5 por tipo de pergunta: denso, BM25 e híbrido com RRF (`k=60`);
  - uma pergunta `codigo` e uma `parafrase` acompanhadas nas três listas;
  - o efeito do peso entre denso e esparso, sem escolher o peso olhando o próprio teste.
- **Fontes:** Robertson e Zaragoza 2009 (BM25); Cormack et al. 2009 (RRF); docs de busca híbrida do Qdrant, Weaviate e Elasticsearch; SPLADE (Formal et al. 2021, citado).
- **Ganchos:** aulas 04 e 05, aula 07.

## L4 · Aula 07 · Projeto: motor de busca híbrida (`projeto-busca`)

- **Formato:** projeto guiado, como a L2·12 e a L3·09. A aula mostra a construção real com saídas reais e termina com a especificação, os critérios de pronto e o plano para o aluno fazer o dele.
- **Conteúdo:**
  - ingerir, dividir, embedar e indexar o corpus da loja;
  - busca densa, BM25 e híbrida atrás de uma mesma API;
  - uma API FastAPI `/buscar` com filtros, e uma página simples que a usa;
  - **uma falha de IA documentada:** um erro real do modelo ou do assistente de código durante o projeto, registrado e tratado.
- **Objetivo:** o aluno sai com um motor de busca que mede o próprio recall, e sabe defender a escolha do modo padrão.
- **Dados reais:**
  - recall@5 e MRR nos três modos, por tipo de pergunta;
  - latência p50 e p95 por modo, medida na máquina;
  - a reindexação de um documento alterado, sem refazer o resto;
  - os testes do pytest passando.
- **Fontes:** as das aulas 01–06; docs do FastAPI.
- **Ganchos:** recapitula 01–06, L0·03 (FastAPI), e abre a aula 08.

## L4 · Aula 08 · Arquitetura RAG e quando usar (`arquitetura-rag`)

- **Conteúdo:**
  - o pipeline central: indexar (antes) e buscar → montar o prompt → gerar (a cada pergunta);
  - quando não usar RAG: corpus que cabe no contexto, dado que muda a cada segundo (estoque é ferramenta, não documento), comportamento que pede fine-tuning;
  - falha de busca vs falha de geração: como saber qual das duas aconteceu.
- **Objetivo:** o aluno desenha o pipeline, decide entre RAG, contexto inteiro, ferramenta e fine-tuning para um caso, e classifica uma resposta errada como falha de busca ou de geração.
- **Dados reais:**
  - a pergunta do endereço da loja sem contexto (o modelo inventa) e com o pedaço certo (o modelo acerta), no Qwen 1.5B;
  - o corpus inteiro no contexto vs RAG: tokens, tempo e acerto num subconjunto de perguntas;
  - respostas erradas classificadas: a evidência estava no contexto ou não?
- **Fontes:** Lewis et al. 2020 (RAG); guias de RAG da Anthropic, da OpenAI e do Google; docs de janela de contexto e de fine-tuning dos provedores (citadas).
- **Ganchos:** L2·12 (Avenida Paulista), L2·05 (ferramentas), aula 09.

## L4 · Aula 09 · RAG básico do zero (`rag-do-zero`)

- **Conteúdo:**
  - o pipeline feito à mão: buscar, montar o prompt, gerar e devolver as fontes;
  - prompt ancorado no contexto: contexto entre delimitadores, "responda só com o que está aqui" e o que fazer se não estiver;
  - contexto fraco e o efeito do k: poucos pedaços perdem a evidência, muitos diluem e custam.
- **Objetivo:** o aluno constrói um RAG em poucas dezenas de linhas, sem framework, e escolhe o k medindo acerto e tokens.
- **Dados reais:**
  - o RAG da loja com os pedaços padrão, a busca densa com `e5-small` e o Qwen 1.5B (a aula 06 mediu que a híbrida com RRF não ganhou do denso neste corpus: 34,8 contra 39,3 de 52);
  - acerto da resposta com k = 1, 3, 5 e 10, separado do recall da busca, com tokens por pergunta;
  - o prompt ancorado vs um prompt sem a instrução de ancoragem;
  - **saída para o nível:** o pipeline que vira a base das aulas 10–15.
- **Fontes:** Lewis et al. 2020; Liu et al. 2023 ("Lost in the Middle"); guias de RAG dos provedores.
- **Ganchos:** L3·01 (separar instrução de dados), aula 08, aula 10.

## L4 · Aula 10 · Reranking (`reranking`)

- **Conteúdo:**
  - buscar muitos → reordenar → enviar os melhores;
  - bi-encoder vs cross-encoder: por que o cross-encoder é mais preciso e não serve para buscar no corpus inteiro;
  - quando o reranking agrega pouco.
- **Objetivo:** o aluno põe um reranker no pipeline, escolhe quantos candidatos buscar e quantos enviar, e reconhece quando o custo não compensa.
- **Dados reais:**
  - recall@3 e acerto da resposta com e sem reranking, buscando 20 e 50 candidatos;
  - latência acrescentada pelo reranker por pergunta;
  - os tipos de pergunta em que ele ajuda e em que não muda nada.
- **Fontes:** Nogueira e Cho 2019 (BERT rerank); docs da Cohere Rerank e da Jina Reranker (citadas, com preço estimado); bge-reranker; Khattab e Zaharia 2020 (ColBERT, citado).
- **Ganchos:** aulas 06 e 09, aula 15.

## L4 · Aula 11 · Transformação de consulta e RAG-Fusion (`query-transform`)

- **Conteúdo:**
  - reescrita da consulta: erro de digitação, pergunta de conversa ("e pra GG?") que depende do histórico;
  - multi-query e RAG-Fusion: várias consultas e a fusão com RRF;
  - HyDE: embedar uma resposta hipotética no lugar da pergunta;
  - custos: chamadas extras ao LLM, tokens e latência.
- **Objetivo:** o aluno escolhe uma transformação pelo tipo de falha da busca e põe na balança o ganho medido contra o custo.
- **Dados reais:**
  - perguntas de conversa com histórico, reescritas pelo Qwen 1.5B;
  - recall@5 com a pergunta original, reescrita, multi-query, HyDE e RAG-Fusion;
  - chamadas extras, tokens e tempo de cada técnica;
  - os casos em que o modelo pequeno reescreve mal e piora a busca.
- **Fontes:** Gao et al. 2022 (HyDE); Raudaschl 2023 (RAG-Fusion); Ma et al. 2023 (query rewriting); docs de multi-query do LangChain.
- **Ganchos:** L2·01 (histórico), aula 06 (RRF), aula 10.

## L4 · Aula 12 · Ancoragem, citações e abstenção (`citacoes`)

- **Conteúdo:**
  - citar o pedaço de onde veio cada afirmação;
  - citação não é ancoragem: conferir se o trecho citado sustenta a frase;
  - abster-se quando a evidência é insuficiente, sem se abster quando ela existe.
- **Objetivo:** o aluno faz o RAG citar, verifica as citações com código e mede o equilíbrio entre abstenção certa e abstenção indevida.
- **Dados reais:**
  - respostas com citações `[n]` no Qwen 1.5B, e a conferência de cada citação contra o pedaço;
  - citações que apontam para o pedaço errado, contadas;
  - as perguntas `fora`: abstenção certa vs resposta inventada, e as perguntas com resposta: abstenção indevida;
  - a versão antiga da política citada como se valesse, e o filtro que resolve.
- **Fontes:** docs de Citations da Anthropic (citadas, não executadas); Gao et al. 2023 (ALCE, citações em LLM); Es et al. 2023 (RAGAS, faithfulness); guias dos provedores sobre reduzir alucinação.
- **Ganchos:** L1·09 (alucinação), aula 09, L7 (evals).

## L4 · Aula 13 · Variações e padrões avançados de RAG (`rag-avancado`)

- **Conteúdo:**
  - Naive → Advanced → Modular/Adaptive RAG;
  - Self-RAG e CRAG: avaliar o que foi recuperado e corrigir antes de gerar;
  - multi-hop: perguntas que precisam de dois documentos;
  - Graph RAG, citado com um grafo pequeno de entidades da loja;
  - escolher o padrão pelo modo de falha, não pela moda.
- **Objetivo:** o aluno lê uma falha medida e escolhe o padrão que a ataca, sem acrescentar complexidade que não paga.
- **Dados reais:**
  - um roteador simples (estoque → ferramenta, política → RAG, conversa → sem busca) e o acerto dele;
  - uma correção estilo CRAG: nota baixa do reranker → reescrever ou abster, medida;
  - as perguntas `multi` com busca de um passo e de dois passos;
  - a tabela "falha → padrão" preenchida com os números das aulas 09–12.
- **Fontes:** Gao et al. 2024 (survey de RAG: naive, advanced, modular); Asai et al. 2023 (Self-RAG); Yan et al. 2024 (CRAG); Edge et al. 2024 (GraphRAG da Microsoft); Jeong et al. 2024 (Adaptive-RAG).
- **Ganchos:** aulas 09–12, L5 (agentes).

## L4 · Aula 14 · RAG com frameworks (`rag-frameworks`)

- **Conteúdo:**
  - o RAG da aula 09 refeito com LlamaIndex e com LangChain, apontando para o servidor local;
  - os padrões escondidos: tamanho de pedaço, prompt, k e modelo de embeddings que o framework escolhe sozinho;
  - framework vs feito à mão: o que se ganha e o que se perde.
- **Objetivo:** o aluno troca o pipeline à mão por um framework sem perder acerto, e encontra os padrões que mudaram o resultado.
- **Dados reais:**
  - linhas de código e dependências nas três versões;
  - acerto e recall nos mesmos exemplos, com os padrões de fábrica e depois ajustados;
  - os atritos reais de ligar o framework ao servidor local (por exemplo, contagem de tokens do cliente de embeddings), mostrados como aconteceram.
- **Fontes:** docs do LlamaIndex e do LangChain do dia; L2·03 e L2·11.
- **Ganchos:** L2·11 (frameworks), aula 09, aula 15.

## L4 · Aula 15 · Projeto: aplicação RAG avançada em produção (`projeto-rag`)

- **Formato:** projeto guiado, como a aula 07. Termina com a especificação, os critérios de pronto e o plano para o aluno fazer o dele.
- **Conteúdo:**
  - Q&A sobre os documentos da loja com citações e abstenção;
  - linha de base (a aula 09) + **uma melhoria real**, escolhida pela medição (reranking, híbrida, transformação de consulta ou filtro);
  - custo estimado, latência e degradação graciosa: o que o app faz quando o servidor de embeddings ou o LLM caem;
  - **uma falha de IA documentada**, registrada e tratada.
- **Objetivo:** o aluno sai com o método: conjunto de avaliação, linha de base, uma melhoria medida, citações conferidas, abstenção e um plano para quando uma peça cai.
- **Dados reais:**
  - acerto, recall, citações corretas e abstenções nas perguntas, linha de base vs melhoria, com várias rodadas quando houver amostragem;
  - latência p50 e p95 e custo estimado por 1.000 perguntas;
  - a queda simulada de cada peça e a resposta do app;
  - o turno da Avenida Paulista respondido com o endereço certo e a fonte.
- **Fontes:** as das aulas 01–14.
- **Ganchos:** recapitula o L4, L2·12, e abre o L5 (agentes) e o L7 (evals).
