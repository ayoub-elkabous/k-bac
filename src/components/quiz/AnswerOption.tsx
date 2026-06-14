/**
 * AnswerOption.tsx
 * ----------------
 * Single selectable answer option for the quiz.
 * Visual states: default, selected, correct (after reveal), incorrect (after reveal).
 */

'use client'

/* ─── Option letter A/B/C/D ──────────────────────────────────── */
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E']

/* ─── Types ──────────────────────────────────────────────────── */
interface AnswerOptionProps {
  index:    number
  text:     string
  selected: boolean
  revealed: boolean
  correct:  boolean
  onSelect: () => void
}

/* ─── Main component ─────────────────────────────────────────── */
export default function AnswerOption({
  index,
  text,
  selected,
  revealed,
  correct,
  onSelect,
}: AnswerOptionProps) {
  /* Determine visual state */
  const isCorrectReveal  = revealed && correct
  const isWrongReveal    = revealed && selected && !correct
  const isNeutralReveal  = revealed && !selected && !correct

  /* Compute styles */
  let borderColor  = 'var(--border)'
  let background   = 'var(--surface)'
  let textColor    = 'var(--text)'
  let letterBg     = 'var(--surface-alt)'
  let letterColor  = 'var(--text-muted)'
  let cursor       = 'pointer'
  let transform    = ''

  if (!revealed) {
    if (selected) {
      borderColor = 'var(--forest-base)'
      background  = 'var(--forest-pale)'
      textColor   = 'var(--forest-deep)'
      letterBg    = 'var(--forest-base)'
      letterColor = '#fff'
    }
  } else {
    cursor = 'default'
    if (isCorrectReveal) {
      borderColor = '#27AE60'
      background  = '#F0FFF5'
      textColor   = '#1A6B3A'
      letterBg    = '#27AE60'
      letterColor = '#fff'
    } else if (isWrongReveal) {
      borderColor = '#E74C3C'
      background  = '#FFF5F5'
      textColor   = '#C0392B'
      letterBg    = '#E74C3C'
      letterColor = '#fff'
    } else if (isNeutralReveal) {
      borderColor = 'var(--border)'
      background  = 'var(--surface)'
      textColor   = 'var(--text-faint)'
      letterColor = 'var(--text-faint)'
    }
  }

  return (
    <button
      onClick={revealed ? undefined : onSelect}
      disabled={revealed}
      aria-pressed={selected}
      aria-label={`Option ${OPTION_LETTERS[index]}: ${text}${isCorrectReveal ? ' (correcte)' : isWrongReveal ? ' (incorrecte)' : ''}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem',
        width: '100%',
        padding: '0.875rem 1rem',
        borderRadius: 'var(--radius-md)',
        border: `1.5px solid ${borderColor}`,
        background,
        cursor,
        textAlign: 'left',
        transition: 'all 0.18s ease',
        transform,
        boxShadow: selected && !revealed
          ? '0 2px 8px rgba(45,106,79,0.15)'
          : 'none',
      }}
      onMouseEnter={e => {
        if (revealed) return
        const el = e.currentTarget as HTMLButtonElement
        if (!selected) {
          el.style.borderColor = 'var(--border-mid)'
          el.style.background  = 'var(--bg)'
          el.style.transform   = 'translateX(2px)'
        }
      }}
      onMouseLeave={e => {
        if (revealed) return
        const el = e.currentTarget as HTMLButtonElement
        if (!selected) {
          el.style.borderColor = 'var(--border)'
          el.style.background  = 'var(--surface)'
          el.style.transform   = ''
        }
      }}
    >
      {/* Letter badge */}
      <span style={{
        width: 30,
        height: 30,
        borderRadius: '50%',
        background: letterBg,
        color: letterColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.75rem',
        fontWeight: 800,
        flexShrink: 0,
        transition: 'all 0.18s ease',
        border: `1px solid ${revealed && !isNeutralReveal ? 'transparent' : 'var(--border)'}`,
      }}>
        {/* Show checkmark or X after reveal */}
        {isCorrectReveal ? (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="3"
            strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : isWrongReveal ? (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="3"
            strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          OPTION_LETTERS[index]
        )}
      </span>

      {/* Option text */}
      <span style={{
        fontSize: '0.9375rem',
        color: textColor,
        fontWeight: selected || isCorrectReveal ? 600 : 400,
        lineHeight: 1.5,
        transition: 'color 0.18s ease',
        flex: 1,
      }}>
        {text}
      </span>

      {/* Right indicator: check or X (only on reveal) */}
      {revealed && (isCorrectReveal || isWrongReveal) && (
        <span style={{
          flexShrink: 0,
          fontSize: '0.75rem',
          fontWeight: 700,
          color: isCorrectReveal ? '#27AE60' : '#E74C3C',
          background: isCorrectReveal ? '#E8FAF0' : '#FEE',
          padding: '0.2rem 0.5rem',
          borderRadius: 99,
        }}>
          {isCorrectReveal ? '✓ Juste' : '✗ Faux'}
        </span>
      )}
    </button>
  )
}