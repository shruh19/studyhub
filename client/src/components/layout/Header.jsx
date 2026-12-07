import { Menu, Search, LogOut, Sparkles, FileText, BookOpen, Pencil, GraduationCap } from 'lucide-react'
import { useState, useRef, useEffect, useMemo } from 'react'
import { useNavigate, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotes } from '../../hooks/useNotes'
import { useCustomChapters } from '../../hooks/useCustomChapters'
import { EXAMS } from '../../data/kasContent'

function score(title, subtitle, content, q) {
  const t = (title || '').toLowerCase()
  const s = (subtitle || '').toLowerCase()
  const c = (content || '').replace(/<[^>]*>/g, ' ').toLowerCase()
  let n = 0
  if (t === q) n += 100
  else if (t.startsWith(q)) n += 80
  else if (t.split(/\s+/).some(w => w.startsWith(q))) n += 60
  else if (t.includes(q)) n += 50
  if (s.includes(q)) n += 20
  if (c.includes(q)) n += Math.min((c.split(q).length - 1) * 4, 20)
  return n
}

export default function Header({ onMenuClick, onSignIn }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { user, isPremium, logout } = useAuth()
  const { notes } = useNotes(user?.id)
  const { chapters: customChapters } = useCustomChapters(user?.id)
  const inputRef = useRef(null)
  const dropRef = useRef(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const items = []

    for (const note of notes) {
      const sc = score(note.title, note.subject, note.content, q)
      if (sc > 0) items.push({ type: 'note', title: note.title, sub: note.subject || 'Note', url: `/notes/${note.id}`, sc })
    }

    for (const exam of EXAMS) {
      for (const subject of exam.data.subjects) {
        for (const ch of subject.chapters) {
          const sc = score(ch.title, `${subject.name} · ${exam.name}`, (ch.keyPoints || []).join(' '), q)
          if (sc > 0) items.push({ type: 'chapter', title: ch.title, sub: `${subject.name} · ${exam.name}`, url: `/library/${exam.id}/${subject.id}/${ch.id}`, sc })
        }
      }
    }

    for (const ch of customChapters) {
      const sc = score(ch.title, 'Your chapter', ch.content, q)
      if (sc > 0) items.push({ type: 'custom', title: ch.title, sub: 'Your chapter', url: `/library/${ch.examId}/${ch.subjectId}/${ch.id}`, sc })
    }

    return items.sort((a, b) => b.sc - a.sc).slice(0, 8)
  }, [query, notes, customChapters])

  useEffect(() => { setOpen(results.length > 0) }, [results])

  useEffect(() => {
    const handler = (e) => {
      if (!dropRef.current?.contains(e.target) && !inputRef.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const pick = (url) => { setQuery(''); setOpen(false); navigate(url) }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    if (results.length > 0) pick(results[0].url)
    else navigate(`/notes?q=${encodeURIComponent(query.trim())}`)
  }

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const initials = user?.name ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : 'S'

  const typeColors = { note: { bg: '#ede9fe', icon: <FileText size={13} color="#6d28d9" /> }, chapter: { bg: '#e0f2fe', icon: <BookOpen size={13} color="#0369a1" /> }, custom: { bg: '#fdf4ff', icon: <Pencil size={13} color="#7c3aed" /> } }
  const typeLabel = { note: 'Note', chapter: 'Chapter', custom: 'Yours' }

  // ── Guest header ──────────────────────────────────────────────────────────
  if (!user) {
    const guestLink = (to, label) => (
      <NavLink
        key={to} to={to}
        style={({ isActive }) => ({
          textDecoration: 'none', fontSize: '0.875rem', fontWeight: isActive ? 600 : 500,
          color: isActive ? '#4f46e5' : '#475569', padding: '0.25rem 0',
          borderBottom: isActive ? '2px solid #4f46e5' : '2px solid transparent',
        })}
      >
        {label}
      </NavLink>
    )
    return (
      <header style={{ background: 'white', borderBottom: '1px solid #e2e8f0', height: '60px', display: 'flex', alignItems: 'center', padding: '0 1.5rem', gap: '1.5rem', flexShrink: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginRight: '0.5rem' }} onClick={() => navigate('/')}>
          <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '7px', padding: '4px', display: 'flex' }}>
            <GraduationCap size={16} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#1e293b' }}>StudyHub</span>
        </div>
        {guestLink('/library', 'Study Library')}
        {guestLink('/current-affairs', 'Current Affairs')}
        {guestLink('/pyq', 'PYQ Papers')}
        <div style={{ marginLeft: 'auto' }}>
          <button
            onClick={onSignIn}
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '8px', padding: '0.45rem 1.1rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}
          >
            Sign in
          </button>
        </div>
      </header>
    )
  }

  // ── Logged-in header ───────────────────────────────────────────────────────
  return (
    <header style={{ background: 'white', borderBottom: '1px solid #e2e8f0', height: '64px', display: 'flex', alignItems: 'center', padding: '0 1.25rem', gap: '1rem', flexShrink: 0, zIndex: 50, position: 'relative' }}>
      <button onClick={onMenuClick} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', display: 'flex', padding: '0.25rem' }}>
        <Menu size={22} />
      </button>

      <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{today}</div>

      <form onSubmit={handleSubmit} style={{ flex: 1, maxWidth: '420px', position: 'relative' }}>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); setQuery('') } }}
            placeholder="Search notes & chapters..."
            style={{ width: '100%', paddingLeft: '2.1rem', paddingRight: '1rem', paddingTop: '0.5rem', paddingBottom: '0.5rem', fontSize: '0.875rem', background: '#f1f5f9', border: '1.5px solid transparent', borderRadius: open && results.length > 0 ? '8px 8px 0 0' : '8px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
            onFocusCapture={e => e.target.style.borderColor = '#a5b4fc'}
            onBlurCapture={e => e.target.style.borderColor = 'transparent'}
          />
        </div>

        {open && results.length > 0 && (
          <div
            ref={dropRef}
            style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '1px solid #e2e8f0', borderTop: 'none', borderRadius: '0 0 12px 12px', boxShadow: '0 12px 32px rgba(0,0,0,0.12)', zIndex: 200, overflow: 'hidden' }}
          >
            <div style={{ padding: '0.3rem 0.9rem', background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Top results — {results.length} found
              </span>
            </div>
            {results.map((r, i) => {
              const tc = typeColors[r.type]
              return (
                <div
                  key={i}
                  onMouseDown={() => pick(r.url)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.6rem 0.9rem', cursor: 'pointer', borderTop: i > 0 ? '1px solid #f8fafc' : 'none' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f5f3ff'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ background: tc.bg, borderRadius: '7px', padding: '5px', display: 'flex', flexShrink: 0 }}>
                    {tc.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}</div>
                    {r.sub && <div style={{ fontSize: '0.72rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.sub}</div>}
                  </div>
                  <span style={{ fontSize: '0.68rem', background: tc.bg, color: '#475569', borderRadius: '999px', padding: '1px 7px', fontWeight: 600, flexShrink: 0 }}>
                    {typeLabel[r.type]}
                  </span>
                </div>
              )
            })}
            <div style={{ padding: '0.45rem 0.9rem', background: '#f8fafc', borderTop: '1px solid #f1f5f9', textAlign: 'center' }}>
              <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>↵ to go to top result · esc to close</span>
            </div>
          </div>
        )}
      </form>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Premium badge hidden for now */}
        {false && isPremium && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '999px', padding: '0.25rem 0.75rem', fontSize: '0.75rem', fontWeight: 700, color: '#7c3aed' }}>
            <Sparkles size={12} /> Premium
          </div>
        )}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>
              {initials}
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1e293b', lineHeight: 1.2 }}>{user.name}</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{user.email}</div>
            </div>
          </div>
        )}
        <button onClick={logout} title="Sign out" style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.4rem', cursor: 'pointer', color: '#94a3b8', display: 'flex' }}>
          <LogOut size={15} />
        </button>
      </div>
    </header>
  )
}
