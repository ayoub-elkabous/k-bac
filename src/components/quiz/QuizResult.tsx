/**
 * QuizResult.tsx
 * --------------
 * Full-screen result view shown after all questions are answered.
 * Shows score, XP awarded, per-question review, and next-step CTAs.
 */

'use client'

import { useMemo } from 'react'
import Link        from 'next/link'
import { calculateQuizXP } from '@/lib/xp'
import type { Quiz, QuizQuestion } from '@/lib/quizData'

/* ─── Types ──────────────────────────────────────────────────── */
interface Answer {
  questionId:    string
  selectedIndex: number
  correct:       boolean
}

interface QuizResultProps {
  quiz:          Quiz
  answers:       Answer[]
  correctCount:  number
  onRestart:     () => void
}

/* ─── Score ring ─────────────────────────────────────────────── */
function ScoreRing({
  pct,
  color,
  size = 140,
}: {
  pct:   number
  color: string
  size?: number
}) {
  const strokeWidth   = 8
  const radius        = (size - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * radius
  const offset        = circumference - (pct / 100) * circumference
  const center        = size / 2

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      style={{ transform: 'rotate(-90deg)' }}
    >
      <circle
        cx={center} cy={center} r={radius}
        fill="none"
        stroke="var(--border)"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={center} cy={center} r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)' }}
      />
    </svg>
  )
}

/* ─── Score label ────────────────────────────────────────────── */
function scoreFeedback(pct: number): { emoji: string; label: string; color: string } {
  if (pct === 100) return { emoji: '🏆', label: 'Parfait !',          color: '#F39C12' }
  if (pct >= 80)   return { emoji: '🎉', label: 'Excellent !',        color: '#27AE60' }
  if (pct >= 60)   return { emoji: '👍', label: 'Bon travail !',      color: '#2D6A4F' }
  if (pct >= 40)   return { emoji: '📚', label: 'Continue à réviser', color: '#E67E22' }
  return               { emoji: '💪', label: 'Persévère !',          color: '#E74C3C' }
}

/* ─── Per-question review ────────────────────────────────────── */
function QuestionReview({
  question,
  answer,
  index,
}: {
  question: QuizQuestion
  answer:   Answer
  index:    number
}) {
  const isCorrect = answer.correct

  return (
    <div style={{
      padding: '1rem 1.125rem',
      border: `1px solid ${isCorrect ? 'rgba(39,174,96,0.25)' : 'rgba(231,76,60,0.25)'}`,
      borderLeft: `4px solid ${isCorrect ? '#27AE60' : '#E74C3C'}`,
      borderRadius: 'var(--radius-md)',
      background: isCorrect ? '#F0FFF5' : '#FFF5F5',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.6rem',
    }}>
      {/* Question */}
      <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
        <span style={{
          fontSize: '0.75rem',
          fontWeight: 800,
          color: isCorrect ? '#27AE60' : '#E74C3C',
          background: isCorrect ? '#D4EFDF' : '#FADBD8',
          padding: '0.15rem 0.45rem',
          borderRadius: 99,
          flexShrink: 0,
          marginTop: 2,
        }}>
          {index + 1}
        </span>
        <p style={{
          margin: 0,
          fontSize: '0.875rem',
          fontWeight: 600,
          color: 'var(--text)',
          lineHeight: 1.5,
        }}>
          {question.question}
        </p>
      </div>

      {/* Your answer vs correct */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.3rem',
        paddingLeft: '1.6rem',
      }}>
        <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          <span style={{ fontWeight: 600, color: isCorrect ? '#27AE60' : '#E74C3C' }}>
            {isCorrect ? '✓ Ta réponse : ' : '✗ Ta réponse : '}
          </span>
          {question.options[answer.selectedIndex]}
        </p>
        {!isCorrect && (
          <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            <span style={{ fontWeight: 600, color: '#27AE60' }}>✓ Bonne réponse : </span>
            {question.options[question.correctIndex]}
          </p>
        )}
        <p style={{
          margin: '0.2rem 0 0',
          fontSize: '0.8125rem',
          color: 'var(--text-muted)',
          fontStyle: 'italic',
          lineHeight: 1.5,
        }}>
          {question.explanation}
        </p>
      </div>
    </div>
  )
}

/* ─── Main component ─────────────────────────────────────────── */
export default function QuizResult({
  quiz,
  answers,
  correctCount,
  onRestart,
}: QuizResultProps) {
  const total   = quiz.questions.length
  const pct     = Math.round((correctCount / total) * 100)
  const xp      = useMemo(() => calculateQuizXP(correctCount, total), [correctCount, total])
  const isPerfect = correctCount === total
  const feedback  = scoreFeedback(pct)

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      maxWidth: 680,
      margin: '0 auto',
      animation: 'fadeIn 0.3s ease forwards',
    }}>

      {/* ── Score card ── */}
      <div
        className="card-padded"
        style={{
          background: 'linear-gradient(135deg, var(--forest-deep) 0%, var(--forest-base) 100%)',
          border: 'none',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.25rem',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative circle */}
        <div aria-hidden="true" style={{
          position: 'absolute',
          top: -50,
          right: -50,
          width: 200,
          height: 200,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.04)',
        }} />

        {/* Emoji feedback */}
        <span style={{ fontSize: '2.5rem', lineHeight: 1 }} role="img" aria-label={feedback.label}>
          {feedback.emoji}
        </span>

        {/* Score ring + percentage */}
        <div style={{ position: 'relative', width: 140, height: 140 }}>
          <ScoreRing pct={pct} color={isPerfect ? '#F39C12' : 'var(--forest-light)'} />
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <span style={{
              fontSize: '2rem',
              fontWeight: 800,
              color: '#fff',
              lineHeight: 1,
              letterSpacing: '-0.04em',
            }}>
              {pct}%
            </span>
            <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>
              {correctCount}/{total}
            </span>
          </div>
        </div>

        {/* Feedback label */}
        <div>
          <p style={{ margin: '0 0 0.25rem', fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>
            {feedback.label}
          </p>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'rgba(255,255,255,0.7)' }}>
            {correctCount} bonne{correctCount > 1 ? 's' : ''} réponse{correctCount > 1 ? 's' : ''} sur {total}
          </p>
        </div>

        {/* XP earned */}
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.4rem 1rem',
          background: 'rgba(255,255,255,0.15)',
          borderRadius: 99,
          fontSize: '0.9rem',
          fontWeight: 700,
          color: '#fff',
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6L12 2z" />
          </svg>
          +{xp} XP gagnés
          {isPerfect && (
            <span style={{
              fontSize: '0.7rem',
              background: '#F39C12',
              color: '#fff',
              padding: '0.1rem 0.4rem',
              borderRadius: 99,
              fontWeight: 700,
            }}>
              PARFAIT
            </span>
          )}
        </span>
      </div>

      {/* ── Stats row ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '0.75rem',
      }}>
        {[
          { label: 'Correctes',    value: correctCount,       color: '#27AE60' },
          { label: 'Incorrectes',  value: total - correctCount, color: '#E74C3C' },
          { label: 'XP gagnés',   value: xp,                 color: 'var(--forest-base)' },
        ].map(stat => (
          <div key={stat.label} style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '0.875rem 1rem',
            textAlign: 'center',
          }}>
            <p style={{
              margin: '0 0 0.2rem',
              fontSize: '1.375rem',
              fontWeight: 800,
              color: stat.color,
              lineHeight: 1,
            }}>
              {stat.value}
            </p>
            <p style={{
              margin: 0,
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* ── Action buttons ── */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button
          onClick={onRestart}
          className="btn btn-outline"
          style={{ flex: '1 1 140px', justifyContent: 'center', padding: '0.7rem' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 .49-4" />
          </svg>
          Recommencer
        </button>
        <Link
          href="/dashboard"
          className="btn btn-primary"
          style={{ flex: '1 1 140px', justifyContent: 'center', padding: '0.7rem' }}
        >
          Tableau de bord
        </Link>
      </div>

      {/* ── Question review ── */}
      <section aria-labelledby="review-heading">
        <h2
          id="review-heading"
          style={{
            fontSize: '1rem',
            fontWeight: 600,
            color: 'var(--text)',
            margin: '0 0 1rem',
          }}
        >
          Révision des réponses
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {quiz.questions.map((question, idx) => (
            <QuestionReview
              key={question.id}
              question={question}
              answer={answers[idx]}
              index={idx}
            />
          ))}
        </div>
      </section>

    </div>
  )
}