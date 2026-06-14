'use client'

import { useState, useId } from 'react'
import Image from 'next/image'

/* ─── Types ──────────────────────────────────────────────────── */
interface VideoPlayerProps {
  videoId: string
  title:  string
}

/* ─── Play button overlay ────────────────────────────────────── */
function PlayOverlay({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Lancer la vidéo"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(13, 27, 20, 0.35)',
      }} />

      <span
        style={{
          position: 'relative',
          zIndex: 1,
          width: 72,
          height: 72,
          borderRadius: '50%',
          background: 'var(--forest-base)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(27,67,50,0.45)',
        }}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff" style={{ marginLeft: 3 }} aria-hidden="true">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
      </span>
    </button>
  )
}

/* ─── Main component ─────────────────────────────────────────── */
export default function VideoPlayer({ videoId, title }: VideoPlayerProps) {
  const [activated, setActivated] = useState(false)
  const titleId = useId()

  const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
  const iframeSrc = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`

  return (
    <section aria-labelledby={titleId}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <h2 id={titleId} style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          Cours vidéo
        </h2>
        
        {/* تم تصحيح وسم الرابط هنا */}
        <a
          href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
        >
          YouTube
        </a>
      </div>

      <div style={{
        position: 'relative',
        width: '100%',
        paddingTop: '56.25%',
        background: '#0D1B14',
        borderRadius: '8px',
        overflow: 'hidden',
      }}>
        {activated ? (
          <iframe
            src={iframeSrc}
            title={title}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
          />
        ) : (
          <>
            <Image
              src={thumbnailUrl}
              alt={`Aperçu de la vidéo : ${title}`}
              fill
              sizes="100vw"
              style={{ objectFit: 'cover' }}
              unoptimized
            />
            <PlayOverlay onClick={() => setActivated(true)} />
          </>
        )}
      </div>
    </section>
  )
}