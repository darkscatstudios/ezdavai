import { Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { speakRussian } from "../lib/speech";

interface SpeakButtonProps {
  text: string;
  label?: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function SpeakButton({ text, label = "Escuchar", size = "md", showLabel = false, className = "" }: SpeakButtonProps) {
  const [state, setState] = useState<"idle" | "playing" | "no-voice">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    const result = await speakRussian(text);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (result.spoken) {
      setState("playing");
      timerRef.current = window.setTimeout(() => setState("idle"), 1500);
    } else {
      setState("no-voice");
      timerRef.current = window.setTimeout(() => setState("idle"), 3000);
    }
  }

  return (
    <span className={`speak-wrap ${className}`}>
      <button
        type="button"
        className={`speak-btn speak-${size}${state === "playing" ? " is-playing" : ""}${state === "no-voice" ? " is-muted" : ""}`}
        onClick={handleClick}
        aria-label={`${label}: ${text}`}
        title={state === "no-voice" ? "No hay audio en ruso disponible para este texto" : `${label}: ${text}`}
      >
        <Volume2 size={size === "lg" ? 32 : size === "sm" ? 15 : 21} strokeWidth={2.3} aria-hidden="true" />
        {showLabel && <span>{state === "no-voice" ? "Sin audio" : label}</span>}
      </button>
      {state === "no-voice" && (
        <span className="speak-hint" role="status">
          No se pudo reproducir el audio en ruso
        </span>
      )}
    </span>
  );
}
