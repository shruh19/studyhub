import { GraduationCap, User, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function AuthModal() {
  const { login } = useAuth()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) { setError('Please enter your name'); return }
    login(name.trim())
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '1rem',
    }}>
      <div style={{ background: 'white', borderRadius: '20px', padding: '2.5rem 2rem', width: '100%', maxWidth: '400px', boxShadow: '0 25px 80px rgba(0,0,0,0.3)', textAlign: 'center' }}>
        {/* Logo */}
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '16px', marginBottom: '1.25rem' }}>
          <GraduationCap size={32} color="white" />
        </div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.3rem' }}>
          Welcome to StudyHubKAS
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '2rem', lineHeight: 1.5 }}>
          Your KAS / IAS exam preparation platform.<br />
          What should we call you?
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
            <User size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setError('') }}
              placeholder="Enter your name"
              autoFocus
              style={{
                width: '100%', paddingLeft: '2.5rem', paddingRight: '1rem',
                paddingTop: '0.8rem', paddingBottom: '0.8rem',
                border: '2px solid #e2e8f0', borderRadius: '10px',
                fontSize: '1rem', outline: 'none', boxSizing: 'border-box',
                textAlign: 'left',
              }}
              onFocus={e => e.target.style.borderColor = '#6366f1'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>

          {error && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{error}</p>}

          <button
            type="submit"
            style={{
              width: '100%', padding: '0.85rem',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: 'white', border: 'none', borderRadius: '10px',
              fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            }}
          >
            Start Studying Free <ArrowRight size={18} />
          </button>
        </form>

        <p style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '1.25rem', lineHeight: 1.6 }}>
          No credit card needed · Start for free
        </p>
      </div>
    </div>
  )
}
