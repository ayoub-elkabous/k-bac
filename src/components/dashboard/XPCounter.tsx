/**
 * XPCounter.tsx
 * -------------
 * Displays current XP, level, level label, and a progress bar
 * toward the next level. Animates the number on first mount.
 */

'use client'

import { useEffect, useRef, useState } from 'react'
import { levelLabel, type XPState } from '@/lib/xp'

/* ─── Animated number hook ───────────────────────────────────── */
function useCountUp(target: number, duration = 900): number {
  const [value, setValue]   = useState(0)
  const frameRef            = useRef<number>(0)
  const startTimeRef        = useRef<number | null>(null)
  const startValueRef       = useRef(0)

  useEffect(() => {
    startValueRef.current = 0
    startTimeRef.current  = null

    const animate = (now: number) => {
      if (startTimeRef.current === null) startTimeRef.current = now
      const elapsed  = now - startTimeRef.current
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const eased    = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(startValueRef.current + (target - startValueRef.current) * eased))
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
      }
    }

    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target, duration])

  return value
}

/* ─── Level badge ────────────────────────────────────────────── */
function LevelBadge({ level }: { level: number }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: 64,
      height: 64,
      background: 'var(--forest-base)',
      borderRadius: '50%',
      flexShrink: 0,
      boxShadow: '0 0 0 4px var(--forest-pale)',
    }}>
      <span style={{
        fontSize: '1.25rem',
        fontWeight: 800,
        color: '#fff',
        lineHeight: 1,
      }}>
        {level}
      </span>
      <span style={{
        fontSize: '0.625rem',
        fontWeight: 600,
        color: 'rgba(255,255,255,0.75)',
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        lineHeight: 1,
        marginTop: 2,
      }}>
        Niv.
      </span>
    </div>
  )
}

/* ─── XP ring progress (SVG) ─────────────────────────────────── */
function XPRing({ pct }: { pct: number }) {
  const radius      = 22
  const stroke      = 3
  const circumference = 2 * Math.PI * radius
  const offset      = circumference - (pct / 100) * circumference

  return (
    <svg
      width={56}
      height={56}
      viewBox="0 0 56 56"
      aria-hidden="true"
      style={{ position: 'absolute', top: 4, left: 4 }}
    >
      {/* Track */}
      <circle
        cx={28}
        cy={28}
        r={radius}
        fill="none"
        stroke="rgba(45,106,79,0.15)"
        strokeWidth={stroke}
      />
      {/* Fill */}
      <circle
        cx={28}
        cy={28}
        r={radius}
        fill="none"
        stroke="var(--forest-light)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 28 28)"
        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)' }}
      />
    </svg>
  )
}

/* ─── Main component ─────────────────────────────────────────── */
interface XPCounterProps {
  xpState: XPState
}

export default function XPCounter({ xpState }: XPCounterProps) {
  const animatedXP  = useCountUp(xpState.total, 1000)
  const animatedPct = useCountUp(xpState.progressPct, 1200)

  const label = levelLabel(xpState.level)

  return (
    <div
      className="card-padded"
      style={{
        background: 'linear-gradient(135deg, var(--forest-deep) 0%, var(--forest-base) 100%)',
        border: 'none',
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative background circle */}
      <div aria-hidden="true" style={{
        position: 'absolute',
        top: -40,
        right: -40,
        width: 180,
        height: 180,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.04)',
        pointerEvents: 'none',
      }} />
      <div aria-hidden="true" style={{
        position: 'absolute',
        bottom: -60,
        right: 60,
        width: 120,
        height: 120,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.03)',
        pointerEvents: 'none',
      }} />

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1.25rem',
        position: 'relative',
      }}>

        {/* Level badge with ring overlay */}
        <div style={{ position: 'relative', width: 72, height: 72, flexShrink: 0 }}>
          <LevelBadge level={xpState.level} />
          <XPRing pct={animatedPct} />
        </div>

        {/* XP text */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', flexWrap: 'wrap' }}>
            <span style={{
              fontSize: 'clamp(1.75rem, 5vw, 2.25rem)',
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: '-0.03em',
              color: '#fff',
            }}>
              {animatedXP.toLocaleString('fr-MA')}
            </span>
            <span style={{
              fontSize: '0.875rem',
              fontWeight: 600,
              color: 'var(--forest-light)',
              letterSpacing: '0.04em',
            }}>
              XP
            </span>
          </div>

          <p style={{
            fontSize: '0.875rem',
            color: 'rgba(255,255,255,0.65)',
            margin: '0.2rem 0 0.75rem',
            fontWeight: 400,
          }}>
            {label} · Niveau {xpState.level}
          </p>

          {/* Progress bar toward next level */}
          <div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '0.35rem',
            }}>
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.55)' }}>
                Vers niveau {xpState.level + 1}
              </span>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                color: 'var(--forest-light)',
              }}>
                {xpState.xpIntoLevel} / {xpState.xpForNextLevel} XP
              </span>
            </div>
            <div style={{
              height: 6,
              background: 'rgba(255,255,255,0.15)',
              borderRadius: 99,
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                width: `${animatedPct}%`,
                background: 'linear-gradient(90deg, var(--forest-light), #fff)',
                borderRadius: 99,
                transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
              }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}