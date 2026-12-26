import { useEffect, useState } from "react";
import { getRussianVoices, hasBundledAudio } from "./speech";

/** El audio incluido está disponible al instante; las voces del sistema cargan de forma asíncrona. */
export function useRussianVoiceAvailable(text?: string): boolean {
  const [available, setAvailable] = useState(() => hasBundledAudio(text ?? "") || getRussianVoices().length > 0);

  useEffect(() => {
    const update = () => setAvailable(hasBundledAudio(text ?? "") || getRussianVoices().length > 0);
    update();
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.addEventListener?.("voiceschanged", update);
    const timer = window.setTimeout(update, 500);
    const timer2 = window.setTimeout(update, 1500);
    return () => {
      synth.removeEventListener?.("voiceschanged", update);
      window.clearTimeout(timer);
      window.clearTimeout(timer2);
    };
  }, [text]);

  return available;
}
