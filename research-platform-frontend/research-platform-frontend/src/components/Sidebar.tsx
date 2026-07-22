import { NavLink } from 'react-router-dom'
import {
  LayoutGrid, Search, MessageSquareText, Share2, FileStack,
  GitCompareArrows, Sparkles, ChartColumn, Clock, Bot,
  Upload, Microscope, FlaskConical, Network, Activity,
  BookOpen, TestTube, BrainCircuit,
} from 'lucide-react'
import clsx from 'clsx'
import { useAuth } from '@/context/AuthContext'

// ── Researcher nav — search, read, analyse, hypothesise ──────────────────
const RESEARCHER_NAV = [
  {
    label: 'Workspace',
    items: [
      { to: '/',       label: 'My Dashboard',     icon: LayoutGrid,       end: true },
      { to: '/search', label: 'Search Papers',     icon: Search },
      { to: '/copilot',label: 'Research Copilot',  icon: MessageSquareText },
    ],
  },
  {
    label: 'Analyse',
    items: [
      { to: '/literature-review', label: 'Literature Review', icon: BookOpen },
      { to: '/contradictions',    label: 'Contradictions',    icon: GitCompareArrows },
      { to: '/hypotheses',        label: 'Hypotheses',        icon: Sparkles },
      { to: '/knowledge-graph',   label: 'Knowledge Graph',   icon: Share2 },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/analytics', label: 'Analytics',     icon: ChartColumn },
      { to: '/timeline',  label: 'Timeline',      icon: Clock },
    ],
  },
]

// ── Scientist nav — upload, experiment, build, run agents ────────────────
const SCIENTIST_NAV = [
  {
    label: 'Lab',
    items: [
      { to: '/',          label: 'Lab Dashboard',   icon: FlaskConical,    end: true },
      { to: '/upload',    label: 'Upload Research',  icon: Upload },
      { to: '/copilot',   label: 'AI Assistant',     icon: BrainCircuit },
    ],
  },
  {
    label: 'Explore',
    items: [
      { to: '/knowledge-graph',   label: 'Knowledge Graph',  icon: Network },
      { to: '/contradictions',    label: 'Contradiction Lab', icon: GitCompareArrows },
      { to: '/hypotheses',        label: 'Hypothesis Engine', icon: TestTube },
      { to: '/literature-review', label: 'Literature Review', icon: FileStack },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { to: '/agent',     label: 'Research Agent',  icon: Bot },
      { to: '/analytics', label: 'Lab Analytics',   icon: Activity },
      { to: '/timeline',  label: 'Discovery Timeline', icon: Clock },
    ],
  },
]

function RoleTag({ role }: { role: 'researcher' | 'scientist' }) {
  return (
    <div
      className="mt-2 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5"
      style={{
        background: role === 'researcher' ? 'rgba(13,115,119,0.18)' : 'rgba(146,96,10,0.18)',
      }}
    >
      {role === 'researcher'
        ? <Microscope size={12} style={{ color: '#1a9987', flexShrink: 0 }}/>
        : <FlaskConical size={12} style={{ color: '#c8870e', flexShrink: 0 }}/>
      }
      <span style={{
        fontFamily: 'IBM Plex Mono',
        fontSize: '0.625rem',
        fontWeight: 600,
        letterSpacing: '0.08em',
        textTransform: 'capitalize',
        color: role === 'researcher' ? '#1a9987' : '#c8870e',
      }}>
        {role}
      </span>
    </div>
  )
}

export function Sidebar() {
  const { user } = useAuth()
  const role = user?.role ?? 'researcher'
  const sections = role === 'scientist' ? SCIENTIST_NAV : RESEARCHER_NAV
  const accentColor = role === 'scientist' ? '#c8870e' : '#1a9987'

  return (
    <aside className="flex h-full w-[224px] shrink-0 flex-col bg-ink">
      {/* Logo + user identity */}
      <div className="border-b border-white/[0.07] px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
            style={{
              background: 'linear-gradient(135deg, #0d7377, #0d1526)',
              fontFamily: 'IBM Plex Mono',
              fontSize: '1rem',
              fontWeight: 700,
              color: '#e0f2f2',
            }}
          >
            Σ
          </div>
          <div>
            <div style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, letterSpacing: '-0.025em', color: 'rgba(255,255,255,0.95)', lineHeight: 1.15 }}>
              Meridian
            </div>
            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.575rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)', marginTop: '1px' }}>
              Research Intelligence
            </div>
          </div>
        </div>

        {/* User pill */}
        {user && (
          <div className="mt-3 flex items-center gap-2.5 rounded-xl px-2.5 py-2" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <div
              className="flex h-7 w-7 items-center justify-center rounded-lg shrink-0"
              style={{
                background: `linear-gradient(135deg, ${accentColor}40, ${accentColor}20)`,
                fontFamily: 'Inter', fontSize: '0.6875rem', fontWeight: 700,
                color: accentColor,
                border: `1.5px solid ${accentColor}40`,
              }}
            >
              {user.initials}
            </div>
            <div className="min-w-0">
              <div style={{ fontFamily: 'Inter', fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.88)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.name.split(' ')[0]}
              </div>
              <RoleTag role={role} />
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((section) => (
          <div key={section.label}>
            <div style={{
              fontFamily: 'IBM Plex Mono',
              fontSize: '0.575rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.22)',
              paddingLeft: '0.75rem',
              marginBottom: '0.375rem',
              fontWeight: 600,
            }}>
              {section.label}
            </div>
            <div className="space-y-0.5">
              {section.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-2.5 rounded-lg px-3 py-2 transition-all duration-100',
                      isActive
                        ? 'bg-white/[0.12] text-white'
                        : 'text-white/45 hover:bg-white/[0.06] hover:text-white/80'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={15}
                        strokeWidth={isActive ? 2 : 1.75}
                        style={{ color: isActive ? accentColor : 'inherit', flexShrink: 0 }}
                      />
                      <span style={{
                        fontSize: '0.8125rem',
                        fontWeight: isActive ? 600 : 400,
                        fontFamily: 'Inter',
                        letterSpacing: '-0.01em',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {label}
                      </span>
                      {isActive && (
                        <span
                          className="ml-auto h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ background: accentColor }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/[0.07] px-4 py-3">
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.575rem', lineHeight: 1.75, color: 'rgba(255,255,255,0.2)' }}>
          Groq LLaMA-3.3-70b · PubMed<br />
          EEF AI-003 · v1.0
        </div>
      </div>
    </aside>
  )
}
