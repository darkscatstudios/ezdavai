import { useEffect, useState } from "react";
import { getRussianVoices } from "./speech";

/** La lista de voces carga de forma asíncrona en Chrome/Edge. */
export function useRussianVoiceAvailable(): boolean {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const update = () => setAvailable(getRussianVoices().length > 0);
    update();
    const synth = window.speechSynthesis;
    synth.addEventListener?.("voiceschanged", update);
    const timer = window.setTimeout(update, 500);
    const timer2 = window.setTimeout(update, 1500);
    return () => {
      synth.removeEventListener?.("voiceschanged", update);
      window.clearTimeout(timer);
      window.clearTimeout(timer2);
    };
  }, []);

  return available;
}
