const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

/**
 * GET /simulado  ->  list[QuestaoResponse]
 * Filtros opcionais: prova_id, ano, disciplina, idioma
 */
export async function buscarQuestoes({
  provaId,
  ano,
  disciplina,
  idioma,
  signal,
} = {}) {
  const params = new URLSearchParams();

  if (provaId) params.set("prova_id", provaId);
  if (ano) params.set("ano", ano);
  if (disciplina) params.set("disciplina", disciplina);
  if (idioma) params.set("idioma", idioma);

  const query = params.toString();
  const resposta = await fetch(`${API_URL}/simulado${query ? `?${query}` : ""}`, {
    signal,
  });

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar as questões.");
  }

  return resposta.json();
}

export async function buscarProvasDisponiveis({ signal } = {}) {
  const resposta = await fetch(`${API_URL}/simulado/provas`, { signal });

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar os simulados disponíveis.");
  }

  return resposta.json();
}

export async function buscarResultadosSimulado(token, { signal } = {}) {
  const resposta = await fetch(`${API_URL}/simulado/resultados`, {
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar seu histórico de simulados.");
  }

  return resposta.json();
}

export async function salvarResultadoSimulado(token, resultado) {
  const resposta = await fetch(`${API_URL}/simulado/resultados`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(resultado),
  });

  if (!resposta.ok) {
    throw new Error("Não foi possível salvar o resultado do simulado.");
  }

  return resposta.json();
}