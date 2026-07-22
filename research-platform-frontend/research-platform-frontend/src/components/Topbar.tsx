import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Bell, LogOut, User, ChevronDown, Microscope, FlaskConical } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

export function Topbar({ title, eyebrow }: { title: string; eyebrow?: string }) {
  const [search, setSearch] = useState('')
  const [showMenu, setShowMenu] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const menuRef = useRef<HTMLDivElement>(null)

  /* Close dropdown when clicking outside */
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false)
      }
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/search?q=${encodeURIComponent(search.trim())}`)
      setSearch('')
    }
  }

  const RoleIcon = user?.role === 'scientist' ? FlaskConical : Microscope

  return (
    <header
      className="flex items-center justify-between px-7 py-3.5 bg-paper-raised border-b border-line"
      style={{ boxShadow: '0 1px 0 0 var(--color-line)' }}
    >
      {/* Page title */}
      <div>
        {eyebrow && (
          <div style={{
            fontFamily: 'IBM Plex Mono',
            fontSize: '0.6rem',
            fontWeight: 500,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--color-text-faint)',
            marginBottom: '2px',
          }}>
            {eyebrow}
          </div>
        )}
        <h1 style={{
          fontFamily: 'Inter',
          fontSize: '1.375rem',
          fontWeight: 700,
          letterSpacing: '-0.03em',
          color: 'var(--color-text)',
          lineHeight: 1.2,
        }}>
          {title}
        </h1>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {/* Global search */}
        <form onSubmit={handleSearch}
          className="flex items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2 transition-all focus-within:border-teal"
          style={{ boxShadow: 'var(--shadow-sm)' }}>
          <Search size={13} className="shrink-0 text-text-faint" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ fontFamily: 'Inter', fontSize: '0.8125rem', color: 'var(--color-text)', background: 'transparent', outline: 'none', width: '180px' }}
            placeholder="Search papers…"
          />
          <kbd style={{
            fontFamily: 'IBM Plex Mono',
            fontSize: '0.6rem',
            color: 'var(--color-text-faint)',
            background: 'var(--color-paper-raised)',
            border: '1px solid var(--color-line)',
            borderRadius: '4px',
            padding: '1px 5px',
          }}>↵</kbd>
        </form>

        {/* Notifications */}
        <button
          className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-paper text-text-muted transition-colors hover:border-line-strong hover:text-text"
          style={{ boxShadow: 'var(--shadow-sm)' }}
          aria-label="Notifications"
        >
          <Bell size={15} strokeWidth={1.75} />
          <span
            className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ring-1 ring-paper-raised"
            style={{ background: 'var(--color-rust)' }}
          />
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu((v) => !v)}
            className="flex items-center gap-2 rounded-xl border border-line bg-paper px-2.5 py-1.5 transition-all hover:border-line-strong"
            style={{ boxShadow: 'var(--shadow-sm)' }}
          >
            <div
              className="flex h-6 w-6 items-center justify-center rounded-lg"
              style={{
                background: 'linear-gradient(135deg, #0d7377, #0d1526)',
                fontFamily: 'Inter',
                fontSize: '0.6875rem',
                fontWeight: 700,
                color: '#e0f2f2',
              }}
            >
              {user?.initials ?? 'U'}
            </div>
            <div className="hidden sm:block text-left">
              <div style={{ fontFamily: 'Inter', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1.2 }}>
                {user?.name?.split(' ')[0] ?? 'User'}
              </div>
              <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.6rem', color: 'var(--color-text-faint)', textTransform: 'capitalize' }}>
                {user?.role ?? 'researcher'}
              </div>
            </div>
            <ChevronDown size={13} className="text-text-faint" style={{ transform: showMenu ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }} />
          </button>

          {showMenu && (
            <div
              className="absolute right-0 top-11 z-50 w-60 rounded-xl border border-line bg-paper-raised p-2 animate-fade-in"
              style={{ boxShadow: 'var(--shadow-dropdown)' }}
            >
              {/* Profile summary */}
              <div className="px-3 py-2.5 mb-1 border-b border-line">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, #0d7377, #0d1526)',
                      fontFamily: 'Inter', fontSize: '0.8125rem', fontWeight: 700, color: '#e0f2f2',
                    }}
                  >
                    {user?.initials ?? 'U'}
                  </div>
                  <div className="min-w-0">
                    <div style={{ fontFamily: 'Inter', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user?.name ?? 'User'}
                    </div>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.625rem', color: 'var(--color-text-faint)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user?.email ?? ''}
                    </div>
                  </div>
                </div>
                {user?.organization && (
                  <div
                    className="mt-2 flex items-center gap-1.5 rounded-lg bg-teal-soft px-2.5 py-1"
                  >
                    <RoleIcon size={11} className="text-teal shrink-0" />
                    <span style={{ fontFamily: 'Inter', fontSize: '0.6875rem', fontWeight: 500, color: 'var(--color-teal)' }}>
                      {user.organization}
                    </span>
                  </div>
                )}
              </div>

              {/* Profile item */}
              <button
                onClick={() => { setShowMenu(false) }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 transition-colors hover:bg-line"
              >
                <User size={14} className="text-text-faint" />
                <span style={{ fontFamily: 'Inter', fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                  My Profile
                </span>
                <span
                  className="ml-auto rounded-md px-1.5 py-0.5 capitalize"
                  style={{
                    fontFamily: 'IBM Plex Mono', fontSize: '0.6rem', fontWeight: 500,
                    background: 'var(--color-teal-soft)', color: 'var(--color-teal)',
                  }}
                >
                  {user?.role}
                </span>
              </button>

              {/* Sign out */}
              <button
                onClick={() => { setShowMenu(false); logout(); navigate('/login') }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 transition-colors hover:bg-rust-soft mt-0.5"
              >
                <LogOut size={14} className="text-rust" />
                <span style={{ fontFamily: 'Inter', fontSize: '0.8125rem', color: 'var(--color-rust)' }}>
                  Sign out
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
