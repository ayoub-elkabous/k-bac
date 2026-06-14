/**
 * progress.ts
 * -----------
 * Lesson completion tracking for K-Bac.ma.
 */

import {
  STORAGE_KEYS,
  storageGet,
  storageGetJSON,
  storageSetJSON,
  dispatchStorageEvent,
} from './storage'
import { awardXP, awardDailyStreakXP, XP_REWARDS } from './xp'
import type { XPAwardResult } from './xp'

/* ─── Types ──────────────────────────────────────────────────── */

export interface Lesson {
  id:        string
  title:     string
  videoId:   string
  pdfUrl:    string
  xpReward?: number
  quizId?:   string
}

export interface Subject {
  id:          string
  label:       string
  icon:        string
  color:       string
  description: string
  lessons:     Lesson[]
}

export interface SubjectProgress {
  subjectId:     string
  completed:     number
  total:         number
  percentagePct: number
  allDone:       boolean
}

export interface LessonCompleteResult {
  lessonId:         string
  alreadyCompleted: boolean
  xpResult:         XPAwardResult | null
  streakResult:     XPAwardResult | null
  completedLessons: string[]
}

export interface ProgressSnapshot {
  totalCompleted: number
  totalXP:        number
  level:          number
  lastActive:     string | null
}

/* ─── Read helpers ───────────────────────────────────────────── */

export function getCompletedLessons(): string[] {
  return storageGetJSON<string[]>(STORAGE_KEYS.COMPLETED, [])
}

export function isLessonCompleted(lessonId: string): boolean {
  return getCompletedLessons().includes(lessonId)
}

export function getTotalCompletedCount(): number {
  return getCompletedLessons().length
}

/* ─── Per-subject progress ───────────────────────────────────── */

export function getSubjectProgress(subject: Subject): SubjectProgress {
  const completed = getCompletedLessons()
  const total     = subject.lessons.length
  const done      = subject.lessons.filter(l => completed.includes(l.id)).length
  const pct       = total === 0 ? 0 : Math.round((done / total) * 100)

  return {
    subjectId:     subject.id,
    completed:     done,
    total,
    percentagePct: pct,
    allDone:       done === total && total > 0,
  }
}

export function getAllSubjectProgress(subjects: Subject[]): SubjectProgress[] {
  return subjects.map(getSubjectProgress)
}

export function getOverallProgressPct(subjects: Subject[]): number {
  const total = subjects.reduce((sum, s) => sum + s.lessons.length, 0)
  if (total === 0) return 0
  const done = subjects.reduce(
    (sum, s) => sum + s.lessons.filter(l => isLessonCompleted(l.id)).length,
    0,
  )
  return Math.round((done / total) * 100)
}

/* ─── Write: mark lesson complete ────────────────────────────── */

export function markLessonComplete(
  lessonId: string,
  xpReward: number = XP_REWARDS.LESSON_COMPLETE,
): LessonCompleteResult {
  const current          = getCompletedLessons()
  const alreadyCompleted = current.includes(lessonId)

  let xpResult: XPAwardResult | null     = null
  let streakResult: XPAwardResult | null = null
  let completedLessons                   = current

  if (!alreadyCompleted) {
    completedLessons = [...current, lessonId]
    storageSetJSON(STORAGE_KEYS.COMPLETED, completedLessons)
    xpResult     = awardXP(xpReward)
    streakResult = awardDailyStreakXP()
    dispatchStorageEvent('kbac:lesson-complete', {
      lessonId,
      xpAwarded: xpReward,
      completedLessons,
    })
  }

  return { lessonId, alreadyCompleted, xpResult, streakResult, completedLessons }
}

/* ─── Write: reset helpers ───────────────────────────────────── */

export function unmarkLessonComplete(lessonId: string): void {
  const updated = getCompletedLessons().filter(id => id !== lessonId)
  storageSetJSON(STORAGE_KEYS.COMPLETED, updated)
  dispatchStorageEvent('kbac:lesson-uncomplete', { lessonId })
}

export function resetAllProgress(): void {
  storageSetJSON(STORAGE_KEYS.COMPLETED, [])
  dispatchStorageEvent('kbac:progress-reset', {})
}

/* ─── Derived stats ──────────────────────────────────────────── */

export function getNextLesson(subject: Subject): Lesson | null {
  const completed = getCompletedLessons()
  return subject.lessons.find(l => !completed.includes(l.id)) ?? null
}

export function getProgressSnapshot(): ProgressSnapshot {
  const rawXP      = storageGet(STORAGE_KEYS.XP)
  const rawLevel   = storageGet(STORAGE_KEYS.LEVEL)
  const lastActive = storageGet(STORAGE_KEYS.LAST_ACTIVE)

  return {
    totalCompleted: getCompletedLessons().length,
    totalXP:        rawXP    ? parseInt(rawXP, 10)    : 0,
    level:          rawLevel ? parseInt(rawLevel, 10) : 1,
    lastActive,
  }
}