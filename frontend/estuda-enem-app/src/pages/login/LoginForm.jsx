import { Mail, Lock } from "lucide-react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../areausuario/AuthContext";
import { autenticarUsuario } from "../../utils/authService";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  async function handleSubmit(event) {
    event.preventDefault();

    setMensagem("");
    setErro("");

    try {
      const { user, token } = await autenticarUsuario(email, senha);
      login(user, token);

      setMensagem("Login realizado com sucesso!");

      // campos limpos
      setEmail("");
      setSenha("");

      // redireciona para a rota solicitada ou área inicial
      const from = location.state?.from?.pathname;
      navigate(from || "/areainicial", { replace: true });
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao fazer login.");
    }
  }

  return (
    <section className="login-card">
      <h1>Seja bem-vindo de volta!</h1>

      <p>
        É bom te ver aqui de novo!
        <br />
        Aproveite a sua sessão de estudos
      </p>

      <hr />

      <form onSubmit={handleSubmit}>
        <label>E-mail</label>

        <div className="input">
          <Mail size={16} />

          <input
            type="email"
            placeholder="Digite seu e-mail"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <label>Senha</label>

        <div className="input">
          <Lock size={16} />

          <input
            type="password"
            placeholder="Digite sua senha"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
            required
          />
        </div>

        {/* o && funciona assim: se a expressao da esquerda for true ele exibe a da direita
        logo, se tiver erro, exibe a msg de erro
        se tiver sucesso, exibe a msg */}
        {erro && <p className="error">{erro}</p>}

        {mensagem && <p className="success">{mensagem}</p>}

        <button type="submit" className="login-button">
          Fazer login
        </button>
      </form>
    </section>
  );
}