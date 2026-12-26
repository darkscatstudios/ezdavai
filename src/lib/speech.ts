/** Pronunciación con audio ruso incluido y, como respaldo, con la voz del navegador. */

import audioManifest from "../data/audio-manifest.json";

export function stripStress(text: string): string {
  return text.normalize("NFD").replace(/\u0301/g, "").normalize("NFC");
}

export function normalizeSpeechText(text: string): string {
  return stripStress(text).replace(/\s*\/\s*/g, ", ").replace(/\s+/g, " ").trim();
}

export function getBundledAudioUrl(text: string): string | null {
  const file = (audioManifest as Record<string, string>)[normalizeSpeechText(text)];
  return file ? new URL(file, document.baseURI).href : null;
}

export function hasBundledAudio(text: string): boolean {
  return normalizeSpeechText(text) in audioManifest;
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

let activeAudio: HTMLAudioElement | null = null;

/**
 * Reproduce el MP3 incluido para el texto. Si no existe, usa una voz rusa del
 * navegador. Nunca lee cirílico con una voz de otro idioma.
 */
export async function speakRussian(text: string, rate = 0.86): Promise<SpeakResult> {
  if (typeof text !== "string" || !text.trim()) return { spoken: false, usedRussianVoice: false };
  stopSpeaking();

  const bundledUrl = getBundledAudioUrl(text);
  if (bundledUrl) {
    const audio = new Audio(bundledUrl);
    activeAudio = audio;
    audio.playbackRate = rate;
    audio.addEventListener("ended", () => {
      if (activeAudio === audio) activeAudio = null;
    }, { once: true });
    try {
      await audio.play();
      return { spoken: true, usedRussianVoice: true };
    } catch {
      if (activeAudio === audio) activeAudio = null;
    }
  }

  if (!hasSpeechSynthesis()) return { spoken: false, usedRussianVoice: false };
  const synth = window.speechSynthesis;
  const voice = getRussianVoice(synth.getVoices());
  if (!voice) return { spoken: false, usedRussianVoice: false };
  try {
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
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (hasSpeechSynthesis()) window.speechSynthesis.cancel();
}
