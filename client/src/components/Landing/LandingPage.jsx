import { GraduationCap, BookOpen, TrendingUp, FileText, Calendar, ArrowRight, CheckCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const FEATURES = [
  { icon: BookOpen,    color: '#4f46e5', bg: '#eff6ff', title: 'Study Materials',  desc: 'Organised by syllabus',    to: '/library' },
  { icon: TrendingUp,  color: '#059669', bg: '#ecfdf5', title: 'Current Affairs',  desc: 'Exam-focused updates',     to: '/current-affairs' },
  { icon: FileText,    color: '#7c3aed', bg: '#faf5ff', title: 'Personal Notes',   desc: 'Your own learning space',  to: '/notes' },
  { icon: Calendar,    color: '#d97706', bg: '#fffbeb', title: 'Study Planner',    desc: 'Plan your preparation',    to: '/planner' },
]

const FREE_ITEMS = [
  'Browse the KAS & IAS syllabus',
  'Read study materials and chapters',
  'View current affairs updates',
  'Explore PYQ papers',
]

const ACCOUNT_ITEMS = [
  'Save personal notes',
  'Bookmark topics for revision',
  'Track preparation progress',
  'Build your study planner',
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

  return (
    <div style={{ minHeight: '100vh', background: 'white', overflowX: 'hidden' }}>

      {/* ── Top nav ─────────────────────────────────────────────── */}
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

      {/* ── Hero ────────────────────────────────────────────────── */}
      <section style={{ textAlign: 'center', padding: '5rem 1.5rem 4rem', background: 'linear-gradient(180deg, #fafafe 0%, white 100%)' }}>
        <div style={{ display: 'inline-block', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '999px', padding: '0.3rem 1rem', fontSize: '0.73rem', fontWeight: 700, color: '#0369a1', marginBottom: '1.5rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          Free Competitive Exam Preparation
        </div>

        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.25rem)', fontWeight: 900, color: '#0f172a', lineHeight: 1.15, marginBottom: '1.1rem', letterSpacing: '-0.02em' }}>
          Your preparation. Your pace.<br />Your StudyHub.
        </h1>

        <p style={{ fontSize: '1.05rem', color: '#64748b', maxWidth: '500px', margin: '0 auto 2.5rem', lineHeight: 1.75 }}>
          Study smarter with organised study materials, current affairs,
          personal notes and a study planner.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
          <button
            onClick={() => navigate('/library')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '12px', padding: '0.9rem 2rem', cursor: 'pointer', fontSize: '1rem', fontWeight: 700, boxShadow: '0 4px 20px rgba(99,102,241,0.3)' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 6px 28px rgba(99,102,241,0.45)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(99,102,241,0.3)'}
          >
            Explore StudyHub – It's Free <ArrowRight size={18} />
          </button>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>No registration required to explore</span>
        </div>
      </section>

      {/* ── Feature cards ───────────────────────────────────────── */}
      <section style={{ padding: '0 1.5rem 5rem', maxWidth: '880px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '1.3rem', fontWeight: 700, color: '#1e293b', marginBottom: '1.75rem' }}>
          Everything you need to prepare
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem' }}>
          {FEATURES.map(({ icon: Icon, color, bg, title, desc, to }) => (
            <div
              key={title}
              onClick={() => navigate(to)}
              style={{ background: bg, borderRadius: '14px', padding: '1.5rem', textAlign: 'center', cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.09)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', background: 'white', borderRadius: '12px', marginBottom: '0.75rem', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
                <Icon size={22} color={color} />
              </div>
              <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.9rem', marginBottom: '0.3rem' }}>{title}</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── What's free vs account ──────────────────────────────── */}
      <section style={{ background: '#f8fafc', padding: '4rem 1.5rem' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <div>
            <h3 style={{ fontWeight: 700, color: '#1e293b', fontSize: '1rem', marginBottom: '1rem' }}>
              Explore freely — no account needed
            </h3>
            {FREE_ITEMS.map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <CheckCircle size={16} color="#059669" style={{ marginTop: '1px', flexShrink: 0 }} />
                <span style={{ fontSize: '0.875rem', color: '#475569' }}>{item}</span>
              </div>
            ))}
          </div>

          <div>
            <h3 style={{ fontWeight: 700, color: '#1e293b', fontSize: '1rem', marginBottom: '1rem' }}>
              Create a free account to unlock
            </h3>
            {ACCOUNT_ITEMS.map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <CheckCircle size={16} color="#6366f1" style={{ marginTop: '1px', flexShrink: 0 }} />
                <span style={{ fontSize: '0.875rem', color: '#475569' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────── */}
      <section style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', padding: '4.5rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', marginBottom: '0.75rem' }}>
          Start learning today
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1rem', marginBottom: '2rem', maxWidth: '380px', margin: '0 auto 2rem', lineHeight: 1.65 }}>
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
