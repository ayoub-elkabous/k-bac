/**
 * LessonCompleteBtn.tsx
 * ---------------------
 * The primary CTA at the bottom of every lesson.
 * On click:
 *   1. Marks the lesson complete in localStorage
 *   2. Awards XP (with animated feedback)
 *   3. Shows level-up toast if the user leveled up
 *   4. Offers navigation to quiz or next lesson
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import Link                                  from 'next/link'
import { markLessonComplete }                from '@/lib/progress'
import { isLessonCompleted }                 from '@/lib/progress'
import type { Lesson }                        from '@/lib/progress'

/* ─── Types ──────────────────────────────────────────────────── */
interface LessonCompleteBtnProps {
  lessonId:   string
  xpReward:   number
  quizId?:    string
  nextLesson: Lesson | null
}

type UIState = 'idle' | 'loading' | 'done' | 'already_done'

/* ─── XP burst animation ─────────────────────────────────────── */
function XPBurst({ xp, visible }: { xp: number; visible: boolean }) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      style={{
        position: 'absolute',
        top: -40,
        left: '50%',
        transform: 'translateX(-50%)',
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease',
        animation: visible ? 'xpFloat 1.4s ease forwards' : 'none',
        whiteSpace: 'nowrap',
        zIndex: 10,
      }}
    >
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.3rem',
        padding: '0.3rem 0.8rem',
        background: 'var(--forest-base)',
        color: '#fff',
        borderRadius: 99,
        fontSize: '0.9rem',
        fontWeight: 700,
        boxShadow: '0 4px 16px rgba(45,106,79,0.4)',
      }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6L12 2z" />
        </svg>
        +{xp} XP
      </span>
      <style>{`
        @keyframes xpFloat {
          0%   { opacity: 0; transform: translateX(-50%) translateY(0px); }
          20%  { opacity: 1; }
          100% { opacity: 0; transform: translateX(-50%) translateY(-32px); }
        }
      `}</style>
    </div>
  )
}

/* ─── Level-up toast ─────────────────────────────────────────── */
function LevelUpToast({
  visible,
  newLevel,
  onClose,
}: {
  visible: boolean
  newLevel: number
  onClose: () => void
}) {
  useEffect(() => {
    if (!visible) return
    const t = setTimeout(onClose, 4000)
    return () => clearTimeout(t)
  }, [visible, onClose])

  if (!visible) return null

  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        position: 'fixed',
        bottom: '2rem',
        right: '1.25rem',
        zIndex: 9999,
        background: 'linear-gradient(135deg, var(--forest-deep), var(--forest-base))',
        color: '#fff',
        borderRadius: 'var(--radius-lg)',
        padding: '1rem 1.25rem',
        boxShadow: '0 8px 32px rgba(27,67,50,0.35)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem',
        maxWidth: 320,
        animation: 'slideUp 0.3s ease forwards',
      }}
    >
      {/* Trophy icon */}
      <span style={{
        width: 44, height: 44,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        fontSize: '1.5rem',
      }}>
        🏆
      </span>
      <div>
        <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9375rem' }}>
          Niveau {newLevel} atteint !
        </p>
        <p style={{ margin: '0.1rem 0 0', fontSize: '0.8125rem', color: 'rgba(255,255,255,0.75)' }}>
          Continue comme ça, tu progresses bien.
        </p>
      </div>
      <button
        onClick={onClose}
        aria-label="Fermer"
        style={{
          marginLeft: 'auto',
          background: 'transparent',
          border: 'none',
          color: 'rgba(255,255,255,0.6)',
          cursor: 'pointer',
          padding: '0.25rem',
          flexShrink: 0,
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

/* ─── Main component ─────────────────────────────────────────── */
export default function LessonCompleteBtn({
  lessonId,
  xpReward,
  quizId,
  nextLesson,
}: LessonCompleteBtnProps) {
  const [uiState, setUiState]       = useState<UIState>('idle')
  const [showBurst, setShowBurst]   = useState(false)
  const [levelUp, setLevelUp]       = useState<{ visible: boolean; level: number }>({
    visible: false,
    level: 1,
  })

  /* Check if already done on mount */
  useEffect(() => {
    if (isLessonCompleted(lessonId)) {
      setUiState('already_done')
    }
  }, [lessonId])

  /* Listen for level-up events dispatched by xp.ts */
  useEffect(() => {
    const handler = (e: Event) => {
      const ev = e as CustomEvent<{ newLevel: number }>
      setLevelUp({ visible: true, level: ev.detail.newLevel })
    }
    window.addEventListener('kbac:level-up', handler)
    return () => window.removeEventListener('kbac:level-up', handler)
  }, [])

  const handleComplete = useCallback(async () => {
    if (uiState !== 'idle') return

    setUiState('loading')

    // Small artificial delay for satisfying UX
    await new Promise(r => setTimeout(r, 480))

    markLessonComplete(lessonId, xpReward)

    setUiState('done')
    setShowBurst(true)
    setTimeout(() => setShowBurst(false), 1500)
  }, [lessonId, xpReward, uiState])

  /* ── Already done state ── */
  if (uiState === 'already_done' || uiState === 'done') {
    return (
      <>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          padding: '1.25rem',
          background: 'var(--forest-pale)',
          border: '1px solid rgba(45,106,79,0.2)',
          borderRadius: 'var(--radius-lg)',
          animation: 'fadeIn 0.3s ease forwards',
        }}>
          {/* Completion confirmation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{
              width: 40, height: 40,
              borderRadius: '50%',
              background: 'var(--forest-base)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="#fff" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <div>
              <p style={{ margin: 0, fontWeight: 700, color: 'var(--forest-deep)', fontSize: '0.9375rem' }}>
                Leçon terminée !
              </p>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                {uiState === 'done'
                  ? `+${xpReward} XP ajoutés à ton score.`
                  : 'Tu as déjà complété cette leçon.'}
              </p>
            </div>
          </div>

          {/* Next actions */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {quizId && (
              <Link
                href={`/quiz/${quizId}`}
                className="btn btn-primary"
                style={{ flex: '1 1 160px', justifyContent: 'center' }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round"
                  aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                Faire le quiz
              </Link>
            )}
            {nextLesson && (
              <Link
                href={`/focus/${nextLesson.id}`}
                className="btn btn-outline"
                style={{ flex: '1 1 160px', justifyContent: 'center' }}
              >
                Leçon suivante
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round"
                  aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </Link>
            )}
            <Link
              href="/dashboard"
              className="btn btn-ghost"
              style={{ flex: '1 1 120px', justifyContent: 'center' }}
            >
              Tableau de bord
            </Link>
          </div>
        </div>

        {/* Level-up toast */}
        <LevelUpToast
          visible={levelUp.visible}
          newLevel={levelUp.level}
          onClose={() => setLevelUp(s => ({ ...s, visible: false }))}
        />
      </>
    )
  }

  /* ── Idle / loading state ── */
  return (
    <>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {/* XP burst */}
        <XPBurst xp={xpReward} visible={showBurst} />

        {/* Main CTA button */}
        <button
          onClick={handleComplete}
          disabled={uiState === 'loading'}
          aria-busy={uiState === 'loading'}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.6rem',
            width: '100%',
            padding: '0.9rem 1.5rem',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            background: uiState === 'loading'
              ? 'var(--forest-mid)'
              : 'var(--forest-base)',
            color: '#fff',
            fontSize: '1rem',
            fontWeight: 700,
            cursor: uiState === 'loading' ? 'not-allowed' : 'pointer',
            transition: 'background 0.15s ease, transform 0.1s ease, box-shadow 0.15s ease',
            boxShadow: '0 4px 16px rgba(45,106,79,0.3)',
            letterSpacing: '0.01em',
          }}
          onMouseEnter={e => {
            if (uiState === 'loading') return
            const el = e.currentTarget as HTMLButtonElement
            el.style.background = 'var(--forest-mid)'
            el.style.transform  = 'translateY(-1px)'
            el.style.boxShadow  = '0 6px 20px rgba(45,106,79,0.4)'
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLButtonElement
            el.style.background = 'var(--forest-base)'
            el.style.transform  = ''
            el.style.boxShadow  = '0 4px 16px rgba(45,106,79,0.3)'
          }}
        >
          {uiState === 'loading' ? (
            <>
              {/* Spinner */}
              <svg
                width="18" height="18" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
                style={{ animation: 'spin 0.7s linear infinite' }}
              >
                <line x1="12" y1="2"  x2="12" y2="6" />
                <line x1="12" y1="18" x2="12" y2="22" />
                <line x1="4.93" y1="4.93"   x2="7.76"  y2="7.76" />
                <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
                <line x1="2"  y1="12" x2="6"  y2="12" />
                <line x1="18" y1="12" x2="22" y2="12" />
                <line x1="4.93"  y1="19.07" x2="7.76"  y2="16.24" />
                <line x1="16.24" y1="7.76"  x2="19.07" y2="4.93" />
              </svg>
              Enregistrement…
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Marquer comme terminée · +{xpReward} XP
            </>
          )}
        </button>

        {/* Helper text */}
        <p style={{
          margin: 0,
          fontSize: '0.75rem',
          color: 'var(--text-faint)',
          textAlign: 'center',
        }}>
          Assure-toi d'avoir regardé la vidéo avant de valider.
        </p>
      </div>

      {/* Level-up toast */}
      <LevelUpToast
        visible={levelUp.visible}
        newLevel={levelUp.level}
        onClose={() => setLevelUp(s => ({ ...s, visible: false }))}
      />

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </>
  )
}