/**
 * focus/[lessonId]/page.tsx
 * -------------------------
 * Focus Lab — distraction-free lesson viewer.
 * Resolves the lessonId from URL params, finds the matching lesson
 * and subject across all content, then renders the client viewer.
 */

import type { Metadata } from 'next'
import { notFound }      from 'next/navigation'
import { SUBJECTS }      from '@/app/dashboard/page'
import FocusLabClient    from './FocusLabClient'
import type { Subject, Lesson } from '@/lib/progress'

/* ─── Types ──────────────────────────────────────────────────── */
interface PageProps {
  params: Promise<{ lessonId: string }>
}

/* ─── Helpers ────────────────────────────────────────────────── */
function findLesson(lessonId: string): {
  lesson: Lesson
  subject: Subject
  lessonIndex: number
  prevLesson: Lesson | null
  nextLesson: Lesson | null
} | null {
  for (const subject of SUBJECTS) {
    const idx = subject.lessons.findIndex(l => l.id === lessonId)
    if (idx === -1) continue
    return {
      lesson:      subject.lessons[idx],
      subject,
      lessonIndex: idx,
      prevLesson:  subject.lessons[idx - 1] ?? null,
      nextLesson:  subject.lessons[idx + 1] ?? null,
    }
  }
  return null
}

/* ─── Static params (for SSG) ────────────────────────────────── */
export async function generateStaticParams() {
  return SUBJECTS.flatMap(s =>
    s.lessons.map(l => ({ lessonId: l.id }))
  )
}

/* ─── Metadata ───────────────────────────────────────────────── */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lessonId } = await params
  const found = findLesson(lessonId)
  if (!found) return { title: 'Leçon introuvable' }
  return {
    title:       found.lesson.title,
    description: `Cours de ${found.subject.label} — ${found.lesson.title}. Regarde la vidéo et consulte la fiche de formules.`,
  }
}

/* ─── Page ───────────────────────────────────────────────────── */
export default async function FocusLabPage({ params }: PageProps) {
  const { lessonId } = await params
  const found = findLesson(lessonId)
  if (!found) notFound()

  return (
    <FocusLabClient
      lesson={found.lesson}
      subject={found.subject}
      lessonIndex={found.lessonIndex}
      prevLesson={found.prevLesson}
      nextLesson={found.nextLesson}
      allSubjects={SUBJECTS}
    />
  )
}