import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Mail, Lock, Eye, EyeOff, User, Building2, CircleAlert, CircleCheck } from 'lucide-react'

type Tab = 'signin' | 'register'

/* ── tiny field wrapper ── */
function Field({
  label, id, type = 'text', value, onChange, placeholder, icon: Icon, right,
}: {
  label: string; id: string; type?: string; value: string
  onChange: (v: string) => void; placeholder: string
  icon: typeof Mail; right?: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-gray-600 mb-1.5 tracking-wide">
        {label}
      </label>
      <div className="relative">
        <Icon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          id={id} type={type} value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="input pl-9 pr-9"
          autoComplete={id}
        />
        {right && <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
    </div>
  )
}

export default function Login() {
  const [tab, setTab] = useState<Tab>('signin')
  const [animating, setAnimating] = useState(false)
  const { login, register } = useAuth()
  const navigate = useNavigate()

  /* Sign-in state */
  const [siEmail, setSiEmail] = useState('')
  const [siPw, setSiPw] = useState('')
  const [siShowPw, setSiShowPw] = useState(false)
  const [siLoading, setSiLoading] = useState(false)
  const [siError, setSiError] = useState<string | null>(null)

  /* Register state */
  const [reName, setReName] = useState('')
  const [reEmail, setReEmail] = useState('')
  const [rePw, setRePw] = useState('')
  const [reConfirm, setReConfirm] = useState('')
  const [reRole, setReRole] = useState<'researcher' | 'scientist'>('researcher')
  const [reOrg, setReOrg] = useState('')
  const [reShowPw, setReShowPw] = useState(false)
  const [reLoading, setReLoading] = useState(false)
  const [reError, setReError] = useState<string | null>(null)
  const [reSuccess, setReSuccess] = useState(false)

  function switchTab(next: Tab) {
    if (next === tab || animating) return
    setAnimating(true)
    setSiError(null); setReError(null)
    setTimeout(() => { setTab(next); setAnimating(false) }, 180)
  }

  async function handleSignIn(e: FormEvent) {
    e.preventDefault()
    setSiLoading(true); setSiError(null)
    try {
      await login(siEmail, siPw)
      navigate('/', { replace: true })
    } catch (err) {
      setSiError(err instanceof Error ? err.message : 'Sign in failed.')
    } finally {
      setSiLoading(false)
    }
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault()
    if (rePw !== reConfirm) { setReError('Passwords do not match.'); return }
    setReLoading(true); setReError(null)
    try {
      await register(reName, reEmail, rePw, reRole, reOrg)
      setReSuccess(true)
      setTimeout(() => navigate('/', { replace: true }), 900)
    } catch (err) {
      setReError(err instanceof Error ? err.message : 'Registration failed.')
    } finally {
      setReLoading(false)
    }
  }

  const pwStrength = rePw.length === 0 ? 0 : rePw.length < 6 ? 1 : rePw.length < 10 ? 2 : 3
  const strengthColor = ['bg-gray-200', 'bg-red-400', 'bg-amber-400', 'bg-teal'][pwStrength]
  const strengthLabel = ['', 'Weak', 'Fair', 'Strong'][pwStrength]

  return (
    <div className="auth-bg">
      {/* Floating orbs */}
      <div className="pointer-events-none absolute top-[-10%] left-[-5%] h-72 w-72 rounded-full bg-teal/20 blur-[80px]" />
      <div className="pointer-events-none absolute bottom-[-5%] right-[-5%] h-64 w-64 rounded-full bg-teal/15 blur-[70px]" />

      <div className="auth-card p-8 w-full max-w-[420px] animate-fade-in">

        {/* Logo */}
        <div className="flex items-center gap-3 mb-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ background: 'linear-gradient(135deg, #0d7377, #0d1526)', fontSize: '1.125rem', fontFamily: 'IBM Plex Mono', color: '#e0f2f2', fontWeight: 600 }}>
            Σ
          </div>
          <div>
            <div style={{ fontFamily: 'Inter', fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-0.03em', color: '#111827' }}>
              Meridian
            </div>
            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#9ca3af', marginTop: '1px' }}>
              Research Intelligence
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="auth-tab-bar mb-6">
          <button className={`auth-tab ${tab === 'signin' ? 'active' : ''}`} onClick={() => switchTab('signin')}>
            Sign In
          </button>
          <button className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => switchTab('register')}>
            Create Account
          </button>
        </div>

        {/* ── Sign In form ── */}
        <div
          className={`transition-all duration-180 ${tab === 'signin' ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4 pointer-events-none absolute'}`}
          style={{ display: tab === 'signin' ? 'block' : 'none' }}
        >
          <div className="mb-5">
            <h2 style={{ fontFamily: 'Inter', fontSize: '1.375rem', fontWeight: 700, letterSpacing: '-0.03em', color: '#111827' }}>
              Welcome back
            </h2>
            <p style={{ fontFamily: 'Inter', fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
              Sign in to access your research workspace
            </p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-4">
            <Field label="Email Address" id="email" type="email" value={siEmail}
              onChange={setSiEmail} placeholder="you@university.edu" icon={Mail} />

            <Field label="Password" id="current-password" type={siShowPw ? 'text' : 'password'}
              value={siPw} onChange={setSiPw} placeholder="Enter your password" icon={Lock}
              right={
                <button type="button" onClick={() => setSiShowPw((v) => !v)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-0.5" tabIndex={-1}>
                  {siShowPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              }
            />

            {siError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 animate-fade-in">
                <CircleAlert size={15} className="text-red-600 shrink-0 mt-px" />
                <span style={{ fontFamily: 'Inter', fontSize: '0.8125rem', color: '#b91c1c' }}>{siError}</span>
              </div>
            )}

            <button type="submit" disabled={siLoading || !siEmail || !siPw}
              className="btn btn-primary btn-xl w-full mt-2">
              {siLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing in…
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <p style={{ fontFamily: 'Inter', fontSize: '0.8125rem', color: '#9ca3af', textAlign: 'center', marginTop: '1.5rem' }}>
            Don't have an account?{' '}
            <button onClick={() => switchTab('register')}
              style={{ color: '#0d7377', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              Create one free →
            </button>
          </p>
        </div>

        {/* ── Create Account form ── */}
        <div style={{ display: tab === 'register' ? 'block' : 'none' }}>
          <div className="mb-5">
            <h2 style={{ fontFamily: 'Inter', fontSize: '1.375rem', fontWeight: 700, letterSpacing: '-0.03em', color: '#111827' }}>
              Join Meridian
            </h2>
            <p style={{ fontFamily: 'Inter', fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
              Connect with scientists and accelerate your research
            </p>
          </div>

          {reSuccess ? (
            <div className="flex flex-col items-center gap-3 py-8 animate-fade-in">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-soft">
                <CircleCheck size={28} className="text-teal" />
              </div>
              <p style={{ fontFamily: 'Inter', fontWeight: 700, fontSize: '1rem', color: '#111827' }}>Account Created!</p>
              <p style={{ fontFamily: 'Inter', fontSize: '0.875rem', color: '#6b7280' }}>Redirecting to your dashboard…</p>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <Field label="Full Name" id="name" value={reName} onChange={setReName}
                placeholder="Dr. Jane Smith" icon={User} />

              <Field label="Email Address" id="register-email" type="email" value={reEmail}
                onChange={setReEmail} placeholder="you@university.edu" icon={Mail} />

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 tracking-wide">
                  Role
                </label>
                <div className="auth-tab-bar">
                  {(['researcher', 'scientist'] as const).map((r) => (
                    <button key={r} type="button"
                      onClick={() => setReRole(r)}
                      className={`auth-tab capitalize ${reRole === r ? 'active' : ''}`}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <Field label="Organization (optional)" id="org" value={reOrg} onChange={setReOrg}
                placeholder="Harvard Medical School" icon={Building2} />

              <Field label="Password" id="new-password" type={reShowPw ? 'text' : 'password'}
                value={rePw} onChange={setRePw} placeholder="Min. 6 characters" icon={Lock}
                right={
                  <button type="button" onClick={() => setReShowPw((v) => !v)}
                    className="text-gray-400 hover:text-gray-600 transition-colors p-0.5" tabIndex={-1}>
                    {reShowPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                }
              />

              {/* Password strength */}
              {rePw.length > 0 && (
                <div className="space-y-1 animate-fade-in">
                  <div className="flex gap-1">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= pwStrength ? strengthColor : 'bg-gray-200'}`} />
                    ))}
                  </div>
                  <p style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.6875rem', color: '#9ca3af' }}>
                    Password strength: <span style={{ color: pwStrength === 3 ? '#0d7377' : pwStrength === 2 ? '#92600a' : '#b91c1c', fontWeight: 600 }}>{strengthLabel}</span>
                  </p>
                </div>
              )}

              <Field label="Confirm Password" id="confirm-password" type="password"
                value={reConfirm} onChange={setReConfirm} placeholder="Repeat your password" icon={Lock} />

              {reError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 animate-fade-in">
                  <CircleAlert size={15} className="text-red-600 shrink-0 mt-px" />
                  <span style={{ fontFamily: 'Inter', fontSize: '0.8125rem', color: '#b91c1c' }}>{reError}</span>
                </div>
              )}

              <button type="submit" disabled={reLoading || !reName || !reEmail || !rePw || !reConfirm}
                className="btn btn-primary btn-xl w-full">
                {reLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating account…
                  </span>
                ) : 'Create Free Account'}
              </button>
            </form>
          )}

          {!reSuccess && (
            <p style={{ fontFamily: 'Inter', fontSize: '0.8125rem', color: '#9ca3af', textAlign: 'center', marginTop: '1.25rem' }}>
              Already have an account?{' '}
              <button onClick={() => switchTab('signin')}
                style={{ color: '#0d7377', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                Sign in →
              </button>
            </p>
          )}
        </div>

      </div>

      {/* Footer */}
      <p style={{ position: 'absolute', bottom: '1.25rem', left: '50%', transform: 'translateX(-50%)', fontFamily: 'IBM Plex Mono', fontSize: '0.625rem', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.3)', whiteSpace: 'nowrap' }}>
        EEF AI-003 · Meridian Research Intelligence v1.0
      </p>
    </div>
  )
}
