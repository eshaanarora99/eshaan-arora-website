import type { DialectPreference } from '../types/domain';

const DIALECT_LANG_CODES: Record<DialectPreference, string[]> = {
  'es-419': ['es-MX', 'es-US', 'es-CO', 'es-419', 'es-ES', 'es'],
  'es-MX': ['es-MX', 'es-US', 'es-419', 'es'],
  'es-AR': ['es-AR', 'es-UY', 'es-419', 'es'],
  'es-CO': ['es-CO', 'es-419', 'es-MX', 'es'],
  'es-ES': ['es-ES', 'es'],
};

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function pickSpanishVoice(dialect: DialectPreference): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const preferred = DIALECT_LANG_CODES[dialect] ?? ['es-419', 'es'];

  for (const lang of preferred) {
    const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    if (exact) return exact;
  }
  return voices.find((v) => v.lang.toLowerCase().startsWith('es')) ?? null;
}

export function speakSpanish(
  text: string,
  options: {
    dialect?: DialectPreference;
    rate?: number;
    onEnd?: () => void;
    onError?: (err: string) => void;
  } = {},
): boolean {
  if (!isSpeechSynthesisSupported()) {
    options.onError?.('Web Speech synthesis is unavailable in this browser.');
    return false;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const dialect = options.dialect ?? 'es-419';
  const voice = pickSpanishVoice(dialect);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = dialect === 'es-419' ? 'es-MX' : dialect;
  }
  utterance.rate = Math.max(0.6, Math.min(1.5, options.rate ?? 1.0));
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = (e) => options.onError?.(e.error || 'Speech error');

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export interface RecognitionHandle {
  stop: () => void;
}

/**
 * Starts transient Web Speech Recognition. Raw audio is NEVER captured or persisted;
 * only the ephemeral Spanish text transcript is passed to onTranscript.
 */
export function startSpanishDictation(options: {
  dialect?: DialectPreference;
  onTranscript: (text: string, isFinal: boolean) => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}): RecognitionHandle | null {
  if (!isSpeechRecognitionSupported()) {
    options.onError?.('Voice dictation is not supported in this browser; type your response instead.');
    return null;
  }

  const w = window as unknown as Record<string, new () => {
    lang: string;
    interimResults: boolean;
    continuous: boolean;
    onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
    onerror: ((ev: { error: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  }>;

  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  const recognition = new Ctor();
  const dialect = options.dialect ?? 'es-419';
  recognition.lang = dialect === 'es-419' ? 'es-MX' : dialect;
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    let combined = '';
    let finalFlag = false;
    for (let i = 0; i < event.results.length; i += 1) {
      combined += event.results[i][0].transcript;
      if (event.results[i].isFinal) finalFlag = true;
    }
    options.onTranscript(combined.trim(), finalFlag);
  };

  recognition.onerror = (ev) => {
    options.onError?.(ev.error || 'Speech recognition error');
  };

  recognition.onend = () => {
    options.onEnd?.();
  };

  recognition.start();
  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore stop after end
      }
    },
  };
}
