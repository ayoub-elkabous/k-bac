/**
 * SubjectCard.tsx
 * ---------------
 * Displays a single subject with progress bar, lesson count,
 * and a CTA to either continue or start the next lesson.
 */

'use client'

import Link from 'next/link'
import type { Subject, SubjectProgress, Lesson } from '@/lib/progress'

/* ─── Types ──────────────────────────────────────────────────── */
interface SubjectCardProps {
  subject: Subject
  progress: SubjectProgress
  nextLesson: Lesson | null
}

/* ─── Completion checkmark ───────────────────────────────────── */
function CompletionBadge() {
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.3rem',
      padding: '0.2rem 0.55rem',
      background: 'var(--forest-pale)',
      color: 'var(--forest-base)',
      borderRadius: 99,
      fontSize: '0.7rem',
      fontWeight: 700,
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
    }}>
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="3"
        strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true">
        <polyline points="20 6 9 17 4 12" />
      </svg>
      Terminée
    </span>
  )
}

/* ─── Mini progress bar ──────────────────────────────────────── */
function MiniProgressBar({
  pct,
  color,
}: {
  pct: number
  color: string
}) {
  return (
    <div style={{
      height: 4,
      background: 'var(--border)',
      borderRadius: 99,
      overflow: 'hidden',
    }}>
      <div style={{
        height: '100%',
        width: `${pct}%`,
        background: color,
        borderRadius: 99,
        transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)',
        opacity: pct === 0 ? 0.3 : 1,
      }} />
    </div>
  )
}

/* ─── Main component ─────────────────────────────────────────── */
export default function SubjectCard({
  subject,
  progress,
  nextLesson,
}: SubjectCardProps) {
  const href = nextLesson
    ? `/focus/${nextLesson.id}`
    : `/focus/${subject.lessons[0]?.id ?? ''}`

  const ctaLabel = progress.completed === 0
    ? 'Commencer'
    : progress.allDone
      ? 'Réviser'
      : 'Continuer'

  return (
    <article
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease, transform 0.15s ease',
        cursor: 'default',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.boxShadow = 'var(--shadow-md)'
        el.style.borderColor = 'var(--border-mid)'
        el.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.boxShadow = ''
        el.style.borderColor = 'var(--border)'
        el.style.transform = ''
      }}
    >
      {/* ── Card header ── */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '0.75rem',
      }}>
        {/* Icon + title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Subject icon bubble */}
          <div style={{
            width: 44,
            height: 44,
            borderRadius: 'var(--radius-md)',
            background: `${subject.color}18`,
            border: `1px solid ${subject.color}30`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.375rem',
            flexShrink: 0,
          }}>
            {subject.icon}
          </div>
          <div>
            <h3 style={{
              fontSize: '0.9375rem',
              fontWeight: 600,
              color: 'var(--text)',
              margin: '0 0 0.15rem',
              lineHeight: 1.3,
            }}>
              {subject.label}
            </h3>
            <p style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              margin: 0,
              lineHeight: 1.4,
            }}>
              {subject.description}
            </p>
          </div>
        </div>

        {/* Completion badge */}
        {progress.allDone && <CompletionBadge />}
      </div>

      {/* ── Progress section ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
          }}>
            {progress.completed} / {progress.total} leçons
          </span>
          <span style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            color: subject.color,
          }}>
            {progress.percentagePct}%
          </span>
        </div>
        <MiniProgressBar pct={progress.percentagePct} color={subject.color} />
      </div>

      {/* ── Next lesson preview ── */}
      {nextLesson && !progress.allDone && (
        <div style={{
          padding: '0.6rem 0.75rem',
          background: 'var(--bg)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border)',
        }}>
          <p style={{
            fontSize: '0.7rem',
            color: 'var(--text-faint)',
            margin: '0 0 0.15rem',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            fontWeight: 500,
          }}>
            Prochaine leçon
          </p>
          <p style={{
            fontSize: '0.8125rem',
            color: 'var(--text)',
            margin: 0,
            fontWeight: 500,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {nextLesson.title}
          </p>
        </div>
      )}

      {/* ── CTA button ── */}
      {subject.lessons.length > 0 && (
        <Link
          href={href}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            padding: '0.6rem 1rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.8125rem',
            fontWeight: 600,
            textDecoration: 'none',
            border: '1px solid',
            borderColor: progress.allDone ? 'var(--border)' : `${subject.color}50`,
            background: progress.allDone ? 'transparent' : `${subject.color}10`,
            color: progress.allDone ? 'var(--text-muted)' : subject.color,
            transition: 'all 0.15s ease',
            marginTop: 'auto',
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLAnchorElement
            el.style.background = progress.allDone
              ? 'var(--surface-alt)'
              : `${subject.color}20`
            el.style.borderColor = subject.color
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLAnchorElement
            el.style.background = progress.allDone
              ? 'transparent'
              : `${subject.color}10`
            el.style.borderColor = progress.allDone
              ? 'var(--border)'
              : `${subject.color}50`
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"
            aria-hidden="true">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
          {ctaLabel}
        </Link>
      )}
    </article>
  )
}