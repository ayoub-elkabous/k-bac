/**
 * dashboard/page.tsx
 * ------------------
 * Student Dashboard — the home screen of K-Bac.ma.
 * Displays XP state, per-subject progress bars, and subject cards.
 * All data is read from localStorage via lib/progress + lib/xp.
 */

import type { Metadata } from 'next'
import { Suspense } from 'react'
import DashboardClient from './DashboardClient'

export const metadata: Metadata = {
  title: 'Tableau de bord',
  description: 'Suis ta progression, consulte tes XP et accède à tes cours.',
}

/* ─── Static subject data (would come from content/subjects.json in prod) ── */
// In a real build, replace this import with:
// import subjects from '@/../../content/subjects.json'
export const SUBJECTS = [
  {
    id: 'math',
    label: 'Mathématiques',
    icon: '📐',
    color: '#2D6A4F',
    description: 'Analyse, algèbre, probabilités',
    lessons: [
      {
        id: 'math-ch1-limits',
        title: 'Limites et continuité',
        videoId: 'dQw4w9WgXcQ',
        pdfUrl: '/content/pdfs/math-ch1.pdf',
        xpReward: 50,
        quizId: 'math-ch1',
      },
      {
        id: 'math-ch2-derivatives',
        title: 'Dérivation et applications',
        videoId: 'dQw4w9WgXcQ',
        pdfUrl: '/content/pdfs/math-ch2.pdf',
        xpReward: 50,
        quizId: 'math-ch2',
      },
      {
        id: 'math-ch3-integrals',
        title: 'Intégration',
        videoId: 'dQw4w9WgXcQ',
        pdfUrl: '/content/pdfs/math-ch3.pdf',
        xpReward: 50,
        quizId: 'math-ch3',
      },
    ],
  },
  {
    id: 'physics',
    label: 'Physique-Chimie',
    icon: '⚗️',
    color: '#40916C',
    description: 'Mécanique, électricité, chimie',
    lessons: [
      {
        id: 'phys-ch1-mechanics',
        title: 'Mécanique du point',
        videoId: 'dQw4w9WgXcQ',
        pdfUrl: '/content/pdfs/phys-ch1.pdf',
        xpReward: 50,
        quizId: 'phys-ch1',
      },
      {
        id: 'phys-ch2-electricity',
        title: 'Électricité — dipôles',
        videoId: 'dQw4w9WgXcQ',
        pdfUrl: '/content/pdfs/phys-ch2.pdf',
        xpReward: 50,
        quizId: 'phys-ch2',
      },
    ],
  },
  {
    id: 'svt',
    label: 'SVT',
    icon: '🧬',
    color: '#1B4332',
    description: 'Génétique, immunologie, géologie',
    lessons: [
      {
        id: 'svt-ch1-genetics',
        title: 'Génétique et hérédité',
        videoId: 'dQw4w9WgXcQ',
        pdfUrl: '/content/pdfs/svt-ch1.pdf',
        xpReward: 50,
        quizId: 'svt-ch1',
      },
      {
        id: 'svt-ch2-immunity',
        title: 'La réaction immunitaire',
        videoId: 'dQw4w9WgXcQ',
        pdfUrl: '/content/pdfs/svt-ch2.pdf',
        xpReward: 50,
        quizId: 'svt-ch2',
      },
    ],
  },
  {
    id: 'philosophy',
    label: 'Philosophie',
    icon: '🏛️',
    color: '#52B788',
    description: 'Conscience, liberté, vérité',
    lessons: [
      {
        id: 'philo-ch1-conscience',
        title: 'La conscience et l\'inconscient',
        videoId: 'dQw4w9WgXcQ',
        pdfUrl: '/content/pdfs/philo-ch1.pdf',
        xpReward: 50,
        quizId: 'philo-ch1',
      },
    ],
  },
  {
    id: 'arabic',
    label: 'Langue Arabe',
    icon: '📖',
    color: '#74C69D',
    description: 'Expression, grammaire, littérature',
    lessons: [
      {
        id: 'arabic-ch1-expression',
        title: 'التعبير والإنشاء',
        videoId: 'dQw4w9WgXcQ',
        pdfUrl: '/content/pdfs/arabic-ch1.pdf',
        xpReward: 50,
        quizId: 'arabic-ch1',
      },
    ],
  },
  {
    id: 'english',
    label: 'Anglais',
    icon: '🌐',
    color: '#B7E4C7',
    description: 'Compréhension, expression, grammar',
    lessons: [
      {
        id: 'english-ch1-reading',
        title: 'Reading Comprehension',
        videoId: 'dQw4w9WgXcQ',
        pdfUrl: '/content/pdfs/english-ch1.pdf',
        xpReward: 50,
        quizId: 'english-ch1',
      },
    ],
  },
]

/* ─── Page ───────────────────────────────────────────────────── */
export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardClient subjects={SUBJECTS} />
    </Suspense>
  )
}

/* ─── Loading skeleton ───────────────────────────────────────── */
function DashboardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header skeleton */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{
          height: 32,
          width: 280,
          background: 'var(--border)',
          borderRadius: 'var(--radius-md)',
          animation: 'pulse 1.5s ease-in-out infinite',
        }} />
        <div style={{
          height: 20,
          width: 200,
          background: 'var(--border)',
          borderRadius: 'var(--radius-md)',
          animation: 'pulse 1.5s ease-in-out infinite',
        }} />
      </div>
      {/* XP card skeleton */}
      <div style={{
        height: 110,
        background: 'var(--border)',
        borderRadius: 'var(--radius-lg)',
        animation: 'pulse 1.5s ease-in-out infinite',
      }} />
      {/* Subject grid skeleton */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '1rem',
      }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{
            height: 180,
            background: 'var(--border)',
            borderRadius: 'var(--radius-lg)',
            animation: 'pulse 1.5s ease-in-out infinite',
            animationDelay: `${i * 0.08}s`,
          }} />
        ))}
      </div>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  )
}