import "../styles/App.css";
import NavBar from "../components/NavBar";
import Hero from "./homepage/Hero";
import Features from "./homepage/Features";
import Footer from "./homepage/Footer";

// Página pública inicial: reúne a apresentação, os benefícios e o rodapé.
export default function Homepage() {
  return (
    <>
      <NavBar />
      <Hero />
      <Features />
      <Footer />
    </>
  );
}
