# Aulas do L6 · Engenharia de contexto

Especificação das 9 aulas do L6 (issue #7), escrita em 23/12/2026. A receita de produção é a mesma dos níveis anteriores (veja `docs/aulas-pendentes.md` › "Como produzir uma aula"). As regras do modelo, de honestidade e de infra são as de `docs/aulas-l5.md`.

| Item | Valor |
|---|---|
| Título no player | `title: 'L6 · Engenharia de contexto'` |
| Pasta de trabalho | `~/ai-engineer-aulas-work/l6-NN-<slug>/` |
| Saída | `static/aulas/l6/NN-<slug>.html` |
| Portas | `86NN` |

O nível começa depois da L5·02, que grava o loop de base, e usa o modelo escolhido na sonda do L5.

## Regras próprias do L6

- **O teto das aulas é um orçamento nosso.** Para o contexto encher numa tarefa curta, as aulas fixam um orçamento menor que a janela do modelo (ponto de partida: 8.000 tokens). A tela diz sempre os dois números: o orçamento da aula e a janela real do modelo.
- **Separar três coisas em cada placar:** se a informação estava no contexto, se o modelo a usou e quanto custou em tokens.
- **Dado exato se confere com código.** Número de pedido, valor, tamanho e data são comparados campo a campo com o original, nunca "parece certo".
- **Efeito de tamanho pede controle.** Ao medir contexto longo, a pergunta e a evidência são as mesmas; muda só o que está em volta.

## Caso que atravessa o nível: o fechamento do mês

O agente de pós-venda do L5 recebe uma tarefa longa: **fechar o mês das trocas**. Ele lê 60 ocorrências (mensagens de clientes, pedidos e trocas), confere cada uma com a política, anota o que decidiu e entrega um relatório com totais. São centenas de resultados de ferramentas, muito mais do que cabe no orçamento.

**Ambiente compartilhado:** `~/ai-engineer-aulas-work/_l6-fechamento/`, criado sobre `_l5-loja/`. As aulas o copiam e nunca o alteram.

- `ocorrencias.jsonl`: 60 ocorrências com a decisão correta de cada uma e os dados exatos.
- `gabarito.json`: os totais do relatório, calculados por código.
- `conferir.py`: compara o relatório e as anotações do agente com o gabarito, campo a campo.
- Uma instrução dada só no começo (por exemplo, "trocas acima de R$ 200,00 vão para revisão manual") mede o que se perde quando o contexto é cortado.

**O que o ensaio com o modelo mostrou (24/12/2026):**

- **O controle.** Sozinha, com contexto mínimo, cada ocorrência sai certa em cerca de 9 de cada 10 casos. A primeira versão das instruções acertava menos da metade; duas mudanças entraram juntas, a regra do mês reescrita e a conferência escrita antes de gravar, e não sabemos quanto cada uma ajuda sozinha.
- **Crescer não bastou para piorar.** Em sequência, 20 de 20 decisões certas, com o contexto chegando a 21.709 tokens. As aulas não podem prometer que "contexto cheio erra mais" nesta tarefa. Onde a queda aparecer, ela é medida; onde não aparecer, a tela diz.
- **Onde a queda apareceu (aula 01).** Em perguntas sobre um registro longo, com a mesma evidência e só o entorno crescendo de mil para 24 mil tokens, em 32: achar um pedido foi de 31 para 10, copiar as linhas certas de 26 para 15 e somar de 25 para 11. Achar só caiu com linhas parecidas em volta (29 com texto de outro assunto). São 4 registros, uma execução, este modelo.
- **O que o tamanho cobra, de verdade:** 704.328 tokens lidos nas 20 ocorrências e um relatório com a soma errada por R$ 9,00. O tempo depende do servidor: quase 11 minutos no ensaio, 6,6 na repetição da aula 06. Só compare segundos medidos na mesma instância.
- **Mais ferramentas não pioraram a escolha (aula 06).** 180 de 180 certas com 6, com 15 e com 40, em três posições. A prova era fácil: uma linha, um assunto, até 40. O argumento virou custo: 1.013 → 5.159 tokens de definições e 5,3 → 26,9 s de primeira leitura. Com as 40, o fechamento leu 1.012.457 tokens; com lista por etapa e resposta filtrada, 425.880, com as mesmas 20 certas.
- **A busca de ferramentas erra justo a que grava (aula 06).** Mostrando 5, a certa entrou em 47 de 60, e `registrar_decisao` em 1 de 10. Sem a certa na lista, o modelo quase nunca avisa.
- **Tirar o que já serviu custou acerto (aula 02).** O primeiro montador, que tirava toda ocorrência já gravada, fez 13 de 20, contra 20 de 20 com tudo dentro (p 0,016). Sem ver uma ocorrência inteira, o modelo gravou as seis últimas sem ler, e cinco são cópias de decisões velhas. Deixando a última fechada inteira: 20 de 20 nas mesmas e 20 de 20 em 20 novas, com 280.086 tokens lidos em vez de 704.328. As aulas 03 e 08 partem desta segunda versão.
- **A regra do mês só existe no pedido (aula 02).** Sem a frase dos R$ 200,00, 0 de 12 foram para revisão, e o modelo não acusou falta de nada.
- **Dado velho precisa sair e deixar aviso (aula 02).** Em 12 trocas com o estoque mudado: só a leitura velha, 0 certas; tirando sem avisar, 7, sem nenhuma consulta nova; tirando com um aviso na última mensagem, 12, com 11 consultas novas. No acerto, 12 contra 7 ainda pode ser sorte. O aviso no lugar antigo não bastou num piloto de 8.
- **Selecionar tem limite (aula 02).** Num mês simulado de 60, na ocorrência 30 até as gravações deixam de caber em 6.200 tokens. É a entrada da aula 03.
- **Trocar a lista de ferramentas custa caro (gancho da 07).** Uma troca no fim da conversa perdeu o cache, e aquela chamada levou 88 dos 349 s.
- **Só um começo idêntico é reaproveitado (aula 07).** Com a hora na primeira linha das regras, 0% de acerto do cache e 207 s de espera somada em cinco ocorrências; no resultado da ferramenta, 94,4% e 11 s, com decisões empatadas (15 e 14 de 15).
- **Hora no fim, reescrita a cada chamada, estragou as decisões (aula 07).** O modelo passou a data de hoje em todas as consultas e recusou as cinco: 6 de 15. Não estava previsto.
- **Compactar no teto não compensou no total (aula 07).** Leu 44% menos e a conta do cache bateu, mas o modelo escreveu 28% mais depois do resumo: 381 s contra 326 s de só acrescentar. Compactar a cada ocorrência levou 420 s. Só acrescentar acertou 20 de 20, e as duas que compactam, 19: cabe na sorte.
- **Guardar 2 começos não basta (aula 07).** As regras e o pedido ocupam os lugares, e a conversa nunca fica. Com 4, a sobra de outra versão ainda fez a última chamada esperar 58 s em vez de 3. Quem comparar segundos precisa de um servidor só para cada versão.
- **Pedir campos no resumo não guardou mais (aula 03).** No 3º corte, os campos guardaram mais em 7 conversas e o livre em 5 (p = 0,77). Depois do 1º corte, com campos este modelo listou só as ocorrências novas, e não dava mais para fechar o relatório em nenhuma das 12 conversas; com o livre, em 7 no 2º corte e em 1 no 3º. O limite de 1.200 tokens parou 9 resumos livres no 2º corte e 4 no 3º; só os 4 foram refeitos.
- **Frase curta, os campos copiam (aula 03).** A regra do mês chegou igual em 30 de 36 resumos com campos e em nenhum livre. As decisões quase não mudaram: 36 e 33 de 36.
- **Referência sem a lista do que saiu não serve (aula 03).** Sem o campo do prazo, só com a referência, o modelo não abriu nenhuma resposta inteira e errou as 12. Com a lista, abriu as 12 e acertou 10, como com a resposta inteira.
- **Totais prontos na tabela não consertaram a soma (aula 03).** 5 de 12, igual às gravações soltas. Com os totais em dia, 9 de 12, que ainda cabe na sorte (p = 0,22). Com o contexto curto, às vezes ele foi ler a ocorrência seguinte ao mês.
- **O mês de 60 cabe com a resposta curta e a tabela (aula 03).** 13 cortes em vez de 73, sem perder gravação (simulado). Com o agente, só as ocorrências 41 a 60, uma execução: 20 de 20 e o relatório certo. Base para as aulas 04 e 09.
- **A pergunta escolhe a estratégia (aula 05).** Num registro de 24 mil tokens, em 5 registros: um fato, buscar por campo 36 de 40 contra 20 por sentido, 5 com tudo dentro e 0 pelo resumo; o todo, com tudo dentro 19 de 30 contra 8 por sentido, 7 pelo resumo e 0 por campo. Em vários fatos, ninguém ganhou: campo 20, sentido 16, tudo 11 de 40. O zero do resumo nos fatos é por construção.
- **Somar já é difícil com pouco texto (aula 05).** No todo, 18 de 30 com 40 linhas e 19 com o registro inteiro: encurtar não ajudou. Se a resposta é uma conta sobre uma coluna, o código conta.
- **Outras palavras escondem linhas da busca (aula 05).** Em vários fatos com outras palavras, chegaram 0 de 20 por campo e 1 por sentido. Com o modelo escolhendo antes o motivo numa lista, as 40 perguntas com outras palavras foram de 16 para 28 certas (p = 0,0075).
- **A curva em U não apareceu (aula 05).** Com 8 mil tokens, em 64: começo 20, meio 17, fim 8, e só começo e fim se separam. O palpite daria 13. Pergunta antes ou depois do registro: 3 e 7 de 24, cabe na sorte. Repetir no fim as linhas achadas levou de 13 para 51 de 60, mas elas sozinhas, sem o registro, já davam 56.
- **O modelo anota o que já estava gravado (aula 04).** Com "anote o que vai precisar", 60 notas: 51 repetem a decisão, 32 trazem também o valor e 5 de 24 guardam inteiro o combinado que só existia na conversa. Com o pedido que dizia o que anotar, nenhuma nota em 60. De 5 a 0 cabe na sorte (p = 0,06), e isso depende da nossa leitura das notas. Copiar toda fala por código guarda as 24 (contado).
- **Conta é do código (aula 04).** 12 contas: 1 certa pelas notas e 12 pelo estado (p = 0,001). O estado não avisa o que não tem: em 32 perguntas sem campo, o modelo deu a decisão no lugar. Com um caderno vazio ao lado, disse que não consta nas 32.
- **Nota guardada não é nota lida (aula 04).** Em 12 entregas com combinado: agente sozinho 0, regra no system 12, código 12 (p = 0,0005 cada). Sozinho, ele não abriu o caderno em nenhuma das 18.
- **Dizer que acabou não bastou (aula 04).** Com "faltam: 0", o agente entregou o relatório em 1 de 12 meses; nos outros, releu ocorrências já fechadas. Na execução de 1 a 20, ele fechou: 19 de 20 certas, 287.808 tokens e nenhum dos 8 combinados anotado. Na aula 09, quem pede o fechamento é o código.
- **Dizer por escrito qual é a próxima bastou ali (aula 08), mas não no fim do mês (aula 09, mais abaixo).** Janela que fecha com uma ocorrência aberta: com a nota do modelo, a seguinte começou na certa em 8 de 24; com o arquivo do código, em 24 (p = 0,00003). O arquivo traz a linha "A próxima é…", e o pedido da nota não a pede. Fechando entre duas ocorrências, a nota acertou 23.
- **A trava garante a leitura, não a decisão (aula 08).** Em 24 contextos escolhidos por serem ruins, ele gravou sem ler nos 24. Com a trava, leu nos 24 e acertou 13 (p = 0,0002). Sozinhas na janela, ele acertava essas 24.
- **Harness inteiro, da 1 à 15, uma execução de cada (aula 08).** Arquivo do código e trava: 13 de 15, nada pulado, relatório errado, 170.775 tokens. Nota sem trava: 11 de 15, pulou a 10 e recomeçou da 1. As aulas 01 e 02 tinham feito 15 de 15.
- **O mês inteiro, da 1 à 60, uma execução de cada (aula 09).** Guardando tudo: 60 de 60 certas, 5,7 milhões de tokens lidos, maior entrada de 60.935 (23% da janela). Com o contexto gerenciado: 57 de 60 e 791 mil. A diferença nas decisões cabe na sorte (3 a 0, p = 0,25), e nenhuma das duas quebrou.
- **Quem acerta o relatório é a soma no código (aula 09).** O agente que acertou as 60 errou 5 dos 6 números do relatório. O gerenciado copiou os totais do código; sem eles, disse 28 trocas, e eram 18.
- **Dizer quantas faltam e avisar no fim resolveu a falha da aula 03 (aula 09).** Em 28 meses novos, o relatório saiu em 12 sem o conserto e em 28 com ele (p = 0,00003). São duas mudanças juntas; na aula 04, só o número não bastou (1 de 12).
- **Falha aberta: a retomada no fim do mês (aula 09).** Voltando do arquivo, ele começou na ocorrência certa em 9 de 10. Na 60ª, e depois da última, recomeçou da 1ª, com a abertura dizendo o que fazer. A aula registra e não conserta.
- **O orçamento de 8.000 tokens estoura na 7ª ocorrência.** A perda aparece quando é preciso cortar: a regra do mês, os totais e o ponto em que o agente parou.

## Cores dos diagramas no L6

| Cor | Uso no L6 |
|---|---|
| Caixa escura | O modelo |
| Azul | O que está dentro do contexto agora |
| Laranja | A parte do contexto em foco |
| Cinza | O que foi cortado, resumido ou está guardado fora |
| Verde e vermelho | Só no feedback das práticas |

---

## L6 · Aula 01 · A janela de contexto como recurso (`contexto-recurso`)

- **Conteúdo:**
  - o contexto como orçamento: quem ocupa (system, ferramentas, histórico, resultados, resposta) e quanto;
  - context rot: a qualidade cai antes de a janela encher;
  - distribuir o orçamento, com reserva para a resposta e para o próximo resultado.
- **Objetivo:** o aluno mede quem ocupa o contexto de um agente, reconhece a queda de qualidade e define um orçamento por parte.
- **Dados reais:**
  - o contexto do agente do L5 passo a passo, parte por parte, até estourar o orçamento;
  - o acerto da mesma pergunta com cada vez mais texto em volta, com a evidência presente em todos os casos. As decisões do fechamento não caíram até 21.709 tokens: a pergunta precisa ser outra (contar, somar, achar entre parecidas), e o resultado que sair é o que vai para a tela;
  - o orçamento proposto e o que sobra em cada passo.
- **Fontes:** Anthropic ("Effective context engineering for AI agents"); Chroma ("Context Rot"); L1·08.
- **Ganchos:** L1·08 (orçar uma chamada; aqui é um loop que cresce), L5·11, aula 02.

## L6 · Aula 02 · Seleção e montagem de contexto (`selecao`)

- **Conteúdo:**
  - sempre presente, buscado na hora ou excluído;
  - prioridade e ordem: o que fica quando não cabe tudo;
  - cortar o que envelheceu: o estoque de 20 passos atrás já não vale.
- **Objetivo:** o aluno escreve um montador de contexto com prioridades e regra de validade, e explica cada exclusão.
- **Dados reais:**
  - o montador em código, com o registro do que entrou, do que saiu e por quê;
  - tudo dentro vs montado: tarefas certas e tokens nas mesmas ocorrências;
  - uma decisão errada causada por um dado velho que ficou no contexto.
- **Fontes:** Anthropic (context engineering); docs de context editing da Anthropic (citadas); L4·09 (o efeito do k).
- **Ganchos:** L3·01 (partes do prompt), L4·09, aula 03.

## L6 · Aula 03 · Compressão e compactação (`compressao`)

- **Conteúdo:**
  - resumir o histórico quando o orçamento aperta: quando disparar e o que manter inteiro;
  - compactar saídas de ferramentas: guardar os campos usados e uma referência para o resto;
  - preservar dados exatos: ids, valores e regras saem do resumo e vão para uma estrutura.
- **Objetivo:** o aluno compacta um histórico sem perder ids, valores nem a instrução do começo, e confere isso com código.
- **Dados reais:**
  - resumo livre vs resumo com campos obrigatórios: quantos dados exatos sobrevivem de N, conferidos um a um;
  - saída de ferramenta inteira vs compactada: tokens e acerto;
  - a instrução do começo depois de uma, duas e três compactações.
- **Fontes:** Anthropic (compaction, citado); docs do LangGraph (summarization); Jiang et al. 2023 (LLMLingua, citado).
- **Ganchos:** L5·05 (resumir e cortar), aula 04.

## L6 · Aula 04 · Memória e estado fora do contexto (`memoria-estado`)

- **Conteúdo:**
  - scratchpads e arquivos: escrever fora e ler de volta só o necessário;
  - agentes que tomam notas: o que anotar, em que formato e quando reler;
  - estado estruturado (banco, JSON) vs notas em texto.
- **Objetivo:** o aluno dá ao agente um arquivo de notas e um estado estruturado, e decide o que vai em cada um.
- **Dados reais:**
  - 20 ocorrências só com histórico vs com notas: decisões certas e tokens;
  - o arquivo de notas real que o agente escreveu, com os erros dele;
  - a soma dos valores feita pelo modelo a partir das notas vs feita por código a partir do estado.
- **Fontes:** Anthropic (memory tool e note-taking, citados); Manus ("Context engineering for AI agents"); Packer et al. 2023 (MemGPT).
- **Ganchos:** L5·05, aula 08, aula 09.

## L6 · Aula 05 · Estratégias para contexto longo (`longo-contexto`)

- **Conteúdo:**
  - encher a janela vs buscar vs resumir;
  - lost in the middle: a posição da evidência muda o resultado;
  - escolher pela pergunta: um fato pontual, vários fatos ou uma visão do todo.
- **Objetivo:** o aluno escolhe a estratégia pelo tipo de pergunta e posiciona a evidência onde o modelo a usa.
- **Dados reais:**
  - as três estratégias nas mesmas perguntas de três tipos: acerto, tokens e tempo;
  - a mesma evidência no começo, no meio e no fim, com várias perguntas por posição. Se a curva em U não aparecer no modelo da aula, a tela mostra o que apareceu.
- **Fontes:** Liu et al. 2023 (Lost in the Middle); Hsieh et al. 2024 (RULER); dicas de contexto longo da Anthropic (citadas).
- **Ganchos:** L1·08 (agulha no palheiro; não repetir a demonstração), L4·08 e L4·09, aula 03.

## L6 · Aula 06 · Contexto das ferramentas (`contexto-ferramentas`)

- **Conteúdo:**
  - definições de ferramentas disputam espaço com a tarefa em toda chamada;
  - expor só o relevante: por etapa, por roteador ou por busca de ferramentas;
  - filtrar as saídas antes de elas entrarem no contexto.
- **Objetivo:** o aluno mede o peso das definições, expõe um subconjunto por etapa e filtra a saída no código.
- **Dados reais:**
  - tokens e escolha certa com 6, 15 e 40 ferramentas (as extras são plausíveis para uma loja, vindas de servidores MCP inventados na aula);
  - um seletor de ferramentas por embeddings: a ferramenta certa ficou na lista?
  - a saída inteira vs filtrada em código.
- **Fontes:** Anthropic (tool search e "Code execution with MCP", citados); Patil et al. (Berkeley Function Calling Leaderboard); L5·04.
- **Ganchos:** L2·06, L4·04 (busca semântica), L5·03 e L5·04.

## L6 · Aula 07 · Cache de contexto e eficiência (`cache`)

- **Conteúdo:**
  - o que o cache guarda: o prefixo já processado (KV);
  - contexto estável vs variável: um byte diferente no começo perde tudo o que vem depois;
  - num agente, acrescentar no fim preserva o cache; compactar e trocar ferramentas o quebra;
  - medir acertos de cache.
- **Objetivo:** o aluno organiza o contexto de um agente para acertar o cache, mede a taxa de acerto e pesa a compactação contra o cache perdido.
- **Dados reais:**
  - reaproveitamento de prefixo **executado de verdade** no modelo local, com tokens reaproveitados e tempo até o primeiro token, com e sem cache. Na L3·07 o cache foi só citado;
  - um relógio no começo do system prompt zerando os acertos, e o conserto;
  - a execução do fechamento só acrescentando vs compactando: tokens reprocessados.
- **Honestidade:** preço e regras de cache dos provedores são citados da documentação do dia. O custo é estimativa.
- **Fontes:** docs de prompt caching da Anthropic e da OpenAI; Manus (KV-cache hit rate); L1·05 (KV cache).
- **Ganchos:** L1·05, L3·07, aulas 02 e 03.

## L6 · Aula 08 · Harness engineering (`harness`)

- **Conteúdo:**
  - o harness é tudo o que não é o modelo: loop, system prompt, ferramentas, estado e permissões;
  - trabalhar em várias janelas: encerrar uma e começar outra com o que importa;
  - AGENTS.md: as regras do projeto num arquivo que o agente lê;
  - subagentes: gastar contexto em outra janela e trazer só a conclusão.
- **Objetivo:** o aluno desenha o harness do próprio agente em cinco partes e escreve o que uma janela deixa para a próxima.
- **Dados reais:**
  - o fechamento em três janelas com arquivo de progresso vs sem ele: ocorrências repetidas e puladas;
  - um subagente que lê um pedido longo e devolve três linhas: tokens na janela principal;
  - o mesmo modelo em dois harnesses: ocorrências certas.
- **Fontes:** Anthropic ("Effective harnesses for long-running agents"); agents.md; docs do Claude Code (memória e subagentes).
- **Ganchos:** L0·06 (dev com IA), L5·06 e L5·08, aula 09.

## L6 · Aula 09 · Projeto: agente de longo horizonte com contexto gerenciado (`projeto`)

- **Formato:** projeto guiado, como a L5·11. Termina com a especificação, os critérios de pronto e o plano para o aluno fazer o dele.
- **Conteúdo:**
  - as 60 ocorrências do fechamento com o agente ingênuo e com o gerenciado;
  - orçamento explícito, compactação e dados guardados fora;
  - arquivo de progresso, retomada e limites;
  - **uma falha de IA documentada**, registrada e tratada.
- **Objetivo:** o aluno sai com o método: orçamento, montador, compactação conferida, estado fora do contexto e uma comparação justa entre as duas versões.
- **Dados reais:**
  - ingênuo vs gerenciado: decisões certas, campos exatos, totais do relatório, tokens e o passo em que o ingênuo quebra;
  - o tamanho do contexto ao longo da execução, nas duas versões;
  - a retomada depois de uma queda no meio.
- **Fontes:** as das aulas 01–08.
- **Ganchos:** recapitula o L6 e abre o L7 (evals).

---

## Ordem de produção

O ambiente `_l6-fechamento/` vem primeiro. Depois, no máximo 2 agentes por vez:

| Onda | Aulas |
|---|---|
| 1 | 01 e 06 |
| 2 | 02 e 07 |
| 3 | 03 e 05 |
| 4 | 04 e 08 |
| 5 | 09 |
