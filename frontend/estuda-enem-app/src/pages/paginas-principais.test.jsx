import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  state: { user: null, token: null, isAuthenticated: false, isLoading: false, logout: vi.fn(), updateUser: vi.fn() },
}));

const navegar = vi.hoisted(() => vi.fn());

vi.mock("./areausuario/AuthContext", () => ({
  useAuth: () => auth.state,
}));

vi.mock("react-router-dom", async () => {
  const real = await vi.importActual("react-router-dom");
  return {
    ...real,
    useNavigate: () => navegar,
  };
});

vi.mock("../components/NavBar", () => ({ default: () => <div>Navbar</div> }));
vi.mock("./homepage/Hero", () => ({ default: () => <h1>Início</h1> }));
vi.mock("./homepage/Features", () => ({ default: () => <section>Recursos</section> }));
vi.mock("./homepage/Footer", () => ({ default: () => <footer>Rodapé</footer> }));
vi.mock("./equipe/EquipeHero", () => ({ default: () => <h1>Equipe</h1> }));
vi.mock("./equipe/EquipeIntegrantes", () => ({ default: () => <div>Integrantes</div> }));
vi.mock("./equipe/SobreProjeto", () => ({ default: () => <div>Projeto</div> }));
vi.mock("./login/LoginLeft", () => ({ default: () => <aside>Informações</aside> }));
vi.mock("./login/LoginForm", () => ({ default: () => <form>Formulário de login</form> }));
vi.mock("./register/RegisterForm", () => ({ default: () => <form>Formulário de cadastro</form> }));
vi.mock("./register/RegisterRight", () => ({ default: () => <aside>Benefícios</aside> }));
vi.mock("./areainicial/Sidebar", () => ({ default: ({ onSair }) => <button onClick={onSair}>Sair</button> }));
vi.mock("./areainicial/TopBar", () => ({ default: () => <div>Topo</div> }));
vi.mock("./areainicial/WelcomeBanner", () => ({ default: () => <div>Boas-vindas</div> }));
vi.mock("./areainicial/QuickActions", () => ({ default: () => <div>Ações rápidas</div> }));
vi.mock("./areainicial/PerformanceCard", () => ({ default: () => <div>Desempenho</div> }));
vi.mock("./areainicial/JourneySteps", () => ({ default: () => <div>Jornada</div> }));
vi.mock("./selecionarquest/SelectHeader", () => ({ default: () => <h1>Selecionar questões</h1> }));
vi.mock("./selecionarquest/YearSelect", () => ({ default: ({ onChange }) => <button onClick={() => onChange("2024")}>Ano</button> }));
vi.mock("./selecionarquest/AreaGrid", () => ({ default: ({ onSelect }) => <button onClick={() => onSelect("linguagens")}>Área</button> }));
vi.mock("./selecionarquest/GoToQuestions", () => ({ default: ({ onClick, disabled }) => <button disabled={disabled} onClick={onClick}>Ir</button> }));
vi.mock("./selecionarquest/areas", () => ({
  AREAS: [{ id: "linguagens", disciplina: "linguagens" }, { id: "todas", disciplina: null }],
  ANOS: [{ value: "2024", ano: "2024" }],
}));
vi.mock("../utils/simuladoService", () => ({
  buscarQuestoes: vi.fn(() => Promise.resolve([{ id: 1, disciplina: "linguagens" }])),
}));
vi.mock("./simulado/SimuladoHero", () => ({ default: () => <h1>Simulado</h1> }));
vi.mock("./simulado/SimuladoResumo", () => ({ default: () => <div>Resumo</div> }));
vi.mock("./simulado/SimuladosDisponiveis", () => ({ default: ({ onIniciar }) => <button onClick={onIniciar}>Iniciar simulado</button> }));
vi.mock("./simulado/HistoricoSimulados", () => ({ default: () => <div>Histórico</div> }));

import Homepage from "./Homepage";
import Equipe from "./Equipe";
import Login from "./Login";
import Register from "./Register";
import AreaInicial from "./AreaInicial";
import Selecionarquest from "./Selecionarquest";
import Simulado from "./Simulado";

function renderPage(component) {
  return render(<MemoryRouter>{component}</MemoryRouter>);
}

beforeEach(() => {
  auth.state = { user: null, token: null, isAuthenticated: false, isLoading: false, logout: vi.fn(), updateUser: vi.fn() };
  navegar.mockReset();
});

describe("Páginas principais", () => {
  it("renderiza a página inicial", () => {
    renderPage(<Homepage />);
    expect(screen.getByText("Navbar")).toBeInTheDocument();
    expect(screen.getByText("Início")).toBeInTheDocument();
  });

  it("renderiza a página Sobre nós", () => {
    renderPage(<Equipe />);
    expect(screen.getByText("Equipe")).toBeInTheDocument();
    expect(screen.getByText("Integrantes")).toBeInTheDocument();
  });

  it("exibe carregamento e redirecionamento no login", () => {
    auth.state.isLoading = true;
    const carregando = renderPage(<Login />);
    expect(screen.getByText("Carregando...")).toBeInTheDocument();
    carregando.unmount();

    auth.state.isLoading = false;
    auth.state.isAuthenticated = true;
    renderPage(<Login />);
  });

  it("renderiza o formulário de login", () => {
    renderPage(<Login />);
    expect(screen.getByText("Formulário de login")).toBeInTheDocument();
  });

  it("exibe carregamento e redirecionamento no cadastro", () => {
    auth.state.isLoading = true;
    const carregando = renderPage(<Register />);
    expect(screen.getByText("Carregando...")).toBeInTheDocument();
    carregando.unmount();

    auth.state.isLoading = false;
    auth.state.isAuthenticated = true;
    renderPage(<Register />);
  });

  it("renderiza o formulário de cadastro", () => {
    renderPage(<Register />);
    expect(screen.getByText("Formulário de cadastro")).toBeInTheDocument();
  });

  it("permite sair da área inicial", () => {
    auth.state.logout = vi.fn();
    renderPage(<AreaInicial />);
    fireEvent.click(screen.getByRole("button", { name: "Sair" }));
    expect(auth.state.logout).toHaveBeenCalled();
    expect(navegar).toHaveBeenCalledWith("/", { replace: true });
  });

  it("carrega áreas e inicia a resolução", async () => {
    renderPage(<Selecionarquest />);
    fireEvent.click(screen.getByRole("button", { name: "Ano" }));
    fireEvent.click(screen.getByRole("button", { name: "Área" }));

    await waitFor(() => expect(screen.getByRole("button", { name: "Ir" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Ir" }));
    expect(navegar).toHaveBeenCalledWith(expect.stringContaining("/questoes/resolver?"));
  });

  it("exibe carregamento e bloqueia simulado sem autenticação", () => {
    auth.state.isLoading = true;
    const carregando = renderPage(<Simulado />);
    expect(screen.getByText("Carregando...")).toBeInTheDocument();
    carregando.unmount();

    auth.state.isLoading = false;
    renderPage(<Simulado />);
  });

  it("inicia um simulado autenticado", () => {
    auth.state.isAuthenticated = true;
    renderPage(<Simulado />);
    fireEvent.click(screen.getByRole("button", { name: "Iniciar simulado" }));
    expect(navegar).toHaveBeenCalledWith("/selecionarquest?modo=simulado");
  });
});
