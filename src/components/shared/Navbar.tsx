'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'

/* ─── Types ─────────────────────────────────────────────────── */
interface NavLink {
  href: string
  label: string
  icon: React.ReactNode
}

/* ─── SVG icon set (inline, no external dep) ────────────────── */
const IconDashboard = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
)

const IconBook = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
)

const IconTrophy = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M6 9H4a2 2 0 0 1-2-2V5h4" />
    <path d="M18 9h2a2 2 0 0 0 2-2V5h-4" />
    <path d="M12 17v4" />
    <path d="M8 21h8" />
    <path d="M6 3h12v9a6 6 0 0 1-12 0V3z" />
  </svg>
)

const IconTimer = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.5 2.5" />
    <path d="M9.5 2.5h5" />
    <path d="M12 2.5V5" />
  </svg>
)

const IconMenu = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
)

const IconClose = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

const IconXP = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"
    aria-hidden="true">
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6L12 2z" />
  </svg>
)

/* ─── Nav links config ───────────────────────────────────────── */
const NAV_LINKS: NavLink[] = [
  { href: '/dashboard',    label: 'Tableau de bord', icon: <IconDashboard /> },
  { href: '/leaderboard',  label: 'Classement',      icon: <IconTrophy /> },
]

/* ─── Logo ───────────────────────────────────────────────────── */
function Logo() {
  return (
    <Link
      href="/dashboard"
      aria-label="K-Bac.ma — Accueil"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        textDecoration: 'none',
        color: 'var(--forest-deep)',
      }}
    >
      {/* Geometric mark */}
      <span
        aria-hidden="true"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 34,
          height: 34,
          background: 'var(--forest-base)',
          borderRadius: 8,
          flexShrink: 0,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M4 4h5v5H4zM11 4h5v5h-5zM4 11h5v5H4zM11 11h5v5h-5z"
            fill="rgba(255,255,255,0.9)" />
          <path d="M4 4h5v5H4z" fill="#fff" opacity="0.6" />
          <path d="M14 14h2v2h-2z" fill="var(--forest-pale)" />
        </svg>
      </span>
      <span
        style={{
          fontSize: '1.1rem',
          fontWeight: 700,
          letterSpacing: '-0.03em',
          lineHeight: 1,
        }}
      >
        K-Bac<span style={{ color: 'var(--forest-mid)' }}>.ma</span>
      </span>
    </Link>
  )
}

/* ─── XP pill (reads from localStorage) ─────────────────────── */
function XPPill() {
  const [xp, setXp] = useState<number>(0)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('kbac_xp')
    setXp(stored ? parseInt(stored, 10) : 0)

    // Listen for XP updates dispatched by the app
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ xp: number }>
      setXp(custom.detail.xp)
    }
    window.addEventListener('kbac:xp-update', handler)
    return () => window.removeEventListener('kbac:xp-update', handler)
  }, [])

  if (!mounted) return null

  return (
    <span className="xp-badge" title={`${xp} XP total`}>
      <IconXP />
      {xp.toLocaleString('fr-MA')} XP
    </span>
  )
}

/* ─── Desktop nav link ───────────────────────────────────────── */
function DesktopNavLink({
  link,
  active,
}: {
  link: NavLink
  active: boolean
}) {
  return (
    <Link
      href={link.href}
      aria-current={active ? 'page' : undefined}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0.4rem 0.75rem',
        borderRadius: 'var(--radius-md)',
        fontSize: '0.875rem',
        fontWeight: active ? 600 : 400,
        color: active ? 'var(--forest-base)' : 'var(--text-muted)',
        background: active ? 'var(--forest-pale)' : 'transparent',
        border: '1px solid',
        borderColor: active ? 'rgba(45,106,79,0.2)' : 'transparent',
        transition: 'all 0.15s ease',
        textDecoration: 'none',
      }}
      onMouseEnter={e => {
        if (!active) {
          const el = e.currentTarget as HTMLAnchorElement
          el.style.background = 'var(--surface-alt)'
          el.style.color = 'var(--text)'
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          const el = e.currentTarget as HTMLAnchorElement
          el.style.background = 'transparent'
          el.style.color = 'var(--text-muted)'
        }
      }}
    >
      {link.icon}
      {link.label}
    </Link>
  )
}

/* ─── Mobile drawer ──────────────────────────────────────────── */
function MobileDrawer({
  open,
  onClose,
  pathname,
  xp,
}: {
  open: boolean
  onClose: () => void
  pathname: string
  xp: number
}) {
  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  // Lock body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(13, 27, 20, 0.45)',
          zIndex: 9998,
          backdropFilter: 'blur(2px)',
        }}
      />

      {/* Drawer panel */}
      <nav
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navigation"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(320px, 85vw)',
          background: 'var(--surface)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-4px 0 24px rgba(27,67,50,0.15)',
          animation: 'slideDown 0.22s ease forwards',
        }}
      >
        {/* Drawer header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <Logo />
          <button
            onClick={onClose}
            aria-label="Fermer le menu"
            className="btn btn-ghost"
            style={{ padding: '0.4rem', minWidth: 36 }}
          >
            <IconClose />
          </button>
        </div>

        {/* XP display in drawer */}
        <div
          style={{
            padding: '1rem 1.25rem 0.5rem',
          }}
        >
          <span className="xp-badge" style={{ fontSize: '0.9rem', padding: '0.35rem 0.85rem' }}>
            <IconXP />
            {xp.toLocaleString('fr-MA')} XP
          </span>
        </div>

        {/* Nav links */}
        <ul
          role="list"
          style={{
            listStyle: 'none',
            padding: '0.75rem 0.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
            flex: 1,
          }}
        >
          {NAV_LINKS.map(link => {
            const active = pathname === link.href || pathname.startsWith(link.href + '/')
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onClose}
                  aria-current={active ? 'page' : undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.9375rem',
                    fontWeight: active ? 600 : 400,
                    color: active ? 'var(--forest-base)' : 'var(--text)',
                    background: active ? 'var(--forest-pale)' : 'transparent',
                    textDecoration: 'none',
                    transition: 'background 0.15s ease',
                  }}
                >
                  {link.icon}
                  {link.label}
                </Link>
              </li>
            )
          })}

          {/* Separator */}
          <li aria-hidden="true" style={{ height: 1, background: 'var(--border)', margin: '0.5rem 0' }} />

          {/* Pomodoro timer link */}
          <li>
            <Link
              href="/dashboard#pomodoro"
              onClick={onClose}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9375rem',
                fontWeight: 400,
                color: 'var(--text)',
                textDecoration: 'none',
                transition: 'background 0.15s ease',
              }}
            >
              <IconTimer />
              Minuteur Pomodoro
            </Link>
          </li>
        </ul>

        {/* Footer branding */}
        <div
          style={{
            padding: '1rem 1.25rem',
            borderTop: '1px solid var(--border)',
            color: 'var(--text-faint)',
            fontSize: '0.75rem',
            textAlign: 'center',
          }}
        >
          K-Bac.ma — Bonne révision 🌿
        </div>
      </nav>
    </>
  )
}

/* ─── Main Navbar component ──────────────────────────────────── */
export default function Navbar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [xp, setXp] = useState(0)
  const navRef = useRef<HTMLElement>(null)

  // Elevate navbar on scroll
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  // Sync XP
  useEffect(() => {
    const stored = localStorage.getItem('kbac_xp')
    setXp(stored ? parseInt(stored, 10) : 0)

    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ xp: number }>
      setXp(custom.detail.xp)
    }
    window.addEventListener('kbac:xp-update', handler)
    return () => window.removeEventListener('kbac:xp-update', handler)
  }, [])

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <>
      <header
        ref={navRef}
        role="banner"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 'var(--nav-h)',
          zIndex: 1000,
          background: scrolled
            ? 'rgba(240, 250, 244, 0.92)'
            : 'var(--bg)',
          backdropFilter: scrolled ? 'blur(10px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(10px)' : 'none',
          borderBottom: '1px solid',
          borderBottomColor: scrolled ? 'var(--border-mid)' : 'var(--border)',
          transition: 'background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
          boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            height: '100%',
            padding: '0 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          {/* Left: Logo */}
          <Logo />

          {/* Center: Desktop nav links */}
          <nav
            aria-label="Navigation principale"
            className="hide-mobile"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
            }}
          >
            {NAV_LINKS.map(link => {
              const active =
                pathname === link.href ||
                pathname.startsWith(link.href + '/')
              return (
                <DesktopNavLink key={link.href} link={link} active={active} />
              )
            })}
          </nav>

          {/* Right: XP + mobile burger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* XP pill — desktop only */}
            <span className="hide-mobile">
              <XPPill />
            </span>

            {/* Focus Lab CTA — desktop only */}
            <Link
              href="/dashboard"
              className="btn btn-primary hide-mobile"
              style={{ fontSize: '0.8125rem', padding: '0.4rem 0.9rem' }}
            >
              <IconBook />
              Mes cours
            </Link>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(prev => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-drawer"
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="btn btn-ghost hide-desktop"
              style={{ padding: '0.4rem', minWidth: 38 }}
            >
              {mobileOpen ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer (portal-equivalent, rendered at body level via z-index) */}
      <MobileDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
        xp={xp}
      />
    </>
  )
}