/**
 * LeaderboardClient.tsx
 * ---------------------
 * Full leaderboard UI. Reads the local user's XP from localStorage,
 * merges it with seeded mock peers, sorts descending by XP,
 * and renders the ranked list with podium, stats, and subject filters.
 */

'use client'

import { useEffect, useState, useMemo } from 'react'
import Link                              from 'next/link'
import { getCurrentXPState, levelLabel, type XPState } from '@/lib/xp'
import { getCompletedLessons }           from '@/lib/progress'

/* ─── Types ──────────────────────────────────────────────────── */
interface LeaderboardEntry {
  id:          string
  name:        string
  avatar:      string   // initials
  xp:          number
  level:       number
  completed:   number
  isCurrentUser: boolean
  badge?:      string   // optional achievement badge emoji
}

/* ─── Mock peer data ─────────────────────────────────────────── */
// These give the leaderboard context so it never looks empty.
// Replace with real DB rows in V2.
const MOCK_PEERS: Omit<LeaderboardEntry, 'isCurrentUser'>[] = [
  { id: 'p1',  name: 'Yasmine B.',   avatar: 'YB', xp: 2340, level: 15, completed: 42, badge: '🏆' },
  { id: 'p2',  name: 'Amine K.',     avatar: 'AK', xp: 2100, level: 14, completed: 38, badge: '⭐' },
  { id: 'p3',  name: 'Salma R.',     avatar: 'SR', xp: 1850, level: 12, completed: 33 },
  { id: 'p4',  name: 'Omar T.',      avatar: 'OT', xp: 1620, level: 10, completed: 29 },
  { id: 'p5',  name: 'Nadia M.',     avatar: 'NM', xp: 1430, level: 9,  completed: 26, badge: '🔥' },
  { id: 'p6',  name: 'Karim D.',     avatar: 'KD', xp: 1280, level: 8,  completed: 23 },
  { id: 'p7',  name: 'Fatima Z.',    avatar: 'FZ', xp: 1100, level: 7,  completed: 20 },
  { id: 'p8',  name: 'Mehdi A.',     avatar: 'MA', xp: 960,  level: 6,  completed: 17 },
  { id: 'p9',  name: 'Houda S.',     avatar: 'HS', xp: 810,  level: 5,  completed: 14 },
  { id: 'p10', name: 'Youssef L.',   avatar: 'YL', xp: 650,  level: 4,  completed: 11 },
  { id: 'p11', name: 'Rim C.',       avatar: 'RC', xp: 490,  level: 3,  completed:  8 },
  { id: 'p12', name: 'Bilal N.',     avatar: 'BN', xp: 310,  level: 2,  completed:  5 },
]

/* ─── Rank medal ─────────────────────────────────────────────── */
function rankDisplay(rank: number): {
  content: string | number
  color:   string
  bg:      string
  border:  string
  isMedal: boolean
} {
  if (rank === 1) return { content: '🥇', color: '#B7860B', bg: '#FFFBEB', border: '#F6D860', isMedal: true }
  if (rank === 2) return { content: '🥈', color: '#6B7280', bg: '#F9FAFB', border: '#D1D5DB', isMedia: true, isMedia2: true } as any
  if (rank === 3) return { content: '🥉', color: '#92400E', bg: '#FFF7ED', border: '#FBD5A5', isMedia3: true } as any
  return { content: rank, color: 'var(--text-faint)', bg: 'var(--surface-alt)', border: 'var(--border)', isMedal: false }
}

/* ─── Avatar circle ──────────────────────────────────────────── */
function Avatar({
  initials,
  isCurrentUser,
  size = 44,
}: {
  initials:      string
  isCurrentUser: boolean
  size?:         number
}) {
  return (
    <div style={{
      width:          size,
      height:         size,
      borderRadius:   '50%',
      background:     isCurrentUser
        ? 'linear-gradient(135deg, var(--forest-base), var(--forest-mid))'
        : 'var(--surface-alt)',
      border:         isCurrentUser
        ? '2px solid var(--forest-light)'
        : '1px solid var(--border)',
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      fontSize:       size > 40 ? '0.875rem' : '0.7rem',
      fontWeight:     700,
      color:          isCurrentUser ? '#fff' : 'var(--text-muted)',
      flexShrink:     0,
      boxShadow:      isCurrentUser ? '0 0 0 3px var(--forest-pale)' : 'none',
    }}>
      {initials}
    </div>
  )
}

/* ─── Podium (top 3) ─────────────────────────────────────────── */
function Podium({ entries }: { entries: LeaderboardEntry[] }) {
  const top3 = entries.slice(0, 3)
  if (top3.length < 1) return null

  // Reorder for visual podium: 2nd | 1st | 3rd
  const order = [top3[1], top3[0], top3[2]].filter(Boolean)
  const heights = [100, 130, 80]                // bar heights px
  const heightMap: Record<string, number> = {
    [top3[0]?.id]: 130,
    [top3[1]?.id]: 100,
    [top3[2]?.id]: 80,
  }

  return (
    <div style={{
      display:        'flex',
      alignItems:     'flex-end',
      justifyContent: 'center',
      gap:            '0.75rem',
      padding:        '1.5rem 1rem 0',
    }}>
      {order.map((entry, i) => {
        if (!entry) return <div key={i} style={{ flex: 1 }} />
        const rank   = entries.findIndex(e => e.id === entry.id) + 1
        const barH   = heightMap[entry.id] ?? 80
        const isFirst = rank === 1

        return (
          <div
            key={entry.id}
            style={{
              flex:           1,
              display:        'flex',
              flexDirection:  'column',
              alignItems:     'center',
              gap:            '0.5rem',
              maxWidth:       140,
              animation:      'fadeIn 0.4s ease forwards',
              animationDelay: `${i * 0.1}s`,
              opacity:        0,
            }}
          >
            {/* Badge */}
            {entry.badge && (
              <span style={{ fontSize: '1.25rem', lineHeight: 1 }} aria-hidden="true">
                {entry.badge}
              </span>
            )}

            {/* Avatar */}
            <Avatar initials={entry.avatar} isCurrentUser={entry.isCurrentUser} size={isFirst ? 52 : 44} />

            {/* Name */}
            <p style={{
              margin:       0,
              fontSize:     '0.75rem',
              fontWeight:   entry.isCurrentUser ? 700 : 600,
              color:        entry.isCurrentUser ? 'var(--forest-base)' : 'var(--text)',
              textAlign:    'center',
              maxWidth:     '100%',
              overflow:     'hidden',
              textOverflow: 'ellipsis',
              whiteSpace:   'nowrap',
            }}>
              {entry.isCurrentUser ? 'Toi' : entry.name}
            </p>

            {/* XP */}
            <p style={{
              margin:     0,
              fontSize:   '0.6875rem',
              color:      'var(--text-muted)',
              fontWeight: 600,
            }}>
              {entry.xp.toLocaleString('fr-MA')} XP
            </p>

            {/* Podium bar */}
            <div style={{
              width:          '100%',
              height:         barH,
              borderRadius:   '8px 8px 0 0',
              background:     isFirst
                ? 'linear-gradient(180deg, var(--forest-base), var(--forest-deep))'
                : 'linear-gradient(180deg, var(--forest-mid), var(--forest-base))',
              opacity:        isFirst ? 1 : 0.7,
              display:        'flex',
              alignItems:     'flex-start',
              justifyContent: 'center',
              paddingTop:     '0.5rem',
            }}>
              <span style={{
                fontSize:   '1.125rem',
                fontWeight: 800,
                color:      'rgba(255,255,255,0.9)',
              }}>
                {rank === 1 ? '1st' : rank === 2 ? '2nd' : '3rd'}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ─── Single leaderboard row ─────────────────────────────────── */
function LeaderboardRow({
  entry,
  rank,
  index,
}: {
  entry: LeaderboardEntry
  rank:  number
  index: number
}) {
  const medal = rankDisplay(rank)

  return (
    <div
      style={{
        display:        'flex',
        alignItems:     'center',
        gap:            '0.875rem',
        padding:        '0.875rem 1.125rem',
        background:     entry.isCurrentUser ? 'var(--forest-pale)' : 'var(--surface)',
        border:         `1px solid ${entry.isCurrentUser ? 'rgba(45,106,79,0.3)' : 'var(--border)'}`,
        borderRadius:   'var(--radius-md)',
        transition:     'box-shadow 0.15s ease, transform 0.15s ease',
        animation:      'fadeIn 0.3s ease forwards',
        animationDelay: `${Math.min(index * 0.04, 0.4)}s`,
        opacity:        0,
        position:       'relative',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.boxShadow = 'var(--shadow-sm)'
        el.style.transform  = 'translateX(2px)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.boxShadow = ''
        el.style.transform  = ''
      }}
    >
      {/* Rank */}
      <div style={{
        width:          36,
        height:         36,
        borderRadius:   '50%',
        background:     rank <= 3 ? 'transparent' : medal.bg,
        border:         `1px solid ${medal.border}`,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        fontSize:       rank <= 3 ? '1.25rem' : '0.8125rem',
        fontWeight:     700,
        color:          medal.color,
        flexShrink:     0,
      }}>
        {rank <= 3 ? medal.content : rank}
      </div>

      {/* Avatar */}
      <Avatar initials={entry.avatar} isCurrentUser={entry.isCurrentUser} size={40} />

      {/* Name + level */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <p style={{
            margin:       0,
            fontSize:     '0.9rem',
            fontWeight:   entry.isCurrentUser ? 700 : 500,
            color:        entry.isCurrentUser ? 'var(--forest-base)' : 'var(--text)',
            overflow:     'hidden',
            textOverflow: 'ellipsis',
            whiteSpace:   'nowrap',
          }}>
            {entry.isCurrentUser ? 'Toi' : entry.name}
          </p>
          {entry.badge && (
            <span style={{ fontSize: '0.875rem', lineHeight: 1 }} aria-hidden="true">
              {entry.badge}
            </span>
          )}
          {entry.isCurrentUser && (
            <span style={{
              fontSize:    '0.65rem',
              fontWeight:  700,
              color:       'var(--forest-base)',
              background:  'rgba(45,106,79,0.12)',
              padding:     '0.1rem 0.45rem',
              borderRadius: 99,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}>
              Toi
            </span>
          )}
        </div>
        <p style={{
          margin:     0,
          fontSize:   '0.75rem',
          color:      'var(--text-muted)',
          marginTop:  '0.1rem',
        }}>
          Niv. {entry.level} · {levelLabel(entry.level)} · {entry.completed} leçons
        </p>
      </div>

      {/* XP */}
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <p style={{
          margin:     0,
          fontSize:   '1rem',
          fontWeight: 800,
          color:      entry.isCurrentUser ? 'var(--forest-base)' : 'var(--text)',
          fontVariantNumeric: 'tabular-nums',
          letterSpacing: '-0.02em',
        }}>
          {entry.xp.toLocaleString('fr-MA')}
        </p>
        <p style={{
          margin:    0,
          fontSize:  '0.6875rem',
          color:     'var(--text-faint)',
          fontWeight: 500,
        }}>
          XP
        </p>
      </div>
    </div>
  )
}

/* ─── Stats banner ───────────────────────────────────────────── */
function StatsBanner({
  userRank,
  totalPlayers,
  userXP,
  userLevel,
}: {
  userRank:     number
  totalPlayers: number
  userXP:       number
  userLevel:    number
}) {
  const topPct = Math.round((1 - (userRank - 1) / totalPlayers) * 100)

  const stats = [
    { label: 'Ton rang',     value: `#${userRank}`,                      color: 'var(--forest-base)' },
    { label: 'Top',          value: `${topPct}%`,                         color: 'var(--forest-mid)'  },
    { label: 'Ton XP',       value: userXP.toLocaleString('fr-MA'),       color: 'var(--forest-deep)' },
    { label: 'Ton niveau',   value: `Niv. ${userLevel}`,                  color: 'var(--forest-base)' },
  ]

  return (
    <div style={{
      display:             'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap:                 '0.75rem',
    }}>
      {stats.map(stat => (
        <div key={stat.label} style={{
          background:   'var(--surface)',
          border:       '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding:      '0.875rem 1rem',
          display:      'flex',
          flexDirection: 'column',
          gap:          '0.2rem',
        }}>
          <span style={{
            fontSize:      '1.375rem',
            fontWeight:    800,
            color:         stat.color,
            letterSpacing: '-0.02em',
            lineHeight:    1,
          }}>
            {stat.value}
          </span>
          <span style={{
            fontSize:      '0.75rem',
            color:         'var(--text-muted)',
            fontWeight:    500,
          }}>
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ─── Empty state ────────────────────────────────────────────── */
function EmptyState() {
  return (
    <div style={{
      display:        'flex',
      flexDirection:  'column',
      alignItems:     'center',
      gap:            '1rem',
      padding:        '3rem 1rem',
      textAlign:      'center',
      color:          'var(--text-muted)',
    }}>
      <span style={{ fontSize: '2.5rem' }} aria-hidden="true">🔍</span>
      <p style={{ margin: 0, fontWeight: 600, color: 'var(--text)' }}>
        Aucun résultat
      </p>
      <p style={{ margin: 0, fontSize: '0.875rem' }}>
        Essaie un autre filtre ou commence des leçons pour apparaître ici.
      </p>
    </div>
  )
}

/* ─── Filter tabs ────────────────────────────────────────────── */
type SortKey = 'xp' | 'level' | 'completed'

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'xp',        label: 'Par XP' },
  { key: 'level',     label: 'Par niveau' },
  { key: 'completed', label: 'Par leçons' },
]

/* ─── XP gap indicator ───────────────────────────────────────── */
function XPGapRow({
  gapXP,
  aboveName,
}: {
  gapXP:     number
  aboveName: string
}) {
  return (
    <div style={{
      display:        'flex',
      alignItems:     'center',
      gap:            '0.5rem',
      padding:        '0.35rem 1rem',
      justifyContent: 'center',
    }}>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      <span style={{
        fontSize:   '0.7rem',
        color:      'var(--text-faint)',
        fontWeight: 500,
        whiteSpace: 'nowrap',
      }}>
        encore {gapXP.toLocaleString('fr-MA')} XP pour dépasser {aboveName}
      </span>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </div>
  )
}

/* ─── Main component ─────────────────────────────────────────── */
export default function LeaderboardClient() {
  const [xpState, setXpState]         = useState<XPState | null>(null)
  const [completedCount, setCompleted] = useState(0)
  const [mounted, setMounted]          = useState(false)
  const [sortKey, setSortKey]          = useState<SortKey>('xp')
  const [showAll, setShowAll]          = useState(false)

  /* Load user data */
  useEffect(() => {
    setMounted(true)
    const loadData = () => {
      setXpState(getCurrentXPState())
      setCompleted(getCompletedLessons().length)
    }
    loadData()
    window.addEventListener('kbac:xp-update',       loadData as EventListener)
    window.addEventListener('kbac:lesson-complete',  loadData as EventListener)
    return () => {
      window.removeEventListener('kbac:xp-update',       loadData as EventListener)
      window.removeEventListener('kbac:lesson-complete',  loadData as EventListener)
    }
  }, [])

  /* Build merged leaderboard */
  const allEntries = useMemo((): LeaderboardEntry[] => {
    const userEntry: LeaderboardEntry = {
      id:            'current-user',
      name:          'Toi',
      avatar:        'MOI',
      xp:            xpState?.total      ?? 0,
      level:         xpState?.level      ?? 1,
      completed:     completedCount,
      isCurrentUser: true,
      badge:         xpState && xpState.total >= 1000 ? '🌟' : undefined,
    }

    const peers: LeaderboardEntry[] = MOCK_PEERS.map(p => ({
      ...p,
      isCurrentUser: false,
    }))

    const sortFn = (a: LeaderboardEntry, b: LeaderboardEntry) => {
      if (sortKey === 'xp')        return b.xp        - a.xp
      if (sortKey === 'level')     return b.level     - a.level
      if (sortKey === 'completed') return b.completed - a.completed
      return 0
    }

    return [...peers, userEntry].sort(sortFn)
  }, [xpState, completedCount, sortKey])

  /* Find current user rank */
  const userRank     = allEntries.findIndex(e => e.isCurrentUser) + 1
  const userEntry    = allEntries.find(e => e.isCurrentUser)
  const entryAbove   = userRank > 1 ? allEntries[userRank - 2] : null
  const xpGap        = entryAbove && userEntry
    ? Math.max(0, entryAbove.xp - userEntry.xp)
    : 0

  /* Slice for display */
  const INITIAL_SHOW  = 10
  const visibleEntries = showAll ? allEntries : allEntries.slice(0, INITIAL_SHOW)
  const userVisible    = visibleEntries.some(e => e.isCurrentUser)

  if (!mounted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 680, margin: '0 auto' }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} style={{
            height:           64,
            background:       'var(--border)',
            borderRadius:     'var(--radius-md)',
            opacity:          1 - i * 0.08,
            animation:        'pulse 1.5s ease-in-out infinite',
            animationDelay:   `${i * 0.07}s`,
          }} />
        ))}
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div style={{
      display:       'flex',
      flexDirection: 'column',
      gap:           '2rem',
      maxWidth:      680,
      margin:        '0 auto',
    }}>

      {/* ── Page header ── */}
      <header>
        <p style={{
          margin:          '0 0 0.3rem',
          fontSize:        '0.8125rem',
          fontWeight:      500,
          color:           'var(--forest-mid)',
          textTransform:   'uppercase',
          letterSpacing:   '0.08em',
        }}>
          Classement général
        </p>
        <h1 style={{
          margin:        '0 0 0.5rem',
          fontSize:      'clamp(1.5rem, 4vw, 2rem)',
          fontWeight:    700,
          color:         'var(--forest-deep)',
          letterSpacing: '-0.025em',
        }}>
          Tableau des scores
        </h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
          {allEntries.length} étudiants · mis à jour en temps réel
        </p>
      </header>

      {/* ── Your stats banner ── */}
      {xpState && (
        <StatsBanner
          userRank={userRank}
          totalPlayers={allEntries.length}
          userXP={xpState.total}
          userLevel={xpState.level}
        />
      )}

      {/* ── Podium ── */}
      <section aria-labelledby="podium-heading">
        <h2 id="podium-heading" className="sr-only">Podium — top 3</h2>
        <div className="card" style={{ overflow: 'hidden' }}>
          <Podium entries={allEntries} />
          {/* Base bar */}
          <div style={{
            height:     16,
            background: 'linear-gradient(180deg, var(--forest-base), var(--forest-deep))',
            marginTop:  0,
          }} />
        </div>
      </section>

      {/* ── Sort tabs ── */}
      <div style={{
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'space-between',
        gap:             '0.75rem',
        flexWrap:        'wrap',
      }}>
        <h2 style={{
          margin:   0,
          fontSize: '1rem',
          fontWeight: 600,
          color:    'var(--text)',
        }}>
          Classement complet
        </h2>

        {/* Sort pills */}
        <div style={{
          display:     'flex',
          gap:         '0.35rem',
          background:  'var(--bg)',
          borderRadius: 99,
          padding:     '0.25rem',
          border:      '1px solid var(--border)',
        }}>
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.key}
              onClick={() => setSortKey(opt.key)}
              aria-pressed={sortKey === opt.key}
              style={{
                padding:      '0.3rem 0.75rem',
                borderRadius: 99,
                border:       'none',
                background:   sortKey === opt.key ? 'var(--forest-base)' : 'transparent',
                color:        sortKey === opt.key ? '#fff' : 'var(--text-muted)',
                fontSize:     '0.75rem',
                fontWeight:   sortKey === opt.key ? 700 : 500,
                cursor:       'pointer',
                transition:   'all 0.15s ease',
                whiteSpace:   'nowrap',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Leaderboard rows ── */}
      {allEntries.length === 0 ? (
        <EmptyState />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {visibleEntries.map((entry, i) => {
            const rank        = allEntries.findIndex(e => e.id === entry.id) + 1
            const isUserRow   = entry.isCurrentUser
            const prevEntry   = allEntries[rank - 2]
            const showGap     = isUserRow && !entry.isCurrentUser === false
              && xpGap > 0
              && rank > 1
              && userVisible

            return (
              <div key={entry.id}>
                {/* Gap hint row — shown directly above the user's row */}
                {isUserRow && xpGap > 0 && rank > 1 && (
                  <XPGapRow
                    gapXP={xpGap}
                    aboveName={prevEntry?.name ?? 'l\'étudiant précédent'}
                  />
                )}
                <LeaderboardRow entry={entry} rank={rank} index={i} />
              </div>
            )
          })}

          {/* If user is beyond the fold and not shown, append their row */}
          {!userVisible && userEntry && (
            <>
              <div style={{
                display:        'flex',
                alignItems:     'center',
                gap:            '0.5rem',
                padding:        '0.35rem 0',
                justifyContent: 'center',
              }}>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-faint)', fontWeight: 500 }}>
                  ···
                </span>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              </div>
              {xpGap > 0 && entryAbove && (
                <XPGapRow
                  gapXP={xpGap}
                  aboveName={entryAbove.name}
                />
              )}
              <LeaderboardRow entry={userEntry} rank={userRank} index={99} />
            </>
          )}
        </div>
      )}

      {/* ── Show more / less ── */}
      {allEntries.length > INITIAL_SHOW && (
        <button
          onClick={() => setShowAll(s => !s)}
          className="btn btn-ghost"
          style={{
            alignSelf:      'center',
            gap:            '0.4rem',
            padding:        '0.6rem 1.5rem',
          }}
        >
          {showAll ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true">
                <polyline points="18 15 12 9 6 15" />
              </svg>
              Voir moins
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true">
                <polyline points="6 9 12 15 18 9" />
              </svg>
              Voir les {allEntries.length - INITIAL_SHOW} autres
            </>
          )}
        </button>
      )}

      {/* ── How XP is earned ── */}
      <section
        aria-labelledby="xp-info-heading"
        className="card-padded"
        style={{ background: 'var(--forest-mist)', border: '1px solid rgba(45,106,79,0.15)' }}
      >
        <h2
          id="xp-info-heading"
          style={{
            margin:    '0 0 1rem',
            fontSize:  '0.9375rem',
            fontWeight: 600,
            color:     'var(--forest-deep)',
          }}
        >
          Comment gagner des XP ?
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {[
            { action: 'Terminer une leçon',        xp: '+50 XP',  icon: '🎬' },
            { action: 'Réussir un quiz',            xp: '+30 XP',  icon: '✅' },
            { action: 'Bonne réponse au quiz',      xp: '+5 XP',   icon: '💡' },
            { action: 'Score parfait au quiz',      xp: '+20 XP',  icon: '🏆' },
            { action: 'Séance d\'étude quotidienne', xp: '+15 XP', icon: '🔥' },
          ].map(row => (
            <div
              key={row.action}
              style={{
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'space-between',
                gap:            '0.75rem',
              }}
            >
              <span style={{
                display:    'flex',
                alignItems: 'center',
                gap:        '0.5rem',
                fontSize:   '0.875rem',
                color:      'var(--text)',
              }}>
                <span aria-hidden="true">{row.icon}</span>
                {row.action}
              </span>
              <span style={{
                fontSize:   '0.8125rem',
                fontWeight: 700,
                color:      'var(--forest-base)',
                background: 'var(--forest-pale)',
                padding:    '0.15rem 0.55rem',
                borderRadius: 99,
                flexShrink: 0,
              }}>
                {row.xp}
              </span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <Link
          href="/dashboard"
          className="btn btn-primary"
          style={{
            marginTop:       '1.25rem',
            width:           '100%',
            justifyContent:  'center',
            padding:         '0.75rem',
          }}
        >
          Gagner des XP maintenant
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
      </section>

    </div>
  )
}