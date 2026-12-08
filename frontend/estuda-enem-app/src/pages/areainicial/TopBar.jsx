import React from "react";
import {
  ChevronDown,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../areausuario/AuthContext";

export default function TopBar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const logoRoute = isAuthenticated ? "/areainicial" : "/";

  function handleLogout() {
    try {
      logout();
    } finally {
      navigate("/", { replace: true });
    }
  }

  return (
    <header className="topbar">
      <div className="logo">
        <Link to={logoRoute}>
          Estuda<span>ENEM</span>
        </Link>
      </div>

      <div className="center-link">
        <nav className="center-link">
          <Link to="/simulados">Simulados</Link>
          <Link to="/questoes">Questões</Link>
          <Link to="/sobrenos">Sobre nós</Link>
        </nav>
      </div>

      <div className="dash-navbar__actions">
        <Link to="/areausuario" className="dash-user-btn">
          Olá, {user?.nome || "Aluno"}
          <ChevronDown size={16} />
        </Link>
      </div>

    </header>
  );
}