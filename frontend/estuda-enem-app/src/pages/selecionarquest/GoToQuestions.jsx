import { BookOpen } from "lucide-react";

export default function GoToQuestions({
  disabled,
  onClick,
  label = "Ir para questões",
}) {
  return (
    <button
      type="button"
      className="btn btn--primary sel-go"
      disabled={disabled}
      onClick={onClick}
    >
      <BookOpen size={14} />
      {label}
    </button>
  );
}