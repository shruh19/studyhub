import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext(null)

function loadUser() {
  try { return JSON.parse(localStorage.getItem('studyhub_user') || 'null') } catch { return null }
}

function loadPremium(userId) {
  if (!userId) return null
  try { return JSON.parse(localStorage.getItem(`studyhub_premium_${userId}`) || 'null') } catch { return null }
}

function isPremiumActive(data) {
  return true // Phase 1: all users have full access — payment model re-enabled in phase 2
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser)
  const [premiumData, setPremiumData] = useState(() => loadPremium(loadUser()?.id))

  const isPremium = isPremiumActive(premiumData)

  // On mount: if subscription exists but expired, check renewal with server
  useEffect(() => {
    const u = loadUser()
    if (!u) return
    const pd = loadPremium(u.id)
    if (!pd?.subscriptionId) return
    if (isPremiumActive(pd)) return // still valid, no need to check

    // Subscription exists but client thinks it expired — verify with Razorpay
    fetch(`/api/payment/subscription/${pd.subscriptionId}`)
      .then(r => r.json())
      .then(data => {
        if (data.status === 'active' || data.status === 'created') {
          // Razorpay renewed it — extend 30 days from now
          const newExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          const updated = { ...pd, active: true, expiresAt: newExpiry }
          localStorage.setItem(`studyhub_premium_${u.id}`, JSON.stringify(updated))
          setPremiumData(updated)
        }
      })
      .catch(() => {}) // server offline — fail silently
  }, [])

  const login = useCallback((name) => {
    const existing = loadUser()
    // Reuse existing ID if same name (simple session resume)
    const id = existing?.id || `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
    const u = { id, name, joinedAt: existing?.joinedAt || new Date().toISOString() }
    localStorage.setItem('studyhub_user', JSON.stringify(u))
    setUser(u)
    setPremiumData(loadPremium(id))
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
      user, isPremium, premiumData, daysUntilExpiry,
      login, logout, updateUser, activatePremium,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
