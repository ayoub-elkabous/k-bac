/**
 * PomodoroTimer.tsx
 * -----------------
 * Full Pomodoro timer: 25 min focus / 5 min break / 15 min long break.
 * Persists preset to localStorage. Plays a soft audio cue on phase end.
 * Can be toggled on/off — hidden when collapsed, visible when open.
 */

'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { STORAGE_KEYS, storageGetJSON, storageSetJSON } from '@/lib/storage'

/* ─── Types ──────────────────────────────────────────────────── */
type Phase = 'focus' | 'short_break' | 'long_break'

interface PomodoroPreset {
  focusMins:      number
  shortBreakMins: number
  longBreakMins:  number
  sessionsUntilLong: number
}

const DEFAULT_PRESET: PomodoroPreset = {
  focusMins:         25,
  shortBreakMins:     5,
  longBreakMins:     15,
  sessionsUntilLong:  4,
}

const PHASE_LABELS: Record<Phase, string> = {
  focus:       'Focus',
  short_break: 'Pause courte',
  long_break:  'Pause longue',
}

const PHASE_COLORS: Record<Phase, string> = {
  focus:       'var(--forest-base)',
  short_break: 'var(--forest-mid)',
  long_break:  '#52B788',
}

/* ─── Format seconds → MM:SS ─────────────────────────────────── */
function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

/* ─── Soft beep via Web Audio API ────────────────────────────── */
function playBeep(type: 'end' | 'tick' = 'end') {
  try {
    const ctx  = new (window.AudioContext || (window as any).webkitAudioContext)()
    const osc  = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)

    if (type === 'end') {
      osc.frequency.setValueAtTime(520, ctx.currentTime)
      osc.frequency.setValueAtTime(660, ctx.currentTime + 0.15)
      gain.gain.setValueAtTime(0.18, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.6)
    } else {
      osc.frequency.setValueAtTime(440, ctx.currentTime)
      gain.gain.setValueAtTime(0.05, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.08)
    }
  } catch {
    // Audio not available — fail silently
  }
}

/* ─── SVG circular progress ──────────────────────────────────── */
function CircularProgress({
  pct,
  phase,
  size = 160,
}: {
  pct: number
  phase: Phase
  size?: number
}) {
  const strokeWidth  = 5
  const radius       = (size - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * radius
  const offset       = circumference - (pct / 100) * circumference
  const center       = size / 2

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      style={{ transform: 'rotate(-90deg)' }}
    >
      {/* Track */}
      <circle
        cx={center} cy={center} r={radius}
        fill="none"
        stroke="var(--border)"
        strokeWidth={strokeWidth}
      />
      {/* Progress */}
      <circle
        cx={center} cy={center} r={radius}
        fill="none"
        stroke={PHASE_COLORS[phase]}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.5s ease' }}
      />
    </svg>
  )
}

/* ─── Preset editor ──────────────────────────────────────────── */
function PresetEditor({
  preset,
  onChange,
  onClose,
}: {
  preset: PomodoroPreset
  onChange: (p: PomodoroPreset) => void
  onClose: () => void
}) {
  const [local, setLocal] = useState(preset)

  const field = (
    key: keyof PomodoroPreset,
    label: string,
    min: number,
    max: number,
  ) => (
    <label style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      fontSize: '0.8125rem',
      color: 'var(--text)',
    }}>
      <span>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button
          onClick={() => setLocal(p => ({ ...p, [key]: Math.max(min, p[key] - 1) }))}
          style={{
            width: 24, height: 24,
            borderRadius: 4,
            border: '1px solid var(--border)',
            background: 'var(--surface-alt)',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1rem',
            color: 'var(--text)',
          }}
          aria-label={`Réduire ${label}`}
        >−</button>
        <span style={{
          minWidth: 28,
          textAlign: 'center',
          fontWeight: 600,
          color: 'var(--forest-base)',
        }}>
          {local[key]}
        </span>
        <button
          onClick={() => setLocal(p => ({ ...p, [key]: Math.min(max, p[key] + 1) }))}
          style={{
            width: 24, height: 24,
            borderRadius: 4,
            border: '1px solid var(--border)',
            background: 'var(--surface-alt)',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1rem',
            color: 'var(--text)',
          }}
          aria-label={`Augmenter ${label}`}
        >+</button>
      </div>
    </label>
  )

  return (
    <div style={{
      position: 'absolute',
      top: '100%',
      right: 0,
      marginTop: 8,
      width: 260,
      background: 'var(--surface)',
      border: '1px solid var(--border-mid)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-md)',
      padding: '1rem',
      zIndex: 100,
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
      animation: 'slideDown 0.18s ease forwards',
    }}>
      <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem', color: 'var(--text)' }}>
        Paramètres
      </p>
      {field('focusMins',         'Focus (min)',         5, 90)}
      {field('shortBreakMins',    'Pause courte (min)',  1, 30)}
      {field('longBreakMins',     'Pause longue (min)',  5, 60)}
      {field('sessionsUntilLong', 'Sessions avant longue', 1, 8)}
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
        <button
          onClick={() => { onChange(local); onClose() }}
          className="btn btn-primary"
          style={{ flex: 1, fontSize: '0.8125rem' }}
        >
          Appliquer
        </button>
        <button
          onClick={onClose}
          className="btn btn-ghost"
          style={{ fontSize: '0.8125rem' }}
        >
          Annuler
        </button>
      </div>
    </div>
  )
}

/* ─── Main component ─────────────────────────────────────────── */
export default function PomodoroTimer() {
  const [preset, setPreset]           = useState<PomodoroPreset>(DEFAULT_PRESET)
  const [phase, setPhase]             = useState<Phase>('focus')
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_PRESET.focusMins * 60)
  const [running, setRunning]         = useState(false)
  const [sessionsCompleted, setSessionsCompleted] = useState(0)
  const [showSettings, setShowSettings]           = useState(false)
  const [collapsed, setCollapsed]                 = useState(false)
  const [mounted, setMounted]                     = useState(false)

  const intervalRef    = useRef<ReturnType<typeof setInterval> | null>(null)
  const settingsRef    = useRef<HTMLDivElement>(null)

  /* Load preset from localStorage on mount */
  useEffect(() => {
    setMounted(true)
    const saved = storageGetJSON<PomodoroPreset>(STORAGE_KEYS.POMODORO_PRESET, DEFAULT_PRESET)
    setPreset(saved)
    setSecondsLeft(saved.focusMins * 60)
  }, [])

  /* Update browser tab title while running */
  useEffect(() => {
    if (running) {
      document.title = `${formatTime(secondsLeft)} · ${PHASE_LABELS[phase]} — K-Bac.ma`
    } else {
      document.title = 'Tableau de bord | K-Bac.ma'
    }
    return () => { document.title = 'Tableau de bord | K-Bac.ma' }
  }, [running, secondsLeft, phase])

  /* Close settings on outside click */
  useEffect(() => {
    if (!showSettings) return
    const handler = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setShowSettings(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [showSettings])

  /* Advance to the next phase */
  const advancePhase = useCallback((currentPhase: Phase, sessions: number) => {
    playBeep('end')
    let nextPhase: Phase
    let nextSessions = sessions

    if (currentPhase === 'focus') {
      nextSessions = sessions + 1
      nextPhase = nextSessions % preset.sessionsUntilLong === 0
        ? 'long_break'
        : 'short_break'
    } else {
      nextPhase = 'focus'
    }

    const nextSeconds = nextPhase === 'focus'
      ? preset.focusMins * 60
      : nextPhase === 'short_break'
        ? preset.shortBreakMins * 60
        : preset.longBreakMins * 60

    setPhase(nextPhase)
    setSecondsLeft(nextSeconds)
    setSessionsCompleted(nextSessions)
    setRunning(false)
  }, [preset])

  /* Tick */
  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!)
          advancePhase(phase, sessionsCompleted)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [running, phase, sessionsCompleted, advancePhase])

  /* Apply new preset */
  const applyPreset = (newPreset: PomodoroPreset) => {
    setPreset(newPreset)
    storageSetJSON(STORAGE_KEYS.POMODORO_PRESET, newPreset)
    setRunning(false)
    setPhase('focus')
    setSecondsLeft(newPreset.focusMins * 60)
    setSessionsCompleted(0)
  }

  /* Reset current phase */
  const reset = () => {
    setRunning(false)
    const secs = phase === 'focus'
      ? preset.focusMins * 60
      : phase === 'short_break'
        ? preset.shortBreakMins * 60
        : preset.longBreakMins * 60
    setSecondsLeft(secs)
  }

  const totalSeconds = phase === 'focus'
    ? preset.focusMins * 60
    : phase === 'short_break'
      ? preset.shortBreakMins * 60
      : preset.longBreakMins * 60

  const progressPct = Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100)

  if (!mounted) return null

  return (
    <div
      className="card-padded"
      style={{ position: 'relative', maxWidth: 400 }}
    >
      {/* ── Header row ── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: collapsed ? 0 : '1.25rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Phase color dot */}
          <span style={{
            width: 8, height: 8,
            borderRadius: '50%',
            background: PHASE_COLORS[phase],
            display: 'inline-block',
            boxShadow: running ? `0 0 0 3px ${PHASE_COLORS[phase]}30` : 'none',
            transition: 'box-shadow 0.3s ease',
          }} />
          <span style={{
            fontSize: '0.9375rem',
            fontWeight: 600,
            color: 'var(--text)',
          }}>
            {PHASE_LABELS[phase]}
          </span>
          {sessionsCompleted > 0 && (
            <span style={{
              fontSize: '0.7rem',
              color: 'var(--text-faint)',
              fontWeight: 500,
            }}>
              · {sessionsCompleted} session{sessionsCompleted > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', position: 'relative' }} ref={settingsRef}>
          {/* Settings button */}
          <button
            onClick={() => setShowSettings(s => !s)}
            aria-label="Paramètres du minuteur"
            aria-expanded={showSettings}
            style={{
              width: 30, height: 30,
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              background: 'transparent',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-muted)',
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-alt)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>

          {/* Collapse toggle */}
          <button
            onClick={() => setCollapsed(c => !c)}
            aria-label={collapsed ? 'Afficher le minuteur' : 'Réduire le minuteur'}
            style={{
              width: 30, height: 30,
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              background: 'transparent',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-muted)',
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-alt)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
          >
            <svg
              width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true"
              style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </button>

          {/* Settings dropdown */}
          {showSettings && (
            <PresetEditor
              preset={preset}
              onChange={applyPreset}
              onClose={() => setShowSettings(false)}
            />
          )}
        </div>
      </div>

      {/* ── Timer body (collapsible) ── */}
      {!collapsed && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.25rem',
          animation: 'fadeIn 0.2s ease forwards',
        }}>
          {/* Circular progress + time display */}
          <div style={{ position: 'relative', width: 160, height: 160 }}>
            <CircularProgress pct={progressPct} phase={phase} size={160} />
            {/* Time overlay */}
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.1rem',
            }}>
              <span
                style={{
                  fontSize: '2.25rem',
                  fontWeight: 700,
                  letterSpacing: '-0.04em',
                  color: PHASE_COLORS[phase],
                  lineHeight: 1,
                  fontVariantNumeric: 'tabular-nums',
                  fontFamily: 'var(--font-geist-mono), monospace',
                }}
                aria-live="off"
              >
                {formatTime(secondsLeft)}
              </span>
              <span style={{
                fontSize: '0.7rem',
                color: 'var(--text-faint)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontWeight: 500,
              }}>
                {running ? 'En cours' : 'En pause'}
              </span>
            </div>
          </div>

          {/* Phase selector pills */}
          <div style={{
            display: 'flex',
            gap: '0.4rem',
            background: 'var(--bg)',
            borderRadius: 99,
            padding: '0.25rem',
            border: '1px solid var(--border)',
          }}>
            {(['focus', 'short_break', 'long_break'] as Phase[]).map(p => (
              <button
                key={p}
                onClick={() => {
                  setRunning(false)
                  setPhase(p)
                  setSecondsLeft(
                    p === 'focus'
                      ? preset.focusMins * 60
                      : p === 'short_break'
                        ? preset.shortBreakMins * 60
                        : preset.longBreakMins * 60
                  )
                }}
                style={{
                  padding: '0.3rem 0.7rem',
                  borderRadius: 99,
                  border: 'none',
                  background: phase === p ? PHASE_COLORS[p] : 'transparent',
                  color: phase === p ? '#fff' : 'var(--text-muted)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {PHASE_LABELS[p]}
              </button>
            ))}
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {/* Reset */}
            <button
              onClick={reset}
              aria-label="Réinitialiser"
              style={{
                width: 40, height: 40,
                borderRadius: '50%',
                border: '1px solid var(--border)',
                background: 'transparent',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--text-muted)',
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-alt)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true">
                <polyline points="1 4 1 10 7 10" />
                <path d="M3.51 15a9 9 0 1 0 .49-4" />
              </svg>
            </button>

            {/* Play / Pause */}
            <button
              onClick={() => setRunning(r => !r)}
              aria-label={running ? 'Mettre en pause' : 'Démarrer'}
              style={{
                width: 56, height: 56,
                borderRadius: '50%',
                border: 'none',
                background: PHASE_COLORS[phase],
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff',
                boxShadow: `0 4px 14px ${PHASE_COLORS[phase]}55`,
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.06)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)' }}
            >
              {running ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"
                  style={{ marginLeft: 2 }}
                  aria-hidden="true">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              )}
            </button>

            {/* Skip phase */}
            <button
              onClick={() => advancePhase(phase, sessionsCompleted)}
              aria-label="Passer à la phase suivante"
              style={{
                width: 40, height: 40,
                borderRadius: '50%',
                border: '1px solid var(--border)',
                background: 'transparent',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--text-muted)',
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-alt)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true">
                <polygon points="5 4 15 12 5 20 5 4" />
                <line x1="19" y1="5" x2="19" y2="19" />
              </svg>
            </button>
          </div>

          {/* Session dots */}
          <div
            style={{ display: 'flex', gap: '0.4rem' }}
            aria-label={`${sessionsCompleted % preset.sessionsUntilLong} sessions sur ${preset.sessionsUntilLong} avant la pause longue`}
          >
            {Array.from({ length: preset.sessionsUntilLong }).map((_, i) => {
              const filled = i < (sessionsCompleted % preset.sessionsUntilLong)
              return (
                <span
                  key={i}
                  aria-hidden="true"
                  style={{
                    width: 8, height: 8,
                    borderRadius: '50%',
                    background: filled ? 'var(--forest-base)' : 'var(--border)',
                    transition: 'background 0.2s ease',
                  }}
                />
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}