import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

export interface AuthUser {
  id: string
  name: string
  email: string
  initials: string
  role: 'researcher' | 'scientist'
  organization?: string
  joinedAt: string
}

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, role: 'researcher' | 'scientist', organization?: string) => Promise<void>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)
const STORAGE_KEY = 'meridian_auth_user'
const ACCOUNTS_KEY = 'meridian_accounts'

function getInitials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('')
}

function loadAccounts(): Record<string, { password: string; user: AuthUser }> {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? '{}') } catch { return {} }
}

function saveAccounts(accounts: Record<string, { password: string; user: AuthUser }>) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setUser(JSON.parse(stored))
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  async function login(email: string, password: string) {
    const accounts = loadAccounts()
    const record = accounts[email.toLowerCase().trim()]
    if (!record || record.password !== password) {
      throw new Error('Incorrect email or password. Please try again.')
    }
    setUser(record.user)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record.user))
  }

  async function register(
    name: string,
    email: string,
    password: string,
    role: 'researcher' | 'scientist',
    organization?: string,
  ) {
    if (!name.trim()) throw new Error('Please enter your full name.')
    if (!email.includes('@')) throw new Error('Please enter a valid email address.')
    if (password.length < 6) throw new Error('Password must be at least 6 characters.')

    const accounts = loadAccounts()
    const key = email.toLowerCase().trim()
    if (accounts[key]) throw new Error('An account with this email already exists. Please sign in.')

    const newUser: AuthUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: key,
      initials: getInitials(name),
      role,
      organization: organization?.trim() || undefined,
      joinedAt: new Date().toISOString(),
    }
    accounts[key] = { password, user: newUser }
    saveAccounts(accounts)
    setUser(newUser)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser))
  }

  function logout() {
    setUser(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
