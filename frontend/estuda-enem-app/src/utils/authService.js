const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export async function autenticarUsuario(email, senha) {
  const dados = new URLSearchParams({ username: email, password: senha });
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    credentials: "include",
    body: dados,
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Erro ao fazer login.");
  }
  if (!data.access_token) {
    throw new Error("A API não retornou um token de acesso.");
  }

  const perfilResponse = await fetch(`${API_URL}/usuarios/me`, {
    headers: { Authorization: `Bearer ${data.access_token}` },
  });
  if (!perfilResponse.ok) {
    throw new Error("Não foi possível carregar os dados do usuário.");
  }

  const perfil = await perfilResponse.json();
  return {
    token: data.access_token,
    user: {
      nome: perfil.nome,
      email: perfil.email,
      avatarUrl: perfil.foto_url || null,
    },
  };
}
