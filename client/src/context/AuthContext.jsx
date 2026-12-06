import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../api/studyhubApi'

const AuthContext = createContext(null)

function loadUser()  { try { return JSON.parse(localStorage.getItem('studyhub_user')  || 'null') } catch { return null } }
function loadToken() { return localStorage.getItem('studyhub_token') || null }

function loadPremium(userId) {
  if (!userId) return null
  try { return JSON.parse(localStorage.getItem(`studyhub_premium_${userId}`) || 'null') } catch { return null }
}

function isPremiumActive() { return true } // Phase 1: all users have full access

export function AuthProvider({ children }) {
  const [user,        setUser]        = useState(loadUser)
  const [premiumData, setPremiumData] = useState(() => loadPremium(loadUser()?.id))

  // Silently refresh the token on every app start so the session stays alive
  // If the token is expired/invalid, clear local state to show the login screen
  useEffect(() => {
    const token = loadToken()
    const stored = loadUser()
    if (!token || !stored) return
    api.refreshToken(token)
      .then(({ token: newToken, user: apiUser }) => {
        localStorage.setItem('studyhub_token', newToken)
        const u = { id: apiUser.id, name: apiUser.name, email: apiUser.email, role: apiUser.role || 'user', joinedAt: stored.joinedAt }
        localStorage.setItem('studyhub_user', JSON.stringify(u))
        setUser(u)
      })
      .catch(() => {
        // Token truly expired — keep email in a separate key so the login form can pre-fill it
        if (stored?.email) localStorage.setItem('studyhub_last_email', stored.email)
        localStorage.removeItem('studyhub_user')
        localStorage.removeItem('studyhub_token')
        setUser(null)
      })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const isPremium = isPremiumActive(premiumData)
  const isAdmin   = user?.role === 'admin'

  const login = useCallback(async (name, email, password) => {
    try {
      const { token, user: apiUser } = await api.login(email, name, password)

      localStorage.setItem('studyhub_token', token)
      const u = { id: apiUser.id, name: apiUser.name, email: apiUser.email, role: apiUser.role || 'user', joinedAt: new Date().toISOString() }
      localStorage.setItem('studyhub_user', JSON.stringify(u))
      localStorage.setItem('studyhub_last_email', apiUser.email)
      setUser(u)
      setPremiumData(loadPremium(apiUser.id))

      // One-time migration of localStorage notes
      const legacyKey   = `studyhub_notes_${apiUser.id}`
      const migratedKey = `studyhub_migrated_${apiUser.id}`
      const legacy      = JSON.parse(localStorage.getItem(legacyKey) || '[]')
      if (legacy.length > 0 && !localStorage.getItem(migratedKey)) {
        const payload = legacy.map(n => ({ title: n.title || 'Untitled Note', content: n.content || '', section_name: n.subject || null }))
        await api.bulkImport(token, payload).catch(() => {})
        localStorage.setItem(migratedKey, '1')
      }
      return {}
    } catch (err) {
      return { error: err.message || 'Sign in failed' }
    }
  }, [])

  const updateUser = useCallback((data) => {
    setUser(prev => {
      const updated = { ...prev, ...data }
      localStorage.setItem('studyhub_user', JSON.stringify(updated))
      return updated
    })
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('studyhub_user')
    localStorage.removeItem('studyhub_token')
    setUser(null)
    setPremiumData(null)
  }, [])

  const activatePremium = useCallback((expiresAt, subscriptionId = null) => {
    const u = loadUser()
    if (!u) return
    const data = { active: true, expiresAt, subscriptionId, autoRenew: !!subscriptionId }
    localStorage.setItem(`studyhub_premium_${u.id}`, JSON.stringify(data))
    setPremiumData(data)
  }, [])

  const daysUntilExpiry = premiumData?.expiresAt
    ? Math.ceil((new Date(premiumData.expiresAt) - new Date()) / (1000 * 60 * 60 * 24))
    : null

  return (
    <AuthContext.Provider value={{
      user, isPremium, isAdmin, premiumData, daysUntilExpiry,
      login, logout, updateUser, activatePremium,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
