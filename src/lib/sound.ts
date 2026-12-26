/** Efectos sonoros breves con Web Audio, sin archivos externos. */

let audioContext: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
}

type Tone = { frequency: number; start: number; duration: number; volume: number; type?: OscillatorType };

function playTones(tones: Tone[], fallbackFrequency?: number) {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + 0.02;
    for (const tone of tones) {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = tone.type ?? "sine";
      oscillator.frequency.value = tone.frequency;
      gain.gain.setValueAtTime(0.0001, start + tone.start);
      gain.gain.exponentialRampToValueAtTime(tone.volume, start + tone.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.start + tone.duration);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(start + tone.start);
      oscillator.stop(start + tone.start + tone.duration + 0.02);
    }
    if (fallbackFrequency) {
      // No-op: se reserva para futuros sonidos. El bloque anterior ya ha sonado.
    }
  } catch {
    // Sin audio disponible: la interfaz no se rompe.
  }
}

export type SoundKind = "correct" | "wrong" | "complete" | "click" | "pop";

export function playSound(kind: SoundKind, enabled = true) {
  if (!enabled) return;
  switch (kind) {
    case "correct":
      playTones([
        { frequency: 660, start: 0, duration: 0.12, volume: 0.055 },
        { frequency: 880, start: 0.1, duration: 0.16, volume: 0.055 },
      ]);
      break;
    case "wrong":
      playTones([
        { frequency: 240, start: 0, duration: 0.15, volume: 0.045, type: "triangle" },
        { frequency: 196, start: 0.12, duration: 0.2, volume: 0.04, type: "triangle" },
      ]);
      break;
    case "complete":
      playTones([
        { frequency: 523.25, start: 0, duration: 0.16, volume: 0.055 },
        { frequency: 659.25, start: 0.12, duration: 0.16, volume: 0.055 },
        { frequency: 783.99, start: 0.24, duration: 0.2, volume: 0.06 },
        { frequency: 1046.5, start: 0.39, duration: 0.4, volume: 0.055 },
      ]);
      break;
    case "pop":
      playTones([{ frequency: 520, start: 0, duration: 0.07, volume: 0.035 }]);
      break;
    case "click":
      playTones([{ frequency: 320, start: 0, duration: 0.045, volume: 0.02 }]);
      break;
  }
}
