/**
 * xp.ts
 * -----
 * XP & level system for K-Bac.ma.
 *
 * XP sources:
 *   - Complete a lesson  →  LESSON_XP  (50 XP)
 *   - Pass a quiz        →  base QUIZ_XP (30) + bonus per correct answer (5 each)
 *   - Perfect quiz score →  PERFECT_BONUS (20 XP)
 *   - Daily streak       →  DAILY_STREAK_XP (15 XP, once per calendar day)
 *
 * Levels:
 *   Level thresholds grow by 150 XP per level (simple linear ladder).
 *   Level 1 = 0–149 XP, Level 2 = 150–299 XP, etc.
 */

import {
  STORAGE_KEYS,
  storageGet,
  storageGetJSON,
  storageSet,
  storageSetJSON,
  dispatchStorageEvent,
} from './storage'

/* ─── Constants ──────────────────────────────────────────────── */
export const XP_REWARDS = {
  LESSON_COMPLETE:  50,
  QUIZ_BASE:        30,
  QUIZ_PER_CORRECT: 5,
  PERFECT_BONUS:    20,
  DAILY_STREAK:     15,
} as const

export const LEVEL_STEP = 150   // XP needed per level

/* ─── Types ──────────────────────────────────────────────────── */
export interface XPState {
  total: number
  level: number
  xpIntoLevel: number    // XP accumulated since last level-up
  xpForNextLevel: number // XP required to reach the next level
  progressPct: number    // 0–100, progress bar percentage within current level
}

export interface XPAwardResult {
  awarded: number
  newTotal: number
  prevLevel: number
  newLevel: number
  leveledUp: boolean
  state: XPState
}

/* ─── Level math ─────────────────────────────────────────────── */

/**
 * Calculate the level for a given total XP.
 * Level 1 starts at 0 XP.
 */
export function xpToLevel(totalXP: number): number {
  return Math.floor(totalXP / LEVEL_STEP) + 1
}

/**
 * Calculate the XP threshold (floor) for a given level.
 */
export function levelToXPFloor(level: number): number {
  return (level - 1) * LEVEL_STEP
}

/**
 * Build a complete XPState snapshot from a raw total XP value.
 */
export function buildXPState(totalXP: number): XPState {
  const level         = xpToLevel(totalXP)
  const floor         = levelToXPFloor(level)
  const xpIntoLevel   = totalXP - floor
  const xpForNextLevel = LEVEL_STEP
  const progressPct   = Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100))

  return {
    total: totalXP,
    level,
    xpIntoLevel,
    xpForNextLevel,
    progressPct,
  }
}

/* ─── Read current XP ────────────────────────────────────────── */
export function getCurrentXP(): number {
  const raw = storageGet(STORAGE_KEYS.XP)
  if (raw === null) return 0
  const parsed = parseInt(raw, 10)
  return isNaN(parsed) ? 0 : parsed
}

export function getCurrentXPState(): XPState {
  return buildXPState(getCurrentXP())
}

/* ─── Award XP ───────────────────────────────────────────────── */

/**
 * Add `amount` XP to the running total.
 * Persists to localStorage, dispatches 'kbac:xp-update' event,
 * and dispatches 'kbac:level-up' if the level changed.
 *
 * Returns a detailed result object for UI feedback (toasts, animations).
 */
export function awardXP(amount: number): XPAwardResult {
  if (amount <= 0) {
    const state = getCurrentXPState()
    return {
      awarded: 0,
      newTotal: state.total,
      prevLevel: state.level,
      newLevel: state.level,
      leveledUp: false,
      state,
    }
  }

  const prevTotal = getCurrentXP()
  const prevLevel = xpToLevel(prevTotal)
  const newTotal  = prevTotal + amount
  const newLevel  = xpToLevel(newTotal)
  const leveledUp = newLevel > prevLevel

  // Persist
  storageSet(STORAGE_KEYS.XP, String(newTotal))
  storageSet(STORAGE_KEYS.LEVEL, String(newLevel))

  const state = buildXPState(newTotal)

  // Notify subscribers
  dispatchStorageEvent('kbac:xp-update', { xp: newTotal, state })
  if (leveledUp) {
    dispatchStorageEvent('kbac:level-up', { prevLevel, newLevel, xp: newTotal })
  }

  return {
    awarded: amount,
    newTotal,
    prevLevel,
    newLevel,
    leveledUp,
    state,
  }
}

/* ─── XP for quiz results ────────────────────────────────────── */

/**
 * Calculate XP earned from a quiz attempt.
 * @param correctAnswers  Number of questions answered correctly
 * @param totalQuestions  Total number of questions in the quiz
 */
export function calculateQuizXP(
  correctAnswers: number,
  totalQuestions: number,
): number {
  if (totalQuestions === 0) return 0

  const base        = XP_REWARDS.QUIZ_BASE
  const perCorrect  = correctAnswers * XP_REWARDS.QUIZ_PER_CORRECT
  const isPerfect   = correctAnswers === totalQuestions
  const bonus       = isPerfect ? XP_REWARDS.PERFECT_BONUS : 0

  return base + perCorrect + bonus
}

/**
 * Award XP for a completed quiz.
 * Saves the best score per quizId — re-attempting a quiz will only
 * award the *difference* in XP if the new score is better.
 */
export function awardQuizXP(
  quizId: string,
  correctAnswers: number,
  totalQuestions: number,
): XPAwardResult {
  const scores = storageGetJSON<Record<string, number>>(
    STORAGE_KEYS.QUIZ_SCORES,
    {},
  )

  const newXP  = calculateQuizXP(correctAnswers, totalQuestions)
  const prevXP = scores[quizId] ?? 0
  const delta  = Math.max(0, newXP - prevXP)

  // Update best score
  if (newXP > prevXP) {
    scores[quizId] = newXP
    storageSetJSON(STORAGE_KEYS.QUIZ_SCORES, scores)
  }

  return awardXP(delta)
}

/* ─── Daily streak XP ────────────────────────────────────────── */

/**
 * Award daily streak XP — at most once per calendar day.
 * Call this on any meaningful user action (lesson start, quiz start).
 */
export function awardDailyStreakXP(): XPAwardResult | null {
  if (typeof window === 'undefined') return null

  const todayKey = new Date().toISOString().slice(0, 10)  // "YYYY-MM-DD"
  const lastActive = storageGet(STORAGE_KEYS.LAST_ACTIVE)

  if (lastActive === todayKey) return null  // Already awarded today

  storageSet(STORAGE_KEYS.LAST_ACTIVE, todayKey)
  return awardXP(XP_REWARDS.DAILY_STREAK)
}

/* ─── Label helpers ──────────────────────────────────────────── */
export function levelLabel(level: number): string {
  const labels: Record<number, string> = {
    1:  'Recrue',
    2:  'Étudiant',
    3:  'Chercheur',
    4:  'Analyste',
    5:  'Expert',
    6:  'Maître',
    7:  'Génie',
    8:  'Légende',
    9:  'Savant',
    10: 'Professeur',
  }
  return labels[level] ?? `Niveau ${level}`
}