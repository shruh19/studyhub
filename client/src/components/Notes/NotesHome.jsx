import { useState, useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Search, Trash2, FileText, ChevronRight, Zap } from 'lucide-react'
import { useNotes } from '../../hooks/useNotes'
import { useAuth } from '../../context/AuthContext'
import PricingModal from '../Premium/PricingModal'
import { usePageSEO } from '../../hooks/usePageSEO'

function rankNotes(notes, query) {
  if (!query.trim()) return notes
  const q = query.trim().toLowerCase()
  return notes
    .map(n => {
      const title = (n.title || '').toLowerCase()
      const content = (n.content || '').replace(/<[^>]*>/g, ' ').toLowerCase()
      const subject = (n.subject || '').toLowerCase()
      let sc = 0
      if (title === q) sc += 100
      else if (title.startsWith(q)) sc += 80
      else if (title.split(/\s+/).some(w => w.startsWith(q))) sc += 60
      else if (title.includes(q)) sc += 50
      if (subject.includes(q)) sc += 20
      if (content.includes(q)) sc += Math.min((content.split(q).length - 1) * 4, 20)
      return { note: n, sc }
    })
    .filter(x => x.sc > 0)
    .sort((a, b) => b.sc - a.sc)
    .map(x => x.note)
}

export default function NotesHome() {
  const { user, isPremium } = useAuth()
  const { notes, addNote, deleteNote, totalWordCount, FREE_WORD_LIMIT } = useNotes(user?.id)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [showPricing, setShowPricing] = useState(false)

  usePageSEO({
    title: 'My Study Notes',
    description: 'Your personal KAS and IAS study notes. Create, edit and organise rich-text notes with highlights, PDF export and sharing.',
  })

  const filtered = useMemo(() => rankNotes(notes, query), [notes, query])

  const handleNew = () => {
    if (!isPremium && totalWordCount >= FREE_WORD_LIMIT) {
      setShowPricing(true)
      return
    }
    const id = addNote({ title: 'Untitled Note', content: '' })
    navigate(`/notes/${id}`)
  }

  const pct = Math.min(100, Math.round((totalWordCount / FREE_WORD_LIMIT) * 100))
  const barColor = pct >= 100 ? '#dc2626' : pct >= 90 ? '#f59e0b' : '#6366f1'

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>My Notes</h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {notes.length} note{notes.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={handleNew}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.5rem 1rem', background: '#6366f1', color: 'white',
            border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 500, fontSize: '0.875rem',
          }}
        >
          <Plus size={16} /> New Note
        </button>
      </div>

      {/* Word count meter (only for free users) */}
      {!isPremium && (
        <div
          style={{
            background: pct >= 100 ? '#fef2f2' : pct >= 90 ? '#fffbeb' : '#f8fafc',
            border: `1px solid ${pct >= 100 ? '#fca5a5' : pct >= 90 ? '#fcd34d' : '#e2e8f0'}`,
            borderRadius: '10px', padding: '0.9rem 1.1rem',
            marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem',
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>Free word limit</span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: barColor }}>
                {totalWordCount.toLocaleString()} / {FREE_WORD_LIMIT.toLocaleString()} words
              </span>
            </div>
            <div style={{ background: '#e2e8f0', borderRadius: '999px', height: '7px' }}>
              <div style={{ background: barColor, borderRadius: '999px', height: '7px', width: `${pct}%`, transition: 'width 0.4s' }} />
            </div>
            {pct >= 90 && (
              <p style={{ fontSize: '0.75rem', marginTop: '0.3rem', color: pct >= 100 ? '#dc2626' : '#92400e' }}>
                {pct >= 100 ? '⛔ Limit reached — upgrade to keep writing' : `⚠️ Almost at limit — ${FREE_WORD_LIMIT - totalWordCount} words remaining`}
              </p>
            )}
          </div>
          <button
            onClick={() => setShowPricing(true)}
            style={{ padding: '0.45rem 0.9rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}
          >
            <Zap size={13} /> Upgrade ₹49
          </button>
        </div>
      )}

      {/* Premium badge */}
      {isPremium && (
        <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '10px', padding: '0.75rem 1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1rem' }}>✨</span>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#7c3aed' }}>Premium Active — Unlimited notes & words</span>
        </div>
      )}

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
        <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search notes..."
          style={{ width: '100%', paddingLeft: '2.25rem', paddingRight: '1rem', paddingTop: '0.6rem', paddingBottom: '0.6rem', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.875rem', outline: 'none', background: 'white', boxSizing: 'border-box' }}
        />
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
          <FileText size={40} style={{ margin: '0 auto 1rem', display: 'block', opacity: 0.5 }} />
          <p style={{ fontWeight: 500 }}>{query ? 'No notes match your search' : 'No notes yet'}</p>
          <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {query ? 'Try a different search term' : 'Create your first note or save a chapter from the Study Library'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {filtered.map(note => (
            <div
              key={note.id}
              style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <Link to={`/notes/${note.id}`} style={{ textDecoration: 'none' }}>
                  <h3 style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.95rem', marginBottom: '0.2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {note.title}
                  </h3>
                </Link>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  {note.subject && `${note.subject} · `}
                  {new Date(note.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  {note.isPersonalCopy && ' · 📋 Personal copy'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                <Link to={`/notes/${note.id}`}>
                  <button style={{ padding: '0.4rem', background: 'none', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', color: '#6366f1', display: 'flex' }}>
                    <ChevronRight size={15} />
                  </button>
                </Link>
                <button
                  onClick={() => { if (window.confirm('Delete this note?')) deleteNote(note.id) }}
                  style={{ padding: '0.4rem', background: 'none', border: '1px solid #fee2e2', borderRadius: '6px', cursor: 'pointer', color: '#dc2626', display: 'flex' }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showPricing && <PricingModal wordsUsed={totalWordCount} onClose={() => setShowPricing(false)} />}
    </div>
  )
}
