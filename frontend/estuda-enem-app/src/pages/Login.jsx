import React from "react";
import "../styles/Login.css";

import NavBar from "../components/NavBar";
import LoginLeft from "./login/LoginLeft";
import LoginForm from "./login/LoginForm";
import { useAuth } from "./areausuario/AuthContext";
import { Navigate } from "react-router-dom";

export default function Login() {
  const { isAuthenticated, isLoading } = useAuth();

  // Página de login: usuários já autenticados são enviados para a área inicial.
  if (isLoading) {
    return <div style={{ padding: 24, textAlign: "center" }}>Carregando...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to="/areainicial" replace />;
  }

  return (
    <>
      <NavBar variant="login" />

      <main className="login-content">
        <LoginLeft />

        <LoginForm />

      </main>
    </>
  );
}