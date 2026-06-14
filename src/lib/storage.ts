/**
 * storage.ts
 * ----------
 * Type-safe localStorage wrapper for K-Bac.ma.
 * All reads are SSR-safe (returns null when window is undefined).
 * All writes dispatch a custom DOM event so any component can react.
 */

/* ─── Key registry ───────────────────────────────────────────── */
export const STORAGE_KEYS = {
  XP:               'kbac_xp',
  LEVEL:            'kbac_level',
  COMPLETED:        'kbac_completed_lessons',   // JSON string[]
  QUIZ_SCORES:      'kbac_quiz_scores',          // JSON Record<quizId, score>
  POMODORO_PRESET:  'kbac_pomodoro_preset',      // JSON PomodoroPreset
  POMODORO_STATS:   'kbac_pomodoro_stats',       // JSON PomodoroStats
  LAST_ACTIVE:      'kbac_last_active',          // ISO date string
} as const

export type StorageKey = typeof STORAGE_KEYS[keyof typeof STORAGE_KEYS]

/* ─── SSR guard ──────────────────────────────────────────────── */
function isBrowser(): boolean {
  return typeof window !== 'undefined'
}

/* ─── Core get / set / remove ────────────────────────────────── */

/**
 * Read a raw string from localStorage.
 * Returns null if the key is absent or we are on the server.
 */
export function storageGet(key: StorageKey): string | null {
  if (!isBrowser()) return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    // Security error in private-browsing environments
    return null
  }
}

/**
 * Write a raw string to localStorage.
 * Silently fails when storage is full or unavailable.
 */
export function storageSet(key: StorageKey, value: string): void {
  if (!isBrowser()) return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    console.warn(`[K-Bac] localStorage write failed for key: ${key}`)
  }
}

/**
 * Remove a key from localStorage.
 */
export function storageRemove(key: StorageKey): void {
  if (!isBrowser()) return
  try {
    window.localStorage.removeItem(key)
  } catch {
    // noop
  }
}

/* ─── Typed JSON helpers ─────────────────────────────────────── */

/**
 * Read and JSON-parse a value.
 * Returns `fallback` when the key is absent, unparseable, or SSR.
 */
export function storageGetJSON<T>(key: StorageKey, fallback: T): T {
  const raw = storageGet(key)
  if (raw === null) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

/**
 * JSON-stringify and write a value.
 */
export function storageSetJSON<T>(key: StorageKey, value: T): void {
  storageSet(key, JSON.stringify(value))
}

/* ─── Event bus ──────────────────────────────────────────────── */

/**
 * Dispatch a typed custom event on window.
 * Components subscribe with window.addEventListener(eventName, handler).
 */
export function dispatchStorageEvent<T>(
  eventName: string,
  detail: T,
): void {
  if (!isBrowser()) return
  window.dispatchEvent(new CustomEvent(eventName, { detail }))
}

/* ─── Nuke everything (dev / reset) ─────────────────────────── */
export function storageNukeAll(): void {
  if (!isBrowser()) return
  Object.values(STORAGE_KEYS).forEach(key => {
    try { window.localStorage.removeItem(key) } catch { /* noop */ }
  })
}