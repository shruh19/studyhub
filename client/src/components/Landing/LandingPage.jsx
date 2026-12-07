import { GraduationCap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const EXAMS = [
  { name: 'KAS',          full: 'Karnataka Administrative Services', available: true },
  { name: 'UPSC',         full: 'Civil Services',                    available: true },
  { name: 'Banking',      full: 'IBPS, SBI and other exams',         available: false },
  { name: 'FDA / SDA & SSC', full: 'Government recruitment exams',   available: false },
]

export default function LandingPage({ onSignIn }) {
  const navigate = useNavigate()

  const navBtn = (label, onClick) => (
    <button
      onClick={onClick}
      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', fontSize: '0.875rem', fontWeight: 500, padding: '0.25rem 0' }}
      onMouseEnter={e => e.currentTarget.style.color = '#4f46e5'}
      onMouseLeave={e => e.currentTarget.style.color = '#475569'}
    >
      {label}
    </button>
  )

  const actionCard = (title, desc, onClick) => (
    <button
      onClick={onClick}
      style={{ background: 'white', border: '1.5px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem 1.5rem', textAlign: 'left', cursor: 'pointer', flex: 1, minWidth: '200px', transition: 'border-color 0.15s, box-shadow 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = '#a5b4fc'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(99,102,241,0.1)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none' }}
    >
      <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1e293b', marginBottom: '0.3rem' }}>{title}</div>
      <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{desc}</div>
    </button>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'white', overflowX: 'hidden' }}>

      {/* ── Top nav ──────────────────────────────────────────────── */}
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 1.5rem', height: '60px', borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0, background: 'white', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => navigate('/')}>
          <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '8px', padding: '5px', display: 'flex' }}>
            <GraduationCap size={18} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#1e293b' }}>StudyHub</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.75rem' }}>
          {navBtn('Explore', () => navigate('/library'))}
          {navBtn('Current Affairs', () => navigate('/current-affairs'))}
          {navBtn('PYQ Papers', () => navigate('/pyq'))}
          <button
            onClick={onSignIn}
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '8px', padding: '0.45rem 1.1rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}
          >
            Sign in
          </button>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section style={{ maxWidth: '760px', margin: '0 auto', padding: '5rem 1.5rem 4rem' }}>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', fontWeight: 900, color: '#0f172a', lineHeight: 1.1, marginBottom: '1rem', letterSpacing: '-0.03em' }}>
          One StudyHub.<br />Every Competitive Exam.
        </h1>

        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#334155', marginBottom: '1.75rem', lineHeight: 1.6, maxWidth: '560px' }}>
          Free learning resources to help you prepare, organise your studies and achieve your goals.
        </p>

        {/* Free badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '999px', padding: '0.3rem 0.9rem', fontSize: '0.8rem', fontWeight: 600, color: '#16a34a', marginBottom: '1.5rem' }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
          Free to get started
        </div>

        {/* Two action cards */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {actionCard('Explore StudyHub', 'Browse learning resources', () => navigate('/library'))}
          {actionCard('Create Free Account', 'Save notes and progress', onSignIn)}
        </div>
      </section>

      {/* ── Exams grid ───────────────────────────────────────────── */}
      <section style={{ maxWidth: '760px', margin: '0 auto', padding: '0 1.5rem 5rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', marginBottom: '1.25rem' }}>
          Show the exams you support
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {EXAMS.map(({ name, full, available }) => (
            <div
              key={name}
              style={{ border: '1.5px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem 1.5rem', background: 'white', cursor: available ? 'pointer' : 'default' }}
              onClick={available ? () => navigate('/library') : undefined}
              onMouseEnter={e => available && (e.currentTarget.style.borderColor = '#a5b4fc')}
              onMouseLeave={e => available && (e.currentTarget.style.borderColor = '#e2e8f0')}
            >
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#1e293b', marginBottom: '0.3rem' }}>{name}</div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '0.75rem' }}>{full}</div>
              <span style={{
                display: 'inline-block', fontSize: '0.75rem', fontWeight: 600, borderRadius: '999px', padding: '0.2rem 0.75rem',
                background: available ? '#f0fdf4' : '#f8fafc',
                color:      available ? '#16a34a' : '#94a3b8',
                border:     `1px solid ${available ? '#bbf7d0' : '#e2e8f0'}`,
              }}>
                {available ? 'Available' : 'Coming soon'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Bottom CTA ───────────────────────────────────────────── */}
      <section style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', padding: '4.5rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', marginBottom: '0.75rem' }}>
          Start learning today
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1rem', maxWidth: '380px', margin: '0 auto 2rem', lineHeight: 1.65 }}>
          Create your free account when you want to save your progress.
        </p>
        <button
          onClick={onSignIn}
          style={{ background: 'white', color: '#6366f1', border: 'none', borderRadius: '12px', padding: '0.9rem 2.25rem', cursor: 'pointer', fontSize: '1rem', fontWeight: 700, boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = '0 6px 28px rgba(0,0,0,0.25)'}
          onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)'}
        >
          Create free account
        </button>
      </section>

    </div>
  )
}
