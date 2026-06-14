/**
 * DashboardClient.tsx
 * -------------------
 * Client component that reads localStorage and renders the full
 * dashboard: greeting, XP counter, progress overview, subject grid.
 * Split from page.tsx so the server component can own metadata.
 */

'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import XPCounter from '@/components/dashboard/XPCounter'
import SubjectCard from '@/components/dashboard/SubjectCard'
import PomodoroTimer from '@/components/shared/PomodoroTimer'
import {
  getAllSubjectProgress,
  getNextLesson,
  getOverallProgressPct,
  type Subject,
  type SubjectProgress,
} from '@/lib/progress'
import { getCurrentXPState, levelLabel, type XPState } from '@/lib/xp'

/* ─── Types ──────────────────────────────────────────────────── */
interface DashboardClientProps {
  subjects: Subject[]
}

/* ─── Greeting ───────────────────────────────────────────────── */
function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 5)  return 'Bonne nuit'
  if (hour < 12) return 'Bonjour'
  if (hour < 18) return 'Bon après-midi'
  return 'Bonne soirée'
}

/* ─── Overall progress bar ───────────────────────────────────── */
function OverallProgressBar({ pct }: { pct: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 500 }}>
          Progression globale
        </span>
        <span style={{
          fontSize: '0.8125rem',
          fontWeight: 700,
          color: 'var(--forest-base)',
        }}>
          {pct}%
        </span>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progression globale: ${pct}%`}
        />
      </div>
    </div>
  )
}

/* ─── Continue studying CTA ──────────────────────────────────── */
function ContinueCTA({ subjects }: { subjects: Subject[] }) {
  // Find first subject with an incomplete lesson
  const subjectWithNext = subjects.find(s => getNextLesson(s) !== null)
  if (!subjectWithNext) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '1rem 1.25rem',
        background: 'var(--forest-pale)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid rgba(45,106,79,0.2)',
      }}>
        <span style={{ fontSize: '1.25rem' }}>🎉</span>
        <div>
          <p style={{ fontWeight: 600, color: 'var(--forest-deep)', fontSize: '0.9375rem', margin: 0 }}>
            Tous les cours terminés !
          </p>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: '0.1rem 0 0' }}>
            Revise avec les quiz pour améliorer ton score.
          </p>
        </div>
      </div>
    )
  }

  const nextLesson = getNextLesson(subjectWithNext)!

  return (
    <Link
      href={`/focus/${nextLesson.id}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '1rem 1.25rem',
        background: 'var(--forest-base)',
        borderRadius: 'var(--radius-md)',
        textDecoration: 'none',
        transition: 'background 0.15s ease, transform 0.1s ease',
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLAnchorElement).style.background = 'var(--forest-mid)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLAnchorElement).style.background = 'var(--forest-base)'
      }}
    >
      {/* Play icon */}
      <span style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        background: 'rgba(255,255,255,0.15)',
        borderRadius: '50%',
        flexShrink: 0,
      }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: '0.75rem',
          color: 'rgba(255,255,255,0.7)',
          margin: '0 0 0.15rem',
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}>
          Continuer · {subjectWithNext.label}
        </p>
        <p style={{
          fontSize: '0.9375rem',
          color: '#fff',
          fontWeight: 600,
          margin: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {nextLesson.title}
        </p>
      </div>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="rgba(255,255,255,0.7)" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round"
        style={{ flexShrink: 0 }}
        aria-hidden="true">
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </Link>
  )
}

/* ─── Stats row ──────────────────────────────────────────────── */
function StatsRow({
  progressList,
  totalLessons,
}: {
  progressList: SubjectProgress[]
  totalLessons: number
}) {
  const completedCount = progressList.reduce((sum, p) => sum + p.completed, 0)
  const subjectsDone   = progressList.filter(p => p.allDone).length

  const stats = [
    {
      label: 'Leçons terminées',
      value: `${completedCount} / ${totalLessons}`,
      icon: '📚',
    },
    {
      label: 'Matières complètes',
      value: `${subjectsDone} / ${progressList.length}`,
      icon: '✅',
    },
    {
      label: 'Quiz disponibles',
      value: String(totalLessons),
      icon: '🧩',
    },
  ]

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '0.75rem',
    }}>
      {stats.map(stat => (
        <div
          key={stat.label}
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '0.875rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
          }}
        >
          <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>{stat.icon}</span>
          <span style={{
            fontSize: '1.125rem',
            fontWeight: 700,
            color: 'var(--forest-deep)',
            lineHeight: 1.2,
          }}>
            {stat.value}
          </span>
          <span style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            lineHeight: 1.3,
          }}>
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ─── Section heading ────────────────────────────────────────── */
function SectionHeading({
  title,
  action,
}: {
  title: string
  action?: React.ReactNode
}) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '1rem',
    }}>
      <h2 style={{
        fontSize: '1.0625rem',
        fontWeight: 600,
        color: 'var(--text)',
        margin: 0,
      }}>
        {title}
      </h2>
      {action}
    </div>
  )
}

/* ─── Main component ─────────────────────────────────────────── */
export default function DashboardClient({ subjects }: DashboardClientProps) {
  const [xpState, setXpState]           = useState<XPState | null>(null)
  const [progressList, setProgressList] = useState<SubjectProgress[]>([])
  const [overallPct, setOverallPct]     = useState(0)
  const [mounted, setMounted]           = useState(false)

  /* Load from localStorage on mount */
  const loadData = useCallback(() => {
    const xp       = getCurrentXPState()
    const progress = getAllSubjectProgress(subjects)
    const overall  = getOverallProgressPct(subjects)
    setXpState(xp)
    setProgressList(progress)
    setOverallPct(overall)
  }, [subjects])

  useEffect(() => {
    setMounted(true)
    loadData()

    /* Re-sync whenever a lesson is completed or XP changes */
    const handlers: Array<[string, EventListener]> = [
      ['kbac:lesson-complete', loadData as EventListener],
      ['kbac:xp-update',       loadData as EventListener],
      ['kbac:progress-reset',  loadData as EventListener],
    ]
    handlers.forEach(([evt, fn]) => window.addEventListener(evt, fn))
    return () => handlers.forEach(([evt, fn]) => window.removeEventListener(evt, fn))
  }, [loadData])

  const totalLessons = subjects.reduce((sum, s) => sum + s.lessons.length, 0)

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      maxWidth: 900,
    }}>

      {/* ── Header ── */}
      <header>
        <p style={{
          fontSize: '0.8125rem',
          fontWeight: 500,
          color: 'var(--forest-mid)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          margin: '0 0 0.3rem',
        }}>
          {getGreeting()} 👋
        </p>
        <h1 style={{
          fontSize: 'clamp(1.5rem, 4vw, 2rem)',
          fontWeight: 700,
          color: 'var(--forest-deep)',
          margin: '0 0 0.5rem',
          letterSpacing: '-0.025em',
        }}>
          Ton espace de révision
        </h1>
        {mounted && xpState && (
          <p style={{
            fontSize: '0.9375rem',
            color: 'var(--text-muted)',
            margin: 0,
          }}>
            Niveau {xpState.level} · {levelLabel(xpState.level)} · {xpState.total.toLocaleString('fr-MA')} XP total
          </p>
        )}
      </header>

      {/* ── XP Counter card ── */}
      {mounted && xpState ? (
        <XPCounter xpState={xpState} />
      ) : (
        <div style={{
          height: 110,
          background: 'var(--border)',
          borderRadius: 'var(--radius-lg)',
          opacity: 0.5,
        }} />
      )}

      {/* ── Continue CTA ── */}
      <ContinueCTA subjects={subjects} />

      {/* ── Overall progress ── */}
      {mounted && (
        <div className="card-padded">
          <OverallProgressBar pct={overallPct} />
        </div>
      )}

      {/* ── Stats row ── */}
      {mounted && (
        <StatsRow progressList={progressList} totalLessons={totalLessons} />
      )}

      {/* ── Subject grid ── */}
      <section aria-labelledby="subjects-heading">
        <SectionHeading
          title="Mes matières"
          action={
            <span style={{
              fontSize: '0.8125rem',
              color: 'var(--text-muted)',
            }}>
              {subjects.length} matières
            </span>
          }
        />
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
          gap: '1rem',
        }}>
          {subjects.map((subject, idx) => {
            const progress = progressList[idx] ?? {
              subjectId: subject.id,
              completed: 0,
              total: subject.lessons.length,
              percentagePct: 0,
              allDone: false,
            }
            const nextLesson = getNextLesson(subject)
            return (
              <SubjectCard
                key={subject.id}
                subject={subject}
                progress={progress}
                nextLesson={nextLesson}
              />
            )
          })}
        </div>
      </section>

      {/* ── Pomodoro Timer ── */}
      <section id="pomodoro" aria-labelledby="pomodoro-heading">
        <SectionHeading title="Minuteur Pomodoro" />
        <PomodoroTimer />
      </section>

    </div>
  )
}