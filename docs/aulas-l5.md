# Aulas do L5 · Agentes de IA

Especificação das 11 aulas do L5 (issue #6), escrita em 23/12/2026. A receita de produção é a mesma dos níveis anteriores (veja `docs/aulas-pendentes.md` › "Como produzir uma aula").

| Item | Valor |
|---|---|
| Título no player | `title: 'L5 · Agentes de IA'` |
| Pasta de trabalho | `~/ai-engineer-aulas-work/l5-NN-<slug>/` |
| Saída | `static/aulas/l5/NN-<slug>.html` |

O L5 é feito antes das aulas 12–15 do L4, que continuam pendentes no branch `5-l4-rag`. Nenhuma aula do L5 depende delas: a busca na política da loja entra aqui como uma ferramenta pronta.

## O modelo das aulas

Continua valendo a decisão de 25/11/2026: **só modelo local**, sem chave de API e sem custo, no formato Chat Completions da OpenAI.

- **Os modelos precisam ser baixados de novo.** Em 23/12/2026 a pasta do cache (`l1-01-o-que-e-um-llm/tooling/hf`) não existia mais.
- **O modelo do nível é escolhido por medição, antes da aula 01.** O Qwen2.5-1.5B dos níveis L2–L4 erra muito em tarefas de várias chamadas (na L2·07, como agente, ele respondeu sem chamar nenhuma ferramenta em mensagens que pediam ação). Um agente que nunca completa a tarefa não ensina o loop. A sonda roda as 24 tarefas da loja (abaixo) e compara:

  | Candidato | Download | Observação |
  |---|---|---|
  | `Qwen/Qwen2.5-1.5B-Instruct` | 3,09 GB | O mesmo do L2 ao L4; números comparáveis |
  | `mlx-community/Qwen3-4B-4bit` | 2,26 GB | Maior e quantizado; roda com MLX |
  | `mlx-community/Qwen3.5-4B-4bit` | 3,03 GB | Mais novo; conferir suporte a ferramentas no MLX |

  Baixe um candidato por vez. Fica o que completar mais tarefas cabendo na memória. Se dois ficarem a uma ou duas tarefas de distância, fica o de menor download. O resultado da sonda é um dado real da aula 01.
- **A troca de modelo é dita na tela.** Se o modelo mudar, as aulas que citarem números do L2 ao L4 dizem que eles vieram de outro modelo.
- **Instância própria por aula:** porta `85NN`, ligada só enquanto mede e derrubada ao terminar.
- **`repetition_penalty: 1.0` em toda chamada** (achado da L3·02).
- **Honestidade nas telas:** as regras do L2 ao L4 continuam, e ganham três próprias de agentes.
  - **O acerto é o estado final, não o texto.** Uma tarefa conta como feita quando o banco da loja termina como esperado e nada além do pedido mudou. O modelo dizer "troca aberta" não conta.
  - **Uma execução não prova nada.** Agentes variam muito. Cada placar traz o número de tarefas e de rodadas, e diferença de uma ou duas tarefas é ruído.
  - **O modelo é pequeno.** Um limite medido aqui pode sumir num modelo de fronteira. A tela diz isso ao tirar uma conclusão geral.

## Caso que atravessa o nível: o agente de pós-venda

A loja é a mesma do L0 ao L4. No L2 o assistente respondia e criava pedidos. No L5 ele vira um **agente de pós-venda**: recebe um pedido como "meu vestido do pedido 57 ficou apertado, quero o G" e decide sozinho quais passos dar, porque o caminho depende do que ele encontra (o pedido existe? está no prazo? tem estoque do G?).

**Ambiente compartilhado:** `~/ai-engineer-aulas-work/_l5-loja/`. As aulas o copiam e nunca o alteram.

- `loja.py`: o banco SQLite (pedidos, estoque, trocas, reembolsos) e as funções da loja, com semente fixa e a data de hoje fixada em 10/12/2026, para o prazo de troca dar sempre o mesmo resultado.
- `ferramentas.py`: as ferramentas e os schemas.

  | Ferramenta | Tipo | O que faz |
  |---|---|---|
  | `consultar_pedido` | leitura | Itens, valores, data de recebimento e situação |
  | `listar_pedidos` | leitura | Pedidos de uma cliente |
  | `consultar_estoque` | leitura | Quantidade por produto e tamanho |
  | `buscar_politica` | leitura | Trecho da política de trocas vigente (corpus do L4) |
  | `abrir_troca` | consequência | Reserva a peça nova e abre a troca |
  | `reembolsar` | consequência | Registra o reembolso; pede aprovação humana |

- `tarefas.jsonl`: 24 tarefas com o pedido da cliente e o **estado final esperado** do banco. Tipos: `direta` (uma ou duas chamadas), `encadeada` (três ou mais), `ramo` (o caminho muda no meio, como falta de estoque), `recusa` (fora do prazo, ou pedido de outra cliente) e `conversa` (não precisa de ferramenta).
- `avaliar.py`: roda um agente nas tarefas e compara o estado final com o esperado. Informa tarefas completas, passos, tokens e ações indevidas.

**Regras da loja usadas nas tarefas** (`politica-trocas-2026`): 30 dias corridos a partir do recebimento, 90 dias para defeito, primeira troca do pedido com frete grátis e reembolso em até 10 dias úteis.

## Cores dos diagramas no L5

| Cor | Uso no L5 |
|---|---|
| Caixa escura | Um modelo, sempre com o nome escrito |
| Azul | O que entra no contexto: mensagens, resultados de ferramentas, memória |
| Laranja | O passo do agente que está acontecendo agora |
| Cinza | O que está fora de foco ou já passou |
| Verde e vermelho | Só no feedback das práticas. Tarefa completa ou não usa símbolo e texto |

## Infra local

Igual à do L4: `uv` com venv na pasta da aula, SDK `openai`, no máximo uma instância do modelo por vez na máquina toda, limpeza ao terminar e **nada de Docker**. Antes de subir o modelo, confira `df -h`: com menos de 8 GB livres, pare e avise.

---

## L5 · Aula 01 · O que é um agente? (`o-que-e-agente`)

- **Conteúdo:**
  - o loop do agente: o modelo decide → o código executa → o resultado volta ao contexto → repete até parar;
  - workflow vs agente: quem escolhe o próximo passo, o código ou o modelo;
  - quando não construir um: caminho conhecido, erro caro ou resposta que cabe em uma chamada.
- **Objetivo:** o aluno reconhece o loop num registro real, diz quem decidiu cada passo e recusa um agente quando um workflow resolve.
- **Dados reais:**
  - a sonda de escolha do modelo nas 24 tarefas;
  - uma tarefa `ramo` completa, passo a passo, com as mensagens cruas;
  - as mesmas tarefas `diretas` num workflow fixo e no agente: tarefas completas, chamadas e tokens.
- **Fontes:** Anthropic ("Building effective agents"); guia de agentes da OpenAI (citado); Russell e Norvig (definição clássica de agente).
- **Ganchos:** L2·05 (o loop de ferramentas), L2·07 (workflow vs agente), aula 02.

## L5 · Aula 02 · ReAct, planejamento e reflexão (`react`)

- **Conteúdo:**
  - o loop escrito à mão, sem framework: pensar, agir, observar;
  - planejar tudo antes vs decidir passo a passo;
  - reflexão: conferir contra um sinal externo ajuda; pedir "revise sua resposta" sem sinal novo ajuda pouco;
  - condições de parada: resposta final, limite de passos, repetição da mesma chamada.
- **Objetivo:** o aluno escreve o loop em poucas dezenas de linhas, com três condições de parada, e escolhe entre planejar antes e decidir passo a passo.
- **Dados reais:**
  - o loop à mão nas 24 tarefas: só agir vs pensar e agir;
  - plano fechado vs passo a passo nas tarefas `ramo`, em que o plano envelhece no meio;
  - um loop infinito real (a mesma chamada repetida) e a parada que o corta;
  - reflexão com e sem o estado do banco como sinal.
- **Fontes:** Yao et al. 2022 (ReAct); Wang et al. 2023 (Plan-and-Solve); Shinn et al. 2023 (Reflexion); Huang et al. 2023 (limites da autocorreção).
- **Ganchos:** L1·07 (raciocínio), L3·03 (decomposição), aula 09.

## L5 · Aula 03 · Ferramentas para agentes (`ferramentas`)

- **Conteúdo:**
  - recuperar de falhas: o erro volta como resultado, com o que tentar em seguida;
  - limitar o tamanho do resultado: paginar, filtrar, cortar avisando que cortou;
  - só leitura vs com consequência: permissão, confirmação e idempotência para as que mudam o mundo.
- **Objetivo:** o aluno classifica as ferramentas pelo efeito, escreve erros que o agente consegue usar e limita resultados sem esconder o corte.
- **Dados reais:**
  - a mesma falha com erro cru vs erro que orienta: tarefas recuperadas;
  - `listar_pedidos` devolvendo 200 pedidos vs os 5 mais recentes com aviso: tokens e acerto;
  - `reembolsar` com e sem trava: ações indevidas nas tarefas `recusa`.
- **Fontes:** Anthropic ("Writing tools for agents"); OWASP Top 10 for LLM Applications (Excessive Agency); docs de function calling da OpenAI.
- **Ganchos:** L2·06 (boas ferramentas; não repetir nomes e descrições), aula 04, aula 09.

## L5 · Aula 04 · MCP (Model Context Protocol) (`mcp`)

- **Conteúdo:**
  - o problema: cada app integrando cada ferramenta de um jeito;
  - host → client → server, e o que cada um faz;
  - ferramentas, recursos e prompts; transporte por stdio e por HTTP;
  - construir um servidor e um cliente;
  - permissões e servidores não confiáveis: a descrição da ferramenta também é texto que entra no contexto.
- **Objetivo:** o aluno expõe as ferramentas da loja num servidor MCP, liga o agente a ele e decide o que um servidor desconhecido pode fazer.
- **Dados reais:**
  - um servidor MCP da loja com o SDK oficial em Python e as mensagens JSON-RPC cruas de `initialize`, `tools/list` e `tools/call`;
  - o agente da aula 02 usando o servidor sem mudar o loop;
  - um servidor de teste, escrito na própria aula, com uma instrução escondida na descrição da ferramenta, e a barreira no host. Só contra o modelo local, uma carga só, sem técnica de evasão.
- **Fontes:** especificação oficial do MCP (versão do dia); SDK oficial em Python; a página de segurança da especificação.
- **Ganchos:** L3·08 (injeção), aula 03, aula 06 (MCP vs A2A).

## L5 · Aula 05 · Noções de memória (`memoria`)

- **Conteúdo:**
  - curto prazo (o contexto desta conversa) vs longo prazo (guardado fora e buscado depois);
  - o ciclo: escrever → buscar → atualizar → esquecer;
  - resumir e cortar o histórico;
  - o que não guardar: dado pessoal sem necessidade, segredo e instrução vinda de terceiros.
- **Objetivo:** o aluno decide o que vai para a memória, busca só o que serve para a conversa atual e trata um fato que mudou.
- **Dados reais:**
  - a mesma cliente em duas conversas, sem e com memória ("uso M" vira "agora uso G");
  - um fato desatualizado: acrescentar sem atualizar vs substituir, com o erro que aparece;
  - o que se perde ao cortar os turnos antigos vs resumir.
- **Fontes:** Packer et al. 2023 (MemGPT); Park et al. 2023 (Generative Agents); docs de memória do LangGraph.
- **Ganchos:** L1·08 (janela e memória do app), L6·03 e L6·04, que aprofundam. Esta aula fica nas noções.

## L5 · Aula 06 · Arquiteturas multiagente (`multiagentes`)

- **Conteúdo:**
  - orquestrador → workers, handoffs e supervisor;
  - o que se perde entre agentes: cada um só sabe o que recebeu;
  - A2A (agente fala com agente) vs MCP (agente usa ferramenta);
  - quando um agente forte basta.
- **Objetivo:** o aluno desenha as três arquiteturas, prevê onde a informação se perde e justifica com números por que ficar com um agente ou dividir.
- **Dados reais:**
  - um agente com todas as ferramentas vs orquestrador com dois workers nas 24 tarefas: completas, chamadas, tokens e tempo;
  - um handoff real em que o segundo agente não recebeu o número do pedido;
  - uma tarefa de leitura paralela (conferir 12 pedidos), em que dividir faz sentido.
- **Fontes:** Anthropic ("How we built our multi-agent research system"); Cognition ("Don't build multi-agents"); Cemri et al. 2025 (falhas de sistemas multiagente); especificação do A2A.
- **Ganchos:** L2·07 (fan-out), aula 04, L6·08 (subagentes).

## L5 · Aula 07 · Agentes com LangGraph (`langgraph`)

- **Conteúdo:**
  - estado, nós e arestas: o loop da aula 02 desenhado como grafo;
  - checkpoints: o estado salvo a cada passo;
  - humano no loop: parar antes da ação, mostrar e continuar;
  - execuções retomáveis depois de uma queda.
- **Objetivo:** o aluno reescreve o agente como grafo, pausa antes de `reembolsar` e retoma a execução em outro processo.
- **Dados reais:**
  - o grafo real do agente e o placar dele contra o do loop à mão;
  - uma aprovação de verdade: interromper, aprovar, continuar; e recusar;
  - o processo morto no meio (`kill`) e retomado pelo checkpoint em SQLite, sem abrir a troca duas vezes.
- **Fontes:** docs do LangGraph do dia (persistence, interrupts, durable execution).
- **Ganchos:** L2·11 (LangGraph citado), aula 02, aula 09.

## L5 · Aula 08 · Execução isolada (sandbox) (`sandbox`)

- **Conteúdo:**
  - por que isolar: código escrito pelo modelo roda com os seus poderes;
  - restringir arquivos, rede, tempo e memória;
  - os níveis: processo restrito, container, microVM; E2B e Modal como serviços prontos.
- **Objetivo:** o aluno executa código gerado pelo modelo com escrita limitada a uma pasta, sem rede e com tempo máximo, e escolhe o nível de isolamento pelo risco.
- **Dados reais:**
  - código gerado pelo modelo para somar vendas de um CSV, rodando no `sandbox-exec` do macOS com um perfil escrito na aula (testado em 23/12/2026: barrou escrita fora da pasta, rede e leitura de uma pasta protegida);
  - as tentativas barradas: escrever fora da pasta, abrir conexão, passar do tempo, com a mensagem real de cada uma;
  - o custo do isolamento em milissegundos.
- **Honestidade:** a Apple marca o `sandbox-exec` como obsoleto, e a tela diz isso, com o equivalente no Linux (bubblewrap) citado. E2B, Modal, gVisor e Firecracker aparecem citados da documentação, não executados.
- **Fontes:** docs do E2B e do Modal; Agache et al. 2020 (Firecracker); docs do gVisor e do bubblewrap; `man sandbox-exec`.
- **Ganchos:** L0·07 (containers), aula 03, L6·08 (permissões do harness).

## L5 · Aula 09 · Confiabilidade, UX e recuperação de falhas (`confiabilidade`)

- **Conteúdo:**
  - orçamentos de passos, tempo e custo, e o que o agente faz quando acabam;
  - operações idempotentes e retomada: repetir sem duplicar;
  - o que a pessoa vê: progresso, plano e ação pendente;
  - cancelar, pausar e redirecionar no meio.
- **Objetivo:** o aluno define orçamentos medindo as execuções boas, torna a ação com consequência idempotente e desenha as telas de progresso e de pausa.
- **Dados reais:**
  - a distribuição de passos e tokens das execuções completas e das perdidas, e o limite escolhido a partir dela;
  - uma falha depois de gravar e antes de responder: a troca duplicada sem chave de idempotência e única com ela;
  - um cancelamento e um redirecionamento no meio de uma tarefa, com o estado do banco depois.
- **Fontes:** L2·09 (robustez); docs de idempotência da Stripe; HumanLayer ("12-factor agents"); Yao et al. 2024 (τ-bench, consistência entre rodadas).
- **Ganchos:** L2·09, aulas 02, 03 e 07.

## L5 · Aula 10 · Frameworks e bibliotecas de agentes (`frameworks`)

- **Conteúdo:**
  - LangGraph, Google ADK, CrewAI, Agno e OpenAI Agents SDK;
  - comparar pela arquitetura: quem controla o fluxo, onde mora o estado, como se pausa e como se observa;
  - quando o loop à mão ainda é a melhor escolha.
- **Objetivo:** o aluno lê a documentação de um framework procurando quatro respostas (fluxo, estado, pausa, observação) e escolhe para três cenários.
- **Dados reais:**
  - a mesma tarefa em pelo menos dois frameworks além do LangGraph, contra o servidor local: linhas, tamanho instalado, tempo de import e tokens de prompt que o framework acrescenta;
  - os atritos reais de ligar cada um ao servidor local;
  - versões e datas conferidas no dia.
- **Fontes:** docs oficiais de cada framework (versão do dia); PyPI.
- **Ganchos:** L2·11 (frameworks de orquestração; não repetir), aula 07.

## L5 · Aula 11 · Projeto: um agente estilo produção (`projeto`)

- **Formato:** projeto guiado, como a L2·12 e a L3·09. Mostra a construção real e termina com a especificação, os critérios de pronto e o plano para o aluno fazer o dele (pesquisa, MCP ou agente de código).
- **Conteúdo:**
  - o agente de pós-venda completo: 3+ ferramentas por MCP, estado explícito, condições de parada e orçamentos;
  - recuperação de falhas e retomada;
  - aprovação humana antes do reembolso;
  - **uma falha de IA documentada**, registrada e tratada.
- **Objetivo:** o aluno sai com a especificação, o conjunto de tarefas com estado final esperado e o plano em etapas.
- **Dados reais:**
  - o placar das 24 tarefas em várias rodadas, da primeira versão à final, com ações indevidas à parte;
  - uma execução com queda, retomada e aprovação;
  - passos, tokens e tempo por tarefa.
- **Fontes:** as das aulas 01–10.
- **Ganchos:** recapitula o L5 e abre o L6 (o contexto que cresce a cada passo) e o L7 (evals).

---

## Ordem de produção

O ambiente `_l5-loja/` e a sonda do modelo vêm primeiro. Depois, no máximo 2 agentes por vez:

| Onda | Aulas | Por quê |
|---|---|---|
| 1 | 01 e 08 | A 08 quase não usa o modelo e não depende do loop |
| 2 | 02 e 04 | A 02 grava o loop de base que as outras copiam |
| 3 | 03 e 05 | Partem do loop da 02 |
| 4 | 06 e 07 | Partem do loop da 02 |
| 5 | 09 e 10 | A 09 usa os registros das anteriores |
| 6 | 11 | Fecha o nível |
