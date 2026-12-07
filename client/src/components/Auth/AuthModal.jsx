import { GraduationCap, User, Mail, Lock, ArrowRight, Eye, EyeOff, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function AuthModal({ onClose }) {
  const { login } = useAuth()
  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState(() => localStorage.getItem('studyhub_last_email') || '')
  const [password, setPassword] = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim())    { setError('Email is required');    return }
    if (!/\S+@\S+\.\S+/.test(email)) { setError('Enter a valid email'); return }
    if (!password.trim()) { setError('Password is required'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    setError('')
    const result = await login(name.trim(), email.trim().toLowerCase(), password)
    if (result?.error) { setError(result.error); setLoading(false); return }
    if (onClose) onClose()
    setLoading(false)
  }

  const inputStyle = {
    width: '100%', paddingLeft: '2.5rem', paddingRight: '1rem',
    paddingTop: '0.8rem', paddingBottom: '0.8rem',
    border: '2px solid #e2e8f0', borderRadius: '10px',
    fontSize: '1rem', outline: 'none', boxSizing: 'border-box', textAlign: 'left',
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(15,23,42,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '1rem',
    }}>
      <div style={{ background: 'white', borderRadius: '20px', padding: '2.5rem 2rem', width: '100%', maxWidth: '400px', boxShadow: '0 25px 80px rgba(0,0,0,0.3)', textAlign: 'center', position: 'relative' }}>
        {onClose && (
          <button
            onClick={onClose}
            style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', padding: '4px', borderRadius: '6px' }}
            onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <X size={18} />
          </button>
        )}
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '16px', marginBottom: '1.25rem' }}>
          <GraduationCap size={32} color="white" />
        </div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.3rem' }}>Welcome to StudyHub</h1>
        <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '2rem' }}>
          Your KAS / IAS exam preparation platform.
        </p>

        <form onSubmit={handleSubmit}>
          {/* Name — only shown for new accounts, hidden once email is recognised */}
          <div style={{ position: 'relative', marginBottom: '0.9rem' }}>
            <User size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text" value={name} onChange={e => { setName(e.target.value); setError('') }}
              placeholder="Your name (for new accounts)" style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#6366f1'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>

          {/* Email */}
          <div style={{ position: 'relative', marginBottom: '0.9rem' }}>
            <Mail size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="email" value={email} onChange={e => { setEmail(e.target.value); setError('') }}
              placeholder="Email *" required style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#6366f1'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>

          {/* Password */}
          <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
            <Lock size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type={showPw ? 'text' : 'password'} value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
              placeholder="Password *" required
              style={{ ...inputStyle, paddingRight: '2.8rem' }}
              onFocus={e => e.target.style.borderColor = '#6366f1'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
            <button type="button" onClick={() => setShowPw(v => !v)}
              style={{ position: 'absolute', right: '0.9rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex' }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{error}</p>}

          <button type="submit" disabled={loading}
            style={{
              width: '100%', padding: '0.85rem',
              background: loading ? '#a5b4fc' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: 'white', border: 'none', borderRadius: '10px',
              fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            }}
          >
            {loading ? 'Please wait…' : <> Sign In / Register <ArrowRight size={18} /> </>}
          </button>
        </form>

        <p style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '1.25rem', lineHeight: 1.6 }}>
          New here? Fill in your name too. Each email has its own account.
        </p>
      </div>
    </div>
  )
}
