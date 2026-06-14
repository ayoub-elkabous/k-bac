/**
 * QuestionCard.tsx
 * ----------------
 * Renders the question text inside a styled card.
 * Accepts children (answer options + controls) via the children prop.
 */

'use client'

import type { QuizQuestion } from '@/lib/quizData'

/* ─── Types ──────────────────────────────────────────────────── */
interface QuestionCardProps {
  question:       QuizQuestion
  questionNumber: number
  total:          number
  color:          string
  children:       React.ReactNode
}

/* ─── Main component ─────────────────────────────────────────── */
export default function QuestionCard({
  question,
  questionNumber,
  total,
  color,
  children,
}: QuestionCardProps) {
  return (
    <div
      className="card-padded"
      style={{ animation: 'fadeIn 0.22s ease forwards' }}
      key={question.id}
    >
      {/* Question number badge */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        marginBottom: '1.125rem',
      }}>
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 32,
          height: 32,
          borderRadius: '50%',
          background: `${color}18`,
          border: `1.5px solid ${color}35`,
          fontSize: '0.8125rem',
          fontWeight: 800,
          color: color,
          flexShrink: 0,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {questionNumber}
        </span>
        <span style={{
          fontSize: '0.75rem',
          fontWeight: 500,
          color: 'var(--text-faint)',
          letterSpacing: '0.04em',
        }}>
          Question {questionNumber} / {total}
        </span>
      </div>

      {/* Question text */}
      <h2 style={{
        fontSize: 'clamp(1rem, 2.5vw, 1.1875rem)',
        fontWeight: 600,
        color: 'var(--forest-deep)',
        margin: 0,
        lineHeight: 1.5,
        letterSpacing: '-0.01em',
      }}>
        {question.question}
      </h2>

      {/* Children: options + explanation + controls */}
      {children}
    </div>
  )
}