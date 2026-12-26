/** Pronunciación con la voz rusa del navegador (Web Speech API). */

export function stripStress(text: string): string {
  return text.normalize("NFD").replace(/\u0301/g, "").normalize("NFC");
}

export function getRussianVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const russian = voices.filter((voice) => voice.lang.toLowerCase().startsWith("ru"));
  if (russian.length === 0) return null;
  const preferred = ["irina", "svetlana", "daria", "yuri", "pavel", "milena", "google", "russian"];
  for (const name of preferred) {
    const found = russian.find((voice) => voice.name.toLowerCase().includes(name));
    if (found) return found;
  }
  return russian.find((voice) => voice.default) ?? russian[0];
}

export function hasSpeechSynthesis(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function getRussianVoices(): SpeechSynthesisVoice[] {
  if (!hasSpeechSynthesis()) return [];
  return window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith("ru"));
}

export function hasRussianVoice(): boolean {
  return getRussianVoice(getRussianVoices()) !== null;
}

export interface SpeakResult {
  spoken: boolean;
  usedRussianVoice: boolean;
}

/**
 * Habla solo si el navegador ofrece una voz rusa. Si no, devuelve spoken:false
 * para que la interfaz muestre una alternativa en lugar de leer cirílico con
 * una voz española.
 */
export function speakRussian(text: string, rate = 0.86): SpeakResult {
  if (!hasSpeechSynthesis()) return { spoken: false, usedRussianVoice: false };
  if (typeof text !== "string" || !text.trim()) return { spoken: false, usedRussianVoice: false };
  const synth = window.speechSynthesis;
  const voice = getRussianVoice(synth.getVoices());
  if (!voice) return { spoken: false, usedRussianVoice: false };
  try {
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(stripStress(text));
    utterance.lang = voice.lang || "ru-RU";
    utterance.voice = voice;
    utterance.rate = rate;
    utterance.pitch = 1;
    synth.speak(utterance);
    return { spoken: true, usedRussianVoice: true };
  } catch {
    return { spoken: false, usedRussianVoice: false };
  }
}

export function stopSpeaking() {
  if (hasSpeechSynthesis()) window.speechSynthesis.cancel();
}
