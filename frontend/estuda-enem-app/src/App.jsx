// Página central da aplicação: reúne os provedores e configura todas as rotas.
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Homepage from "./pages/Homepage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Perfil from "./pages/Perfil";
import Simulado from "./pages/Simulado";
import SimuladoProva from "./pages/SimuladoProva";
import Equipe from "./pages/Equipe";
import AreaInicial from "./pages/AreaInicial";
import Selecionarquest from "./pages/Selecionarquest";
import { AuthProvider } from "./pages/areausuario/AuthContext";
import ProtectedRoute from "./pages/areausuario/ProtectedRoute";
import ResolverQuestoes from "./pages/ResolverQuestoes";
import ResolverSimulado from "./pages/resolversimulado/ResolverSimulado";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Homepage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/sobrenos" element={<Equipe />} />

          {/* Protected routes grouped under ProtectedRoute */}
          <Route element={<ProtectedRoute />}>
            <Route path="/areausuario" element={<Perfil />} />
            <Route path="/areainicial" element={<AreaInicial />} />
            <Route path="/simulados" element={<Simulado />} />
            <Route path="/simulado/:ano/:area" element={<SimuladoProva />} />
            <Route path="/selecionarquest" element={<Selecionarquest />} />
            <Route path="/questoes/resolver" element={<ResolverQuestoes />} />
            <Route path="/simulados/resolver" element={<ResolverSimulado />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
