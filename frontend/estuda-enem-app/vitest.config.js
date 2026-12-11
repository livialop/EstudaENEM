import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./vitest.setup.js",
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      include: [
        "src/pages/Homepage.jsx",
        "src/pages/Login.jsx",
        "src/pages/Register.jsx",
        "src/pages/AreaInicial.jsx",
        "src/pages/Equipe.jsx",
        "src/pages/Selecionarquest.jsx",
        "src/pages/Simulado.jsx",
      ],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
