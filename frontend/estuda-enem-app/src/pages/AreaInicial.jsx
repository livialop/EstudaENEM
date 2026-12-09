import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./areausuario/AuthContext";
import NavBar from "../components/NavBar";
import Sidebar from "./areainicial/Sidebar";
import WelcomeBanner from "./areainicial/WelcomeBanner";
import QuickActions from "./areainicial/QuickActions";
import PerformanceCard from "./areainicial/PerformanceCard";
import JourneySteps from "./areainicial/JourneySteps";
import "../styles/AreaInicial.css";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

// Página principal do aluno: reúne atalhos, desempenho e a jornada de estudos.

export default function Dashboard() {
  const { logout, token, user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [dadosIniciais, setDadosIniciais] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function carregarAreaInicial() {
      try {
        const response = await fetch(`${API_URL}/area_inicial`, {
          signal: controller.signal,
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error("Não foi possível carregar os dados da área inicial.");
        }

        const dados = await response.json();
        setDadosIniciais(dados);
        updateUser({
          nome: dados.usuario.nome,
          email: dados.usuario.email,
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          setErro(error instanceof Error ? error.message : "Erro ao carregar a área inicial.");
        }
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }

    carregarAreaInicial();
    return () => controller.abort();
  }, [token, updateUser]);

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <div className="dash-app">
      <NavBar />

      <div className="dash-body">
        <Sidebar onSair={handleLogout} />

        <main className="dash-main">
          <div className="dash-greeting">
            <h1>Olá, {user?.nome || "futuro(a) aprovado(a)"}!</h1>
            <p>Prontos para mais um dia de estudos?</p>
          </div>

          <WelcomeBanner />

          <div className="dash-grid">
            <QuickActions />
            <PerformanceCard
              desempenho={dadosIniciais?.desempenho}
              carregando={carregando}
              erro={erro}
            />
          </div>

          <JourneySteps />
        </main>
      </div>
    </div>
  );
}