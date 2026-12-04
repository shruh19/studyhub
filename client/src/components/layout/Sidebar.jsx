import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, BookOpen, FileText, Newspaper,
  Calendar, Bookmark, GraduationCap, X, Target, TrendingUp, Home
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/library', icon: BookOpen, label: 'Study Library' },
  { to: '/preparation', icon: Target, label: 'Study Roadmap' },
  { to: '/notes', icon: FileText, label: 'My Notes' },
  { to: '/news', icon: Newspaper, label: 'Daily News' },
  { to: '/current-affairs', icon: TrendingUp, label: 'Current Affairs' },
  { to: '/planner', icon: Calendar, label: 'Study Planner' },
  { to: '/bookmarks', icon: Bookmark, label: 'Bookmarks' },
]

export default function Sidebar({ open, onClose }) {
  const isMobile = window.innerWidth < 1024
  const navigate = useNavigate()

  const goHome = () => {
    navigate('/')
    if (isMobile) onClose()
  }

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
            zIndex: 20, display: isMobile ? 'block' : 'none',
          }}
        />
      )}

      <aside
        style={{
          width: '240px',
          minWidth: '240px',
          background: 'white',
          borderRight: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          position: isMobile ? 'fixed' : 'relative',
          left: isMobile ? (open ? 0 : '-240px') : 0,
          top: 0,
          zIndex: isMobile ? 30 : 'auto',
          transition: 'left 0.2s ease',
          flexShrink: 0,
        }}
      >
        {/* Logo */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 1.25rem', height: '64px',
          borderBottom: '1px solid #e2e8f0', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '8px', padding: '5px', display: 'flex' }}>
              <GraduationCap size={18} color="white" />
            </div>
            <span style={{ fontWeight: 700, fontSize: '1rem', color: '#1e293b' }}>StudyHub</span>
          </div>
          {isMobile && (
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px', display: 'flex' }}>
              <X size={18} />
            </button>
          )}
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: '0.75rem 0.75rem', overflowY: 'auto' }}>
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={isMobile ? onClose : undefined}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.6rem 0.75rem',
                borderRadius: '8px',
                marginBottom: '2px',
                textDecoration: 'none',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? '#4f46e5' : '#475569',
                background: isActive ? '#eff6ff' : 'transparent',
                transition: 'all 0.1s',
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon size={17} color={isActive ? '#4f46e5' : '#64748b'} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div
          onClick={goHome}
          style={{ display: 'block', padding: '1rem 1.25rem', borderTop: '1px solid #f1f5f9', flexShrink: 0, cursor: 'pointer' }}
          onMouseEnter={e => e.currentTarget.style.background = '#f0f9ff'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Home size={13} color="#94a3b8" />
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>KAS / IAS Exam Prep</span>
          </div>
          <div style={{ fontSize: '0.7rem', color: '#cbd5e1', marginTop: '2px', paddingLeft: '1.1rem' }}>Karnataka &amp; India</div>
        </div>
      </aside>
    </>
  )
}
