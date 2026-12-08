import { GraduationCap } from "lucide-react";

export default function SelectHeader({
  title = "Selecionar Área de Conhecimento",
  description = "Escolha a área para visualizar e praticar questões.",
}) {
  return (
    <header className="sel-header">
      <div className="sel-header__icon">
        <GraduationCap size={40} />
      </div>
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </header>
  );
}