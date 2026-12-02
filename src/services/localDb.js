/**
 * Tiny localStorage "database" used in demo mode (no Firebase .env).
 * Supports subscriptions so the UI updates live, like Firestore's onSnapshot.
 */
const PREFIX = "cs:";
const listeners = new Map();

export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

function emit(key, value) {
  listeners.get(key)?.forEach((cb) => cb(value));
}

export function readLocal(key, seed) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw !== null) return JSON.parse(raw);
  } catch {
    /* corrupted or unavailable storage: fall back to the seed */
  }
  const value = typeof seed === "function" ? seed() : seed;
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
  return value;
}

export function writeLocal(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    throw new Error("Browser storage is full. Try smaller images or remove some products.");
  }
  emit(key, value);
}

export function subscribeLocal(key, seed, cb) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(cb);
  cb(readLocal(key, seed));
  return () => listeners.get(key)?.delete(cb);
}

// Keep multiple open tabs in sync.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!e.key?.startsWith(PREFIX) || e.newValue === null) return;
    try {
      emit(e.key.slice(PREFIX.length), JSON.parse(e.newValue));
    } catch {
      /* ignore */
    }
  });
}
