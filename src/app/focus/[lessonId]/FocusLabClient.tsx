/**
 * FocusLabClient.tsx
 * ------------------
 * Client shell for the Focus Lab. Composes VideoPlayer, PDFViewer,
 * LessonCompleteBtn, and sidebar navigation into the full lesson UI.
 */

'use client'

import { useEffect, useState } from 'react'
import Link                    from 'next/link'
import VideoPlayer             from '@/components/focus/VideoPlayer'
import PDFViewer               from '@/components/focus/PDFViewer'
import LessonCompleteBtn       from '@/components/focus/LessonCompleteBtn'
import { isLessonCompleted, type Subject, type Lesson } from '@/lib/progress'

/* ─── Types ──────────────────────────────────────────────────── */
interface FocusLabClientProps {
  lesson:      Lesson
  subject:     Subject
  lessonIndex: number
  prevLesson:  Lesson | null
  nextLesson:  Lesson | null
  allSubjects: Subject[]
}

/* ─── Breadcrumb ─────────────────────────────────────────────── */
function Breadcrumb({
  subject,
  lessonTitle,
}: {
  subject: Subject
  lessonTitle: string
}) {
  return (
    <nav aria-label="Fil d'Ariane" style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.4rem',
      fontSize: '0.8125rem',
      color: 'var(--text-muted)',
      flexWrap: 'wrap',
    }}>
      <Link href="/dashboard" style={{
        color: 'var(--text-muted)',
        textDecoration: 'none',
        transition: 'color 0.15s',
      }}
        onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--forest-base)' }}
        onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)' }}
      >
        Tableau de bord
      </Link>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true">
        <polyline points="9 18 15 12 9 6" />
      </svg>
      <span style={{ color: subject.color, fontWeight: 500 }}>{subject.label}</span>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true">
        <polyline points="9 18 15 12 9 6" />
      </svg>
      <span
        className="truncate"
        style={{ maxWidth: 200, color: 'var(--text)' }}
        title={lessonTitle}
      >
        {lessonTitle}
      </span>
    </nav>
  )
}

/* ─── Lesson nav (prev / next) ───────────────────────────────── */
function LessonNav({
  prev,
  next,
  subject,
}: {
  prev: Lesson | null
  next: Lesson | null
  subject: Subject
}) {
  if (!prev && !next) return null

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      gap: '0.75rem',
      marginTop: '0.5rem',
    }}>
      {prev ? (
        <Link
          href={`/focus/${prev.id}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.6rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--text-muted)',
            fontSize: '0.8125rem',
            fontWeight: 500,
            textDecoration: 'none',
            flex: 1,
            transition: 'all 0.15s ease',
            minWidth: 0,
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLAnchorElement
            el.style.borderColor = 'var(--border-mid)'
            el.style.color = 'var(--text)'
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLAnchorElement
            el.style.borderColor = 'var(--border)'
            el.style.color = 'var(--text-muted)'
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true" style={{ flexShrink: 0 }}>
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <span className="truncate">{prev.title}</span>
        </Link>
      ) : <div style={{ flex: 1 }} />}

      {next ? (
        <Link
          href={`/focus/${next.id}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '0.5rem',
            padding: '0.6rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            border: `1px solid ${subject.color}40`,
            background: `${subject.color}08`,
            color: subject.color,
            fontSize: '0.8125rem',
            fontWeight: 500,
            textDecoration: 'none',
            flex: 1,
            transition: 'all 0.15s ease',
            minWidth: 0,
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLAnchorElement
            el.style.background = `${subject.color}15`
            el.style.borderColor = `${subject.color}80`
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLAnchorElement
            el.style.background = `${subject.color}08`
            el.style.borderColor = `${subject.color}40`
          }}
        >
          <span className="truncate">{next.title}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true" style={{ flexShrink: 0 }}>
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
      ) : <div style={{ flex: 1 }} />}
    </div>
  )
}

/* ─── Sidebar: lesson list for the subject ───────────────────── */
function LessonSidebar({
  subject,
  currentLessonId,
}: {
  subject: Subject
  currentLessonId: string
}) {
  const [completed, setCompleted] = useState<string[]>([])

  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem('kbac_completed_lessons')
        setCompleted(raw ? JSON.parse(raw) : [])
      } catch { setCompleted([]) }
    }
    load()
    window.addEventListener('kbac:lesson-complete', load as EventListener)
    return () => window.removeEventListener('kbac:lesson-complete', load as EventListener)
  }, [])

  return (
    <aside
      aria-label={`Leçons de ${subject.label}`}
      style={{
        width: '100%',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
      }}
    >
      {/* Sidebar header */}
      <div style={{
        padding: '0.875rem 1rem',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
      }}>
        <span style={{ fontSize: '1.1rem' }}>{subject.icon}</span>
        <div>
          <p style={{
            margin: 0,
            fontSize: '0.875rem',
            fontWeight: 600,
            color: 'var(--text)',
          }}>
            {subject.label}
          </p>
          <p style={{
            margin: 0,
            fontSize: '0.7rem',
            color: 'var(--text-muted)',
          }}>
            {completed.filter(id => subject.lessons.some(l => l.id === id)).length}
            {' '}/ {subject.lessons.length} terminées
          </p>
        </div>
      </div>

      {/* Lesson list */}
      <ul role="list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {subject.lessons.map((lesson, idx) => {
          const isCurrent = lesson.id === currentLessonId
          const isDone    = completed.includes(lesson.id)

          return (
            <li key={lesson.id}>
              <Link
                href={`/focus/${lesson.id}`}
                aria-current={isCurrent ? 'page' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderBottom: '1px solid var(--border)',
                  background: isCurrent ? `${subject.color}10` : 'transparent',
                  textDecoration: 'none',
                  transition: 'background 0.15s ease',
                  borderLeft: isCurrent ? `3px solid ${subject.color}` : '3px solid transparent',
                }}
                onMouseEnter={e => {
                  if (!isCurrent)
                    (e.currentTarget as HTMLAnchorElement).style.background = 'var(--bg)'
                }}
                onMouseLeave={e => {
                  if (!isCurrent)
                    (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'
                }}
              >
                {/* Lesson number / checkmark */}
                <span style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: isDone
                    ? 'var(--forest-base)'
                    : isCurrent
                      ? `${subject.color}20`
                      : 'var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  color: isDone ? '#fff' : isCurrent ? subject.color : 'var(--text-faint)',
                }}>
                  {isDone ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="3"
                      strokeLinecap="round" strokeLinejoin="round"
                      aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </span>

                {/* Title */}
                <span style={{
                  fontSize: '0.8125rem',
                  fontWeight: isCurrent ? 600 : 400,
                  color: isCurrent ? subject.color : isDone ? 'var(--text-muted)' : 'var(--text)',
                  lineHeight: 1.4,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {lesson.title}
                </span>

                {/* XP chip */}
                {lesson.xpReward && !isDone && (
                  <span style={{
                    marginLeft: 'auto',
                    flexShrink: 0,
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    color: 'var(--forest-mid)',
                    background: 'var(--forest-pale)',
                    padding: '0.1rem 0.4rem',
                    borderRadius: 99,
                  }}>
                    +{lesson.xpReward}
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

/* ─── Main component ─────────────────────────────────────────── */
export default function FocusLabClient({
  lesson,
  subject,
  lessonIndex,
  prevLesson,
  nextLesson,
  allSubjects: _allSubjects,
}: FocusLabClientProps) {
  const [alreadyDone, setAlreadyDone] = useState(false)

  useEffect(() => {
    setAlreadyDone(isLessonCompleted(lesson.id))
    const handler = () => setAlreadyDone(isLessonCompleted(lesson.id))
    window.addEventListener('kbac:lesson-complete', handler)
    return () => window.removeEventListener('kbac:lesson-complete', handler)
  }, [lesson.id])

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      maxWidth: 1100,
    }}>

      {/* ── Breadcrumb ── */}
      <Breadcrumb subject={subject} lessonTitle={lesson.title} />

      {/* ── Main layout: content + sidebar ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '1.5rem',
        alignItems: 'start',
      }}
        className="focus-grid"
      >
        {/* Left / main column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Lesson header */}
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '0.4rem',
            }}>
              <span style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: subject.color,
                background: `${subject.color}15`,
                padding: '0.2rem 0.55rem',
                borderRadius: 99,
              }}>
                {subject.label}
              </span>
              <span style={{
                fontSize: '0.7rem',
                color: 'var(--text-faint)',
                fontWeight: 500,
              }}>
                Leçon {lessonIndex + 1}
              </span>
              {alreadyDone && (
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: 'var(--forest-base)',
                  background: 'var(--forest-pale)',
                  padding: '0.2rem 0.55rem',
                  borderRadius: 99,
                }}>
                  ✓ Terminée
                </span>
              )}
            </div>
            <h1 style={{
              fontSize: 'clamp(1.25rem, 3vw, 1.75rem)',
              fontWeight: 700,
              color: 'var(--forest-deep)',
              margin: 0,
              letterSpacing: '-0.02em',
              lineHeight: 1.25,
            }}>
              {lesson.title}
            </h1>
          </div>

          {/* ── Video player ── */}
          <VideoPlayer
            videoId={lesson.videoId}
            title={lesson.title}
          />

          {/* ── PDF viewer ── */}
          {lesson.pdfUrl && (
            <PDFViewer
              pdfUrl={lesson.pdfUrl}
              title={`Fiche — ${lesson.title}`}
            />
          )}

          {/* ── Lesson complete button ── */}
          <LessonCompleteBtn
            lessonId={lesson.id}
            xpReward={lesson.xpReward ?? 50}
            quizId={lesson.quizId}
            nextLesson={nextLesson}
          />

          {/* ── Prev / next navigation ── */}
          <LessonNav prev={prevLesson} next={nextLesson} subject={subject} />
        </div>

        {/* Right / sidebar column (rendered below on mobile, right on desktop via CSS) */}
        <div className="focus-sidebar">
          <LessonSidebar
            subject={subject}
            currentLessonId={lesson.id}
          />
        </div>
      </div>

      {/* ── Responsive grid styles ── */}
      <style>{`
        @media (min-width: 900px) {
          .focus-grid {
            grid-template-columns: 1fr 280px !important;
          }
        }
        @media (max-width: 899px) {
          .focus-sidebar {
            order: -1;
          }
        }
      `}</style>
    </div>
  )
}