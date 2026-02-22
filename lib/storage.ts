import type { UserProfile, CallState, SavedTranscript } from "./types";

const KEYS = {
  profile: "callpal_profile",
  mode: "callpal_mode",
  appMode: "callpal_app_mode",
  currentCall: "callpal_current_call",
  transcripts: "callpal_transcripts",
} as const;

function safeGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function safeSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage may be unavailable
  }
}

function safeRemove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

// ── Profile ──────────────────────────────────────────────────────────────────

export const profileStorage = {
  get: (): UserProfile | null => safeGet<UserProfile>(KEYS.profile),
  set: (profile: UserProfile) => safeSet(KEYS.profile, profile),
  clear: () => safeRemove(KEYS.profile),
};

// ── Practice mode (realistic / guide) ────────────────────────────────────────

export const modeStorage = {
  get: (): "realistic" | "guide" | null => safeGet<"realistic" | "guide">(KEYS.mode),
  set: (mode: "realistic" | "guide") => safeSet(KEYS.mode, mode),
};

// ── App UI mode (calm / power) ────────────────────────────────────────────────

export const appModeStorage = {
  get: (): "calm" | "power" | null => safeGet<"calm" | "power">(KEYS.appMode),
  set: (mode: "calm" | "power") => safeSet(KEYS.appMode, mode),
  clear: () => safeRemove(KEYS.appMode),
};

// ── Current Call ─────────────────────────────────────────────────────────────

export const callStorage = {
  get: (): CallState | null => safeGet<CallState>(KEYS.currentCall),
  set: (call: CallState) => safeSet(KEYS.currentCall, call),
  clear: () => safeRemove(KEYS.currentCall),
};

// ── Transcripts ───────────────────────────────────────────────────────────────

export const transcriptStorage = {
  getAll: (): SavedTranscript[] => safeGet<SavedTranscript[]>(KEYS.transcripts) ?? [],

  add: (transcript: SavedTranscript) => {
    const all = transcriptStorage.getAll();
    // Keep last 20 transcripts
    const updated = [transcript, ...all].slice(0, 20);
    safeSet(KEYS.transcripts, updated);
  },

  getById: (callId: string): SavedTranscript | null => {
    return transcriptStorage.getAll().find((t) => t.callId === callId) ?? null;
  },

  getLast: (): SavedTranscript | null => {
    const all = transcriptStorage.getAll();
    return all[0] ?? null;
  },

  clear: () => safeRemove(KEYS.transcripts),
};
