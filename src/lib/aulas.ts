import { niveis, type Modulo, type Nivel } from './roadmap.ts';

// Aulas já produzidas (arquivo em static/aulas/<nivel>/<NN>-<slug>.html).
// Ao publicar uma aula nova, acrescente o slug do módulo aqui.
export const publicadas: Record<string, string[]> = {
	l0: ['python', 'web-http', 'fastapi', 'dados', 'git', 'dev-com-ia', 'containers', 'projeto'],
	l1: ['o-que-e-um-llm', 'tokenizacao', 'dentro-de-um-llm', 'como-llms-aprendem', 'inferencia', 'sampling', 'raciocinio', 'janela-de-contexto', 'falhas', 'panorama', 'benchmarks', 'escolher-modelo'],
	l2: ['primeiras-chamadas', 'streaming', 'langchain', 'saidas-estruturadas', 'tool-calling', 'boas-ferramentas', 'workflows', 'concorrencia', 'robustez', 'custo-observabilidade', 'frameworks', 'projeto'],
	l3: ['anatomia', 'few-shot', 'decomposicao', 'system-prompt', 'controle-de-saida', 'confiabilidade', 'versionamento', 'injecao', 'projeto'],
	l4: ['ingestao', 'chunking', 'embeddings', 'busca-semantica', 'vector-db', 'hibrida', 'projeto-busca', 'arquitetura-rag', 'rag-do-zero', 'reranking', 'query-transform', 'citacoes', 'rag-avancado', 'rag-frameworks', 'projeto-rag'],
	l5: ['o-que-e-agente', 'react', 'ferramentas', 'mcp', 'memoria', 'multiagentes', 'langgraph', 'sandbox', 'confiabilidade', 'frameworks', 'projeto'],
	l6: ['contexto-recurso', 'selecao', 'compressao', 'memoria-estado', 'longo-contexto', 'contexto-ferramentas', 'cache', 'harness', 'projeto'],
	l7: ['intro-evals', 'metodos', 'offline-online', 'benchmarking', 'evolucao-benchmarks', 'evals-custom', 'suite-regressao', 'evals-rag', 'evals-agentes'],
	l8: ['ameacas', 'injecao', 'guardrails', 'agentes-seguros', 'rag-seguro', 'privacidade', 'red-team', 'governanca', 'projeto']
};

export const numero = (nivel: Nivel, modulo: Modulo) =>
	String(nivel.modulos.indexOf(modulo) + 1).padStart(2, '0');

export const arquivoDaAula = (nivel: Nivel, modulo: Modulo) =>
	`/aulas/${nivel.slug}/${numero(nivel, modulo)}-${modulo.slug}.html`;

export const temAula = (nivel: Nivel, modulo: Modulo) =>
	(publicadas[nivel.slug] ?? []).includes(modulo.slug);

export const aulasDoNivel = (nivel: Nivel) => nivel.modulos.filter((m) => temAula(nivel, m));

export const nivelTemAulas = (nivel: Nivel) => aulasDoNivel(nivel).length > 0;

export const totalPublicadas = () => niveis.reduce((s, n) => s + aulasDoNivel(n).length, 0);

/** Ordem global das aulas publicadas, para achar "a próxima". */
export const sequencia = () =>
	niveis.flatMap((n) => aulasDoNivel(n).map((m) => ({ nivel: n, modulo: m })));
