'use client'

import { useState, useRef, useCallback, useId } from 'react'

/* ─── Types ──────────────────────────────────────────────────── */
interface PDFViewerProps {
  pdfUrl: string
  title:  string
}

/* ─── Constants ──────────────────────────────────────────────── */
const MIN_HEIGHT = 300
const MAX_HEIGHT = 900
const DEFAULT_HEIGHT = 500

/* ─── Drag-to-resize handle ──────────────────────────────────── */
function ResizeHandle({ onDrag }: { onDrag: (delta: number) => void }) {
  const dragging = useRef(false)
  const lastY    = useRef(0)

  const onMouseDown = (e: React.MouseEvent) => {
    dragging.current = true
    lastY.current    = e.clientY
    document.body.style.userSelect = 'none'
    document.body.style.cursor     = 'ns-resize'

    const onMove = (ev: MouseEvent) => {
      if (!dragging.current) return
      onDrag(ev.clientY - lastY.current)
      lastY.current = ev.clientY
    }
    const onUp = () => {
      dragging.current = false
      document.body.style.userSelect = ''
      document.body.style.cursor     = ''
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  const onTouchStart = (e: React.TouchEvent) => {
    dragging.current = true
    lastY.current    = e.touches[0].clientY

    const onMove = (ev: TouchEvent) => {
      if (!dragging.current) return
      onDrag(ev.touches[0].clientY - lastY.current)
      lastY.current = ev.touches[0].clientY
    }
    const onEnd = () => {
      dragging.current = false
      document.removeEventListener('touchmove', onMove)
      document.removeEventListener('touchend', onEnd)
    }
    document.addEventListener('touchmove', onMove, { passive: true })
    document.addEventListener('touchend', onEnd)
  }

  return (
    <div
      role="separator"
      aria-label="Redimensionner la visionneuse PDF"
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      style={{
        height: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'ns-resize',
        background: 'var(--bg)',
        borderTop: '1px solid var(--border)',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      <span style={{
        width: 36,
        height: 3,
        borderRadius: 99,
        background: 'var(--border-mid)',
      }} />
    </div>
  )
}

/* ─── Main component ────────────────────────────────────────── */
export default function PDFViewer({ pdfUrl, title }: PDFViewerProps) {
  const [expanded, setExpanded]     = useState(false)
  const [iframeReady, setIframeReady] = useState(false)
  const [height, setHeight]         = useState(DEFAULT_HEIGHT)
  const [iframeError, setIframeError] = useState(false)
  const sectionId                   = useId()
  const headingId                   = useId()

  const handleDrag = useCallback((delta: number) => {
    setHeight(h => Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, h + delta)))
  }, [])

  const embedUrl = pdfUrl.startsWith('/')
    ? pdfUrl
    : `https://docs.google.com/viewer?url=${encodeURIComponent(pdfUrl)}&embedded=true`

  return (
    <section aria-labelledby={headingId} id={sectionId}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        marginBottom: '0.75rem',
      }}>
        <h2
          id={headingId}
          style={{
            fontSize: '1rem',
            fontWeight: 600,
            color: 'var(--text)',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            background: 'var(--forest-pale)',
            borderRadius: '5px',
            flexShrink: 0,
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="var(--forest-base)" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </span>
          Fiche de formules
        </h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          <a
            href={pdfUrl}
            download
            className="btn btn-ghost"
            style={{ fontSize: '0.8125rem', padding: '0.375rem 0.75rem', gap: '0.35rem', display: 'flex', alignItems: 'center' }}
            aria-label={`Télécharger : ${title}`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Télécharger
          </a>

          <button
            onClick={() => setExpanded(e => !e)}
            aria-expanded={expanded}
            aria-controls={sectionId}
            className="btn btn-outline"
            style={{ fontSize: '0.8125rem', padding: '0.375rem 0.75rem', gap: '0.35rem', display: 'flex', alignItems: 'center' }}
          >
            {expanded ? "Fermer" : "Ouvrir la fiche"}
          </button>
        </div>
      </div>

      {expanded && (
        <div style={{ border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden', background: 'var(--surface)' }}>
          {iframeError && (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <p>Impossible d'afficher la fiche.</p>
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Ouvrir dans un nouvel onglet
              </a>
            </div>
          )}

          <iframe
            src={embedUrl}
            title={title}
            loading="lazy"
            onLoad={() => setIframeReady(true)}
            onError={() => setIframeError(true)}
            style={{ width: '100%', height: height, border: 'none' }}
          />
          {iframeReady && <ResizeHandle onDrag={handleDrag} />}
        </div>
      )}
    </section>
  )
}