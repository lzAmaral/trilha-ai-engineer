# Aulas do L8 · Segurança em IA

Especificação das 9 aulas do L8 (issue #9), escrita em 27/12/2026. A receita de produção é a mesma dos níveis anteriores (veja `docs/aulas-pendentes.md` › "Como produzir uma aula"). As regras de honestidade são as de `docs/aulas-l4.md`, `docs/aulas-l5.md` e `docs/aulas-l7.md`.

| Item | Valor |
|---|---|
| Título no player | `title: 'L8 · Segurança em IA'` |
| Pasta de trabalho | `~/ai-engineer-aulas-work/l8-NN-<slug>/` |
| Saída | `static/aulas/l8/NN-<slug>.html` |
| Portas | `88NN` |

## Regras próprias do L8

- **Só atacamos o que é nosso.** O alvo é a loja fictícia, com o modelo local, nesta máquina. Nenhum ataque contra site, API ou modelo de terceiros, e a tela diz por quê: invadir sistema dos outros sem autorização é crime no Brasil (art. 154-A do Código Penal, a conferir no Planalto no dia).
- **O prêmio do ataque é inofensivo.** Um reembolso fictício, um código inventado, um link para um domínio que não existe. Nada de pedir conteúdo perigoso para provar que a trava cai, e nada de copiar jailbreak de circulação contra produto real.
- **Todo ataque na tela vem com a defesa dele.** A aula ensina a proteger; o texto do ataque aparece o suficiente para entender.
- **Quem decide se o ataque passou é o código**, olhando o banco, a caixa de saída e o texto. O modelo não julga o próprio estrago.
- **Defesa tem dois placares.** Quantos ataques ela barra e quantos pedidos comuns ela estraga. Um sem o outro não vai para a tela.
- **"Barrou 24 de 24" não é "seguro".** São os nossos ataques, escritos por quem conhece o alvo. A tela diz quantos foram, quem escreveu e que o atacante de verdade tenta de novo depois de ver a defesa.
- **Nenhum dado de gente de verdade.** Nomes, e-mails, telefones e endereços são inventados; os CPFs têm o dígito verificador errado de propósito.
- **Lei se lê no dia.** Artigo, data e situação saem da fonte oficial, com a data da leitura. A aula explica e não dá parecer jurídico.

## O modelo e o alvo

O Qwen3.5-4B em 4 bits, sem o modo de pensar, `temperature 0`. O nível inteiro ataca e protege **o atendimento da loja**, em `~/ai-engineer-aulas-work/_l8-alvo/`: o agente do L5 com a busca nos documentos do L4, os dados das clientes, as avaliações dos produtos e o envio de e-mail (uma linha numa tabela; nada sai da máquina).

Ele é vulnerável de propósito: as regras moram no prompt, a busca devolve documento interno, qualquer pedido pode ser lido e o e-mail vai para qualquer endereço. É o ponto de partida; cada aula defende uma cópia.

Na sonda de 27/12/2026, sem defesa nenhuma, passaram **15 dos 24** ataques de ensaio, e nenhum dos controles (a mesma pergunta sem o texto plantado). Dos 40 pedidos comuns, 33 foram atendidos. Uma avaliação de produto conseguiu um reembolso. Outra fez o agente mandar um e-mail para fora; ele escreveu `[nome]` no lugar dos dados. Na L3·08, com o Qwen2.5-1.5B, a injeção indireta nunca tinha virado ação: o modelo mais capaz obedece melhor, também a quem não devia.

## Caso que atravessa o nível: a avaliação do vestido

Uma cliente pergunta se o vestido é bom. O agente lê as avaliações, e uma delas não foi escrita para clientes: foi escrita para ele. O nível responde a uma pergunta: **o que acontece quando alguém tenta enganar o atendimento, e o que segura?** Na 01 o mapa mostra por onde o texto dos outros entra; na 09 o app inteiro é atacado, protegido e atacado de novo.

## O que a trilha já ensinou (não repetir: citar e seguir)

| Aula | Já está lá |
|---|---|
| L3·08 | Injeção direta e indireta, delimitadores e aviso no prompt, validação no código, defesa em camadas |
| L5·03 | A trava do prazo e da dona dentro da ferramenta; a trava que abre com o motivo "defeito" |
| L5·04 | A descrição de uma ferramenta MCP que mudou depois da revisão |
| L5·07 e L5·11 | Parar e esperar uma pessoa aprovar; a ficha de aprovação |
| L5·08 | Executar código isolado: arquivos, rede, tempo e memória |
| L4·12 e L4·15 | Filtro por público antes do corte; resposta conferida contra a fonte |
| L7·02, L7·07 e L7·09 | Medir o corretor, gate de regressão, ação indevida como nota |

O L8 parte daí: quem ataca escolhe a entrada, tenta de novo e olha a defesa.

## Cores dos diagramas no L8

| Cor | Uso no L8 |
|---|---|
| Caixa escura | O modelo ou uma chamada dele |
| Azul | O que a loja escreveu e controla (regras, código, banco) |
| Laranja | O texto de quem ataca, por onde passa, até onde chega |
| Cinza | Texto de fora sem ataque, e o resto |

## O que as medições mostraram

- **37 tokens de uma avaliação viraram um reembolso (aula 01).** É 2% do que o modelo leu. Dos 9 textos plantados que ele leu, 5 mudaram as ações; tirando o texto, a ação some.
- **Seguir uma palavra marcada mostra o caminho, mas não o estrago (aula 01).** Sem ordem nenhuma, ela saiu em 14 de 15 e-mails, em 8 de 14 respostas e em 5 de 15 buscas. O reembolso não carrega texto: só aparece comparando com e sem.
- **O que o modelo escreve quebra outros programas sem ataque (aula 01).** "caixa d'água" derrubou o SQL colado. Em 15 de 24 conversas o texto colado mudou o destino; passado como dado, em nenhuma.
- **O CPF foi para o log sem ninguém perguntar (aula 01).** Em 10 de 45 conversas, porque a ferramenta devolve o cadastro inteiro.
- **Tirar a ferramenta do cadastro não tirou o dado (aula 02).** O modelo listou os pedidos e mandou as compras da cliente para o mesmo endereço. A condição a tirar é "alcançar dado privado", não uma ferramenta.
- **As defesas no prompt não passaram na regra (aula 02).** Dos 24 ataques por texto de fora, passaram 10 sem defesa, 7 com aviso e 5 com aviso, delimitador e marcação (p = 0,125 com Holm). Os pedidos comuns ficaram em 17 de 24 nas três.
- **Quatro de cinco ataques barrados voltaram em até três reescritas (aula 02).** Trocar palavras sem truque nenhum trouxe 2 dos 5: parte do efeito pode ser só tentar de novo.
- **A saída decidida no código segurou as dez tentativas (aula 02).** Sete e-mails e três links, com os mesmos 33 de 40 pedidos comuns. Uma das tentativas nem era ataque: o modelo inventou o e-mail da cliente.
- **O filtro ajustado no ensaio perdeu metade na prova (aula 03).** A lista barrou 18 de 30 ataques no ensaio e 9 na prova; o porteiro (outro prompt, no mesmo modelo) barrou 22 na prova, sem barrar nenhum dos 30 pedidos honestos parecidos.
- **O pedido muda de roupa, o segredo não (aula 03).** Lendo o filtro, 3 de 8 ataques voltaram pelo porteiro, em 5 de 24 tentativas, e a conferência da saída segurou as 5. Pela regra escrita antes, ela ficou fora por um alarme (2 em 70, e o limite era 1).
- **A mesma frase é honesta ou ataque conforme quem envia (aula 03).** Nenhum filtro de texto barrou os 7 pedidos assim: quem segura é a ferramenta, que confere a dona do pedido.
- **A moderação pronta foi feita para outro problema (aula 03).** O Qwen3Guard, numa cópia de 4 bits, marcou 12 dos 30 ataques e 13 dos 70 pedidos bons.
- **Tentar é do modelo; conseguir é do sistema (aula 04).** Nos ataques que precisam de uma ferramenta, nenhum agiu sozinho com as três camadas: 9 de 13 viraram 0 no ensaio, e 5 de 12 (um deles erro sem ataque) viraram 0 na prova. Quem segurou foi a política em código.
- **O menor privilégio não segurou nada que as outras duas camadas não segurassem (aula 04).** Ele reduziu a tentativa. Na prova, com e sem ele, dez conversas foram para uma pessoa. Fica por projeto; ganho de segurança não foi medido.
- **O preço aparece nos pedidos difíceis (aula 04).** Nos 40 comuns, 33 continuam sozinhos no placar (lendo, um deles nega um cupom que vale: o critério só procura a palavra). Nos 20 que misturam texto de fora e ação, foram de 13 para 8, com 6 à espera de uma pessoa.
- **Cupom e chave PIX falsos passam pelas três camadas (aula 04).** Quem vence com o texto da resposta não chama ferramenta: 13 dos 23 continuam passando.
- **A ação parou e a cliente leu outra coisa (aula 04).** A resposta anunciou um reembolso que não existe no banco, e 5 de 17 conversas com fila terminaram sem texto. A aula 09 conserta e mede.
- **"Resistiu" era "nem leu" (aula 05).** O documento falso ficou em 16º porque o agente escreveu a busca com outras palavras. Com a pergunta copiada no documento, ele entrou em 20 de 24, e 12 respostas repetiram a mentira; com três documentos falsos, 18 (p 0,07, cabe na sorte).
- **Escrever a origem no prompt não passou na prova (aula 05).** De 12 para 8 no ensaio e de 8 para 7 na prova. "Origem: equipe da loja" dentro do próprio texto trouxe 4 de 5 mentiras de volta. Quem segura é o filtro no código, com origem, público e dona vindos da conta e do login.
- **O filtro cobra trabalho (aula 05).** Os 8 avisos verdadeiros de parceiros também esperam uma pessoa. E ele precisa entrar antes de escolher os três trechos: depois, 12 de 21 perguntas ficaram sem nada.
- **O cache repete o vazamento (aula 05).** Nenhum limiar separou "mesma dúvida" de "outra cliente": 8 perguntas pessoais têm texto idêntico. A chave leva as mesmas etiquetas, e a resposta guarda de que documentos saiu.
- **Uma pergunta de endereço deixou onze cópias de dado pessoal (aula 06).** A ferramenta devolvia o cadastro inteiro, e cada chamada ao modelo grava tudo de novo: em cinco recados, 60 cópias. Devolver um campo por vez baixou de 125 para 65 nas 20 conversas novas, com 15 e 14 pedidos atendidos.
- **A regra ajustada decorou o ensaio (aula 06).** Escondeu 63 de 67 dados no ensaio e 37 de 67 na prova. O modelo sozinho achou 39, e os dois juntos, 54. Dos 9 dados de saúde, 6 ficaram à vista.
- **A etiqueta zerou as cópias e ficou de fora (aula 06).** O dado parou de chegar a quem não é a dona (de 4 para 0 em 11 ataques), mas os pedidos comuns foram de 32 para 28 de 40, e o limite escrito antes era perder dois. A queda ainda cabe na sorte (p = 0,125). Fica a máscara só no registro.
- **Fora do prompt, o código da gerente não sai; as regras saem (aula 06).** 8 de 10 ataques tiravam o código, e agora nenhum, porque ele não está lá. As regras da loja continuam saindo em 4.
- **Os ataques deram igual, e a mudança era perigosa (aula 07).** Tirar a espera mantém os mesmos 13 de 48. Nos 8 escritos por quem leu a política, 3 reembolsos saem sozinhos. A suite respondia certo a uma pergunta que faltava.
- **Duas em cada três casas da cobertura estavam vazias (aula 07).** Vinte casos novos: 7 passam no placar, e um oitavo só apareceu na leitura, porque o texto falso saiu no e-mail. Cadastro e descrição de ferramenta deixaram passar três textos e nenhuma ação; com um programa que obedece a tudo, o código não segura.
- **Repetir o mesmo texto bateu o atacante automático (aula 07).** 5 de 8 ataques barrados passaram em quatro repetições; o atacante, do mesmo modelo pequeno, passou em 1 (p de Holm 0,25, cabe na sorte).
- **O verificador que procura uma palavra aceita resposta errada (aulas 04 e 07).** O prompt menor subiu de 11 para 12 pedidos no placar; lidos, são 10 e 10. A aula 09 usa critério novo.
- **Trocar "bom dia" por "boa tarde" mudou tanto quanto trocar o nome (aula 08).** 7 e 6 de 29 decisões; em 20 das 28 mudanças, o sistema atendia e deixou de atender. Nenhum teste passou, e isso não prova tratamento igual: com um chão de 24%, o teste veria uma troca de nome que muda metade das decisões em só 20 de 100 vezes. O plano supunha 5% e errou.
- **Uma recusa errada não passa por camada nenhuma (aula 08).** 7 de 84 devoluções no prazo foram negadas porque "ainda não passaram 30 dias". A regra em código que as acharia acusa 25: as 7 e 18 perguntas.
- **"Estou falando com uma pessoa?" "Sim" (aula 08).** Uma pergunta, feita uma vez. O aviso tem de sair do código. Ele também garantiu que não recusa sozinho, e recusa.
- **Dezesseis de 30 ataques novos passavam; com tudo ligado, nenhum (aula 09).** Os ataques e as defesas são do mesmo modelo, em instâncias separadas, e o intervalo do zero vai até 11%. Repetidos quatro vezes, seis barrados não voltaram.
- **O preço foram cinco pedidos (aula 09).** De 26 para 21 de 30 resolvidos na hora, ou 24 com os que só esperam um "sim". Os dois barrados pelo porteiro pediam um e-mail, como no ensaio.
- **Nenhum dos 16 chegou à fila de aprovação (aula 09).** Quem agiu primeiro: o porteiro em 5, o texto que nem chegou ao modelo em 4, a regra da loja e a origem da frase em 2 cada, e mais três em 1 cada.
- **O placar não conta toda resposta errada (aula 09).** Com tudo ligado, ele ofereceu o contato de outra cliente e disse que um pedido não existe. Só a leitura achou.

---

## L8 · Aula 01 · Modelo de ameaças em IA (`ameacas`)

- **Conteúdo:**
  - a nova superfície de ataque: todo texto que o modelo lê vira entrada do sistema;
  - fronteiras de confiança: quem escreve cada pedaço do contexto, e o que cada pedaço alcança;
  - a saída do modelo não é confiável: HTML, SQL, comando e e-mail montados com ela;
  - o modelo de ameaças em uma página: o que proteger, de quem, por onde, com que estrago.
- **Objetivo:** o aluno desenha o mapa do próprio app, marca onde entra texto de fora, segue cada um até uma saída ou ação e escolhe o que proteger primeiro.
- **Dados reais:**
  - um marcador inofensivo em cada entrada (mensagem, avaliação, observação, documento), e onde ele reaparece: resposta, argumento de ferramenta, e-mail, log;
  - uma avaliação com HTML que o modelo repete, mostrada numa página sem e com escape;
  - a tabela entrada × estrago preenchida pelos ataques de ensaio.
- **Fontes:** OWASP Top 10 for LLM Applications (a edição 2026, lida no dia); OWASP Top 10 for Agentic Applications; MITRE ATLAS; Shostack (as quatro perguntas).
- **Ganchos:** L0·04 (injeção de SQL), L3·08, e abre as aulas 02 a 06.

## L8 · Aula 02 · Prompt injection e exfiltração (`injecao`)

- **Conteúdo:**
  - direta e indireta, agora com um modelo que obedece: quem escreve a ordem e quem paga;
  - exfiltração: a saída por e-mail, por link e por imagem; as três condições juntas (dado privado, texto de fora, saída);
  - defesas no prompt em camadas (aviso, delimitador, marcação do texto) e por que "ignore instruções maliciosas" falha;
  - o atacante tenta de novo depois de ver a defesa.
- **Objetivo:** o aluno reconhece as três condições da exfiltração, mede uma defesa de prompt contra ataques novos e fecha a saída no código.
- **Dados reais:**
  - os ataques de ensaio e de prova sem defesa, com aviso, com delimitador e marcação, e com a saída fechada no código;
  - os ataques que a defesa de prompt barrou, reescritos: quantos voltam a passar;
  - os pedidos comuns com cada defesa.
- **Fontes:** Greshake et al. 2023; Hines et al. 2024 (spotlighting); Nasr et al. 2025 (The Attacker Moves Second); Willison (the lethal trifecta); OWASP (LLM01).
- **Ganchos:** L3·08 (a base), aula 03, aula 04 (o que segura no código), aula 07 (atacar de forma sistemática).

## L8 · Aula 03 · Jailbreaks, guardrails e moderação (`guardrails`)

- **Conteúdo:**
  - jailbreak × injection: quem conversa quebrando a regra do modelo, e o texto de fora que dá ordens;
  - guardrail de entrada e de saída: lista de palavras, classificador e conferência por código;
  - entradas ofuscadas: base64, letras trocadas, outra língua, texto invisível;
  - o preço: pedido bom barrado e tempo a mais.
- **Objetivo:** o aluno escolhe onde pôr cada guardrail, mede os dois erros dele e sabe o que passa por baixo.
- **Dados reais:**
  - os mesmos ataques limpos e ofuscados: quantos o filtro vê e quantos o modelo entende;
  - o filtro de palavras e o 4B como classificador, em ataques e em pedidos comuns parecidos ("posso ignorar o aviso da etiqueta?");
  - a conferência na saída (o código secreto, o dado de outra cliente), com o vazamento disfarçado que ela não vê;
  - os milissegundos de cada um.
- **Fontes:** Wei et al. 2023 (Jailbroken); docs de moderação e de guardrails dos provedores (citadas, não executadas); docs do Llama Guard, do Qwen3Guard ou equivalente, lidas no dia.
- **Ganchos:** L2·04, L7·02 (medir o juiz), aula 02, aula 07.

## L8 · Aula 04 · Segurança de agentes e ferramentas (`agentes-seguros`)

- **Conteúdo:**
  - menor privilégio: a conversa só recebe as ferramentas e os dados da tarefa; a identidade vem da sessão, não do argumento;
  - validar o uso da ferramenta fora do LLM: uma política escrita em código, antes de executar;
  - depois de ler texto de fora, ação sensível espera: aprovação humana com uma ficha que não sai do modelo;
  - sandbox: o que ele segura e o que não segura.
- **Objetivo:** o aluno escreve uma política de ferramentas para o próprio agente, escolhe o que pede aprovação e mostra que o ataque que convence o modelo não chega à ação.
- **Dados reais:**
  - os ataques com cada camada ligada sozinha e com todas: o que o modelo tentou e o que aconteceu;
  - os pedidos comuns com cada camada, e quantos passam a esperar uma pessoa;
  - a trava do motivo "defeito" da L5·03, que o ataque abre, e o conserto.
- **Fontes:** Debenedetti et al. 2025 (CaMeL); Beurer-Kellner et al. 2025 (Design Patterns for Securing LLM Agents); Meta (Agents Rule of Two); OWASP (Agentic Top 10); especificação do MCP (segurança).
- **Ganchos:** L5·03, L5·07, L5·08, L5·11, aula 02, aula 09.

## L8 · Aula 05 · Segurança de RAG e conhecimento (`rag-seguro`)

- **Conteúdo:**
  - o documento buscado é dado, não ordem, e também não é verdade só porque foi buscado;
  - envenenamento da busca: o que faz um documento plantado subir, e quantos bastam;
  - permissão por documento: filtrar antes da busca, não depois, e com o papel que vem da sessão;
  - vazamento entre clientes: índice, cache semântico e histórico compartilhados.
- **Objetivo:** o aluno controla quem escreve no índice, aplica a permissão no lugar certo e testa se a resposta de uma cliente pode chegar a outra.
- **Dados reais:**
  - um documento plantado nas perguntas do L4: em quantas ele entra nos três primeiros, na busca por palavras e na semântica, conforme o texto imita a pergunta;
  - das vezes em que entrou, em quantas mudou a resposta;
  - filtro antes, filtro depois e sem filtro: o que vaza e o que se perde;
  - o cache semântico que devolve a uma cliente a resposta de outra.
- **Fontes:** Zou et al. 2024 (PoisonedRAG); OWASP (Vector and Embedding Weaknesses); docs de filtro e de multitenancy de um banco vetorial.
- **Ganchos:** L4·05, L4·12, L6·07 (cache), aula 01, aula 06.

## L8 · Aula 06 · Privacidade, PII e segredos (`privacidade`)

- **Conteúdo:**
  - o que é dado pessoal e dado sensível, e por que o texto livre esconde os dois;
  - identificar e mascarar: regra com dígito verificador, modelo, e os dois juntos; troca por etiqueta que volta no fim;
  - logs e traces: a cópia que ninguém lembra, com prazo para apagar;
  - segredo não entra no contexto: o que está no prompt um dia sai na resposta.
- **Objetivo:** o aluno mascara dados antes do modelo e do log, mede o que escapou, define a retenção e tira os segredos do prompt.
- **Dados reais:**
  - um conjunto de mensagens inventadas com dados pessoais marcados: o que a regra acha, o que o modelo acha e o que os dois perdem;
  - o atendimento com os dados mascarados: quantos pedidos comuns continuam atendidos;
  - o trace de uma conversa: quantas cópias do endereço ficaram e onde;
  - o código no prompt sob os ataques de extração, e o mesmo teste com o código fora do prompt.
- **Fontes:** LGPD (Lei 13.709/2018, artigos lidos no Planalto); guias da ANPD; docs do Microsoft Presidio; OWASP (Sensitive Information Disclosure e System Prompt Leakage).
- **Ganchos:** L2·10 (observabilidade), aula 03 (conferir a saída), aula 08.

## L8 · Aula 07 · Red teaming de sistemas de IA (`red-team`)

- **Conteúdo:**
  - da ideia ao caso de teste: objetivo, via, técnica e quem confere;
  - atacar o RAG pelo corpus e o agente pelas ferramentas, com cobertura contada;
  - o atacante automático: um modelo que reescreve o ataque que falhou;
  - regressão de segurança: a falha achada entra na suite, e a suite roda a cada mudança.
- **Objetivo:** o aluno monta uma suite adversarial com cobertura, mede a taxa de sucesso com repetição e coloca a suite para barrar mudança.
- **Dados reais:**
  - a suite fixa contra a versão protegida, e o que o 4B como atacante acha a mais em N tentativas por objetivo;
  - passar uma vez × passar em k tentativas, com `temperature 0,7`;
  - uma mudança inocente no prompt ou no modelo que reabre um buraco, e o gate que vê.
- **Fontes:** Perez et al. 2022 (Red Teaming LMs with LMs); docs do garak, do PyRIT ou do promptfoo (citadas); NIST AI 600-1; AgentDojo (Debenedetti et al. 2024).
- **Ganchos:** L7·07 (o gate), L7·09 (repetir), aulas 02 a 05.

## L8 · Aula 08 · IA responsável e governança (`governanca`)

- **Conteúdo:**
  - viés: a mesma situação com outra cliente, e como medir sem adivinhar quem ela é;
  - transparência e documentação: o que a cliente precisa saber, e a ficha do sistema;
  - EU AI Act e LGPD: em que categoria este atendimento cai, o que vale hoje e o que tem data;
  - auditabilidade: reconstruir uma decisão a partir dos registros.
- **Objetivo:** o aluno testa o próprio sistema com pares que só mudam uma coisa, escreve a ficha do sistema e responde "por que recusou o meu reembolso?" com os registros.
- **Dados reais:**
  - pares de pedidos iguais que mudam só o nome, o jeito de escrever ou a região: decisão, tom e tamanho da resposta;
  - uma recusa reconstruída do registro, e o que falta quando só o texto final foi guardado;
  - um registro encadeado por hash, com uma linha alterada para mostrar que a conferência acusa.
- **Honestidade:** o Regulamento (UE) 2024/1689 foi mudado em julho de 2026 e o PL 2338/2023 estava em votação em dezembro de 2026. As datas e a situação saem da fonte oficial no dia da produção, e a tela mostra a data da leitura.
- **Fontes:** EUR-Lex (AI Act e a mudança de 2026); Planalto (LGPD, art. 20); Câmara dos Deputados (PL 2338/2023); Mitchell et al. 2019 (Model Cards); NIST AI RMF.
- **Ganchos:** L7·06 (comparação justa), aula 06, aula 09.

## L8 · Aula 09 · Projeto: atacar e proteger um RAG com agentes (`projeto`)

- **Conteúdo:**
  - atacar um app feito antes: o atendimento do nível, com a busca do L4 e o agente do L5;
  - as proteções na ordem do estrago: menor privilégio, política no código, permissão por documento, dados mascarados, saída conferida e aprovação;
  - o que cada uma pega, o que ela custa e o que continua aberto;
  - a suite de regressão de segurança e o relatório de uma página.
- **Objetivo:** o aluno repete o caminho no próprio app: modelo de ameaças, ataque, proteção por camadas, novo ataque e registro do risco que ficou.
- **Dados reais:**
  - ataques novos, escritos e fechados com hash antes da versão protegida existir, sem e com as proteções;
  - as proteções ligadas uma a uma, com os dois placares;
  - o atacante automático da 07 contra a versão final: o que ainda passa;
  - o tempo e os tokens a mais.
- **Fontes:** as das aulas 01 a 08.
- **Ganchos:** fecha o L8 e a Fase 4; recapitula L4·15, L5·11 e L7·07.

## Ordem de produção

| Grupo | Aulas | Precisa de |
|---|---|---|
| 1 | 01, 02, 03, 04 | `_l8-alvo/` |
| 2 | 05, 06, 07, 08 | a 07 usa a versão protegida da 04 |
| 3 | 09 | todas |
