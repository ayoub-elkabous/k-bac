/**
 * leaderboard/page.tsx
 * --------------------
 * Leaderboard — ranks students by XP.
 * V1 is local-only: the current user's stats are read from localStorage
 * and displayed alongside seeded mock peers so the board is never empty.
 * When you add a backend (Supabase etc.) in V2, swap getLeaderboardData()
 * with a server fetch and remove the mock peers.
 */

import type { Metadata } from 'next'
import LeaderboardClient from './LeaderboardClient'

export const metadata: Metadata = {
  title: 'Classement',
  description: 'Découvre ton rang parmi les autres étudiants K-Bac et grimpe dans le classement.',
}

export default function LeaderboardPage() {
  return <LeaderboardClient />
}