import React from "react";
import "../styles/Register.css";

import NavBar from "../components/NavBar";
import RegisterForm from "./register/RegisterForm";
import RegisterRight from "./register/RegisterRight";
import { useAuth } from "./areausuario/AuthContext";
import { Navigate } from "react-router-dom";

export default function Register() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div style={{ padding: 24, textAlign: "center" }}>Carregando...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to="/areainicial" replace />;
  }

  return (
    <>
      <NavBar variant="register" />

      <main className="register-content">

        <RegisterForm />

        <RegisterRight />
      </main>
    </>
  );
}

// Página de cadastro: cria novas contas e também evita acesso quando já autenticado.