/**
 * QuizClient.tsx
 * --------------
 * Client shell for the quiz runner.
 * Manages question index, selected answers, and phase transitions
 * (intro → questions → result). Delegates rendering to sub-components.
 */

'use client'

import { useState, useCallback } from 'react'
import Link                       from 'next/link'
import QuestionCard               from '@/components/quiz/QuestionCard'
import AnswerOption               from '@/components/quiz/AnswerOption'
import QuizResult                 from '@/components/quiz/QuizResult'
import { awardQuizXP }            from '@/lib/xp'
import type { Quiz, QuizQuestion } from '@/lib/quizData'

/* ─── Types ──────────────────────────────────────────────────── */
type Phase = 'intro' | 'quiz' | 'result'

interface Answer {
  questionId:    string
  selectedIndex: number
  correct:       boolean
}

/* ─── Progress bar ───────────────────────────────────────────── */
function QuizProgressBar({
  current,
  total,
  color,
}: {
  current: number
  total:   number
  color:   string
}) {
  const pct = Math.round((current / total) * 100)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
        fontWeight: 500,
      }}>
        <span>Question {current} sur {total}</span>
        <span style={{ color, fontWeight: 700 }}>{pct}%</span>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${pct}%`, background: color }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  )
}

/* ─── Intro screen ───────────────────────────────────────────── */
function QuizIntro({
  quiz,
  onStart,
}: {
  quiz:    Quiz
  onStart: () => void
}) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '2rem',
      textAlign: 'center',
      padding: '2rem 1rem',
      maxWidth: 520,
      margin: '0 auto',
      animation: 'fadeIn 0.3s ease forwards',
    }}>
      {/* Icon */}
      <div style={{
        width: 80,
        height: 80,
        borderRadius: '50%',
        background: `${quiz.subjectColor}18`,
        border: `2px solid ${quiz.subjectColor}30`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
          stroke={quiz.subjectColor} strokeWidth="1.5"
          strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      </div>

      {/* Title */}
      <div>
        <p style={{
          margin: '0 0 0.4rem',
          fontSize: '0.75rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: quiz.subjectColor,
        }}>
          {quiz.subject}
        </p>
        <h1 style={{
          margin: '0 0 0.75rem',
          fontSize: 'clamp(1.25rem, 3vw, 1.75rem)',
          fontWeight: 700,
          color: 'var(--forest-deep)',
          letterSpacing: '-0.02em',
        }}>
          {quiz.title}
        </h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
          {quiz.questions.length} questions · Lis bien chaque question avant de répondre.
        </p>
      </div>

      {/* Info chips */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {[
          { icon: '❓', label: `${quiz.questions.length} questions` },
          { icon: '⭐', label: 'XP à gagner' },
          { icon: '📖', label: 'Explications incluses' },
        ].map(chip => (
          <span key={chip.label} style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            padding: '0.35rem 0.75rem',
            background: 'var(--surface-alt)',
            border: '1px solid var(--border)',
            borderRadius: 99,
            fontSize: '0.8125rem',
            color: 'var(--text-muted)',
            fontWeight: 500,
          }}>
            <span aria-hidden="true">{chip.icon}</span>
            {chip.label}
          </span>
        ))}
      </div>

      {/* CTA */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%', maxWidth: 320 }}>
        <button
          onClick={onStart}
          className="btn btn-primary"
          style={{
            width: '100%',
            padding: '0.9rem',
            fontSize: '1rem',
            fontWeight: 700,
            boxShadow: '0 4px 16px rgba(45,106,79,0.3)',
          }}
        >
          Commencer le quiz
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
        <Link
          href="/dashboard"
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center' }}
        >
          Retour au tableau de bord
        </Link>
      </div>
    </div>
  )
}

/* ─── Main component ─────────────────────────────────────────── */
export default function QuizClient({ quiz }: { quiz: Quiz }) {
  const [phase, setPhase]             = useState<Phase>('intro')
  const [currentIdx, setCurrentIdx]   = useState(0)
  const [answers, setAnswers]         = useState<Answer[]>([])
  const [selected, setSelected]       = useState<number | null>(null)
  const [revealed, setRevealed]       = useState(false)

  const currentQuestion: QuizQuestion = quiz.questions[currentIdx]
  const isLastQuestion                = currentIdx === quiz.questions.length - 1

  /* Select an answer */
  const handleSelect = useCallback((optionIndex: number) => {
    if (revealed) return
    setSelected(optionIndex)
  }, [revealed])

  /* Confirm answer → reveal explanation */
  const handleConfirm = useCallback(() => {
    if (selected === null) return
    setRevealed(true)
  }, [selected])

  /* Advance to next question or finish */
  const handleNext = useCallback(() => {
    if (selected === null) return

    const answer: Answer = {
      questionId:    currentQuestion.id,
      selectedIndex: selected,
      correct:       selected === currentQuestion.correctIndex,
    }
    const newAnswers = [...answers, answer]
    setAnswers(newAnswers)

    if (isLastQuestion) {
      // Award XP
      const correctCount = newAnswers.filter(a => a.correct).length
      awardQuizXP(quiz.id, correctCount, quiz.questions.length)
      setPhase('result')
    } else {
      setCurrentIdx(i => i + 1)
      setSelected(null)
      setRevealed(false)
    }
  }, [selected, currentQuestion, answers, isLastQuestion, quiz])

  /* Restart quiz */
  const handleRestart = useCallback(() => {
    setPhase('intro')
    setCurrentIdx(0)
    setAnswers([])
    setSelected(null)
    setRevealed(false)
  }, [])

  /* ── Render by phase ── */
  if (phase === 'intro') {
    return <QuizIntro quiz={quiz} onStart={() => setPhase('quiz')} />
  }

  if (phase === 'result') {
    const correctCount = answers.filter(a => a.correct).length
    return (
      <QuizResult
        quiz={quiz}
        answers={answers}
        correctCount={correctCount}
        onRestart={handleRestart}
      />
    )
  }

  /* ── Quiz phase ── */
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      maxWidth: 680,
      margin: '0 auto',
      animation: 'fadeIn 0.25s ease forwards',
    }}>

      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
      }}>
        <Link href="/dashboard" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          fontSize: '0.8125rem',
          color: 'var(--text-muted)',
          textDecoration: 'none',
          transition: 'color 0.15s',
        }}
          onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--forest-base)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Quitter
        </Link>

        <span style={{
          fontSize: '0.8125rem',
          fontWeight: 600,
          color: quiz.subjectColor,
          background: `${quiz.subjectColor}15`,
          padding: '0.2rem 0.65rem',
          borderRadius: 99,
        }}>
          {quiz.subject}
        </span>
      </div>

      {/* Progress bar */}
      <QuizProgressBar
        current={currentIdx + 1}
        total={quiz.questions.length}
        color={quiz.subjectColor}
      />

      {/* Question card */}
      <QuestionCard
        question={currentQuestion}
        questionNumber={currentIdx + 1}
        total={quiz.questions.length}
        color={quiz.subjectColor}
      >
        {/* Answer options */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          marginTop: '1.5rem',
        }}>
          {currentQuestion.options.map((option, idx) => (
            <AnswerOption
              key={idx}
              index={idx}
              text={option}
              selected={selected === idx}
              revealed={revealed}
              correct={idx === currentQuestion.correctIndex}
              onSelect={() => handleSelect(idx)}
            />
          ))}
        </div>

        {/* Explanation (shown after reveal) */}
        {revealed && (
          <div style={{
            marginTop: '1.25rem',
            padding: '1rem 1.125rem',
            background: selected === currentQuestion.correctIndex
              ? 'var(--forest-pale)'
              : '#FFF5F5',
            border: `1px solid ${selected === currentQuestion.correctIndex
              ? 'rgba(45,106,79,0.25)'
              : 'rgba(220,50,50,0.2)'}`,
            borderRadius: 'var(--radius-md)',
            animation: 'fadeIn 0.25s ease forwards',
          }}>
            <p style={{
              margin: '0 0 0.3rem',
              fontWeight: 700,
              fontSize: '0.8125rem',
              color: selected === currentQuestion.correctIndex
                ? 'var(--forest-base)'
                : '#C0392B',
            }}>
              {selected === currentQuestion.correctIndex ? '✓ Bonne réponse !' : '✗ Mauvaise réponse'}
            </p>
            <p style={{
              margin: 0,
              fontSize: '0.875rem',
              color: 'var(--text)',
              lineHeight: 1.6,
            }}>
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Action buttons */}
        <div style={{
          marginTop: '1.5rem',
          display: 'flex',
          gap: '0.75rem',
        }}>
          {!revealed ? (
            <button
              onClick={handleConfirm}
              disabled={selected === null}
              className="btn btn-primary"
              style={{
                flex: 1,
                padding: '0.75rem',
                fontSize: '0.9375rem',
                fontWeight: 700,
                opacity: selected === null ? 0.5 : 1,
                cursor: selected === null ? 'not-allowed' : 'pointer',
                boxShadow: selected !== null ? '0 4px 14px rgba(45,106,79,0.25)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              Valider la réponse
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="btn btn-primary"
              style={{
                flex: 1,
                padding: '0.75rem',
                fontSize: '0.9375rem',
                fontWeight: 700,
                boxShadow: '0 4px 14px rgba(45,106,79,0.25)',
              }}
            >
              {isLastQuestion ? 'Voir mes résultats' : 'Question suivante'}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          )}
        </div>
      </QuestionCard>
    </div>
  )
}