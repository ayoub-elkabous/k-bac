/**
 * quiz/[quizId]/page.tsx
 * ----------------------
 * Quiz page — resolves quizId from URL, loads quiz data,
 * and renders the client quiz runner.
 * Only Next.js-allowed exports live here (default, generateStaticParams,
 * generateMetadata). All data lives in src/lib/quizData.ts.
 */

import type { Metadata } from 'next'
import { notFound }      from 'next/navigation'
import QuizClient        from './QuizClient'
import { QUIZZES }       from '@/lib/quizData'

/* ─── Re-export types so QuizClient + components can import them ── */
export type { Quiz, QuizQuestion } from '@/lib/quizData'

/* ─── Types ──────────────────────────────────────────────────── */
interface PageProps {
  params: Promise<{ quizId: string }>
}

/* ─── Static params (SSG) ────────────────────────────────────── */
export async function generateStaticParams() {
  return Object.keys(QUIZZES).map(quizId => ({ quizId }))
}

/* ─── Metadata ───────────────────────────────────────────────── */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { quizId } = await params
  const quiz = QUIZZES[quizId]
  if (!quiz) return { title: 'Quiz introuvable' }
  return {
    title:       `Quiz · ${quiz.title}`,
    description: `Teste tes connaissances sur ${quiz.title} — ${quiz.questions.length} questions.`,
  }
}

/* ─── Page ───────────────────────────────────────────────────── */
export default async function QuizPage({ params }: PageProps) {
  const { quizId } = await params
  const quiz = QUIZZES[quizId]
  if (!quiz) notFound()
  return <QuizClient quiz={quiz} />
}