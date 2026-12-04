import { Link } from 'react-router-dom'
import { Bookmark, Trash2, ExternalLink } from 'lucide-react'
import { useBookmarks } from '../../hooks/useBookmarks'
import { usePageSEO } from '../../hooks/usePageSEO'

export default function BookmarksHome() {
  usePageSEO({
    title: 'My Bookmarks — Saved Chapters & Notes',
    description: 'Your bookmarked KAS and IAS study chapters and notes for quick revision.',
  })
  const { bookmarks, removeBookmark } = useBookmarks()

  if (bookmarks.length === 0) {
    return (
      <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
        <Bookmark size={48} style={{ margin: '3rem auto 1rem', display: 'block', opacity: 0.3, color: '#94a3b8' }} />
        <h2 style={{ color: '#475569', fontWeight: 500 }}>No bookmarks yet</h2>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginTop: '0.5rem' }}>
          While reading chapters in the Study Library, click the Bookmark button to save them here for quick review.
        </p>
        <Link to="/library">
          <button style={{ marginTop: '1.5rem', padding: '0.6rem 1.25rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>
            Browse Study Library
          </button>
        </Link>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Bookmark size={20} color="#6366f1" />
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>Bookmarks</h1>
        <span style={{ marginLeft: 'auto', background: '#eff6ff', color: '#3730a3', fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '999px', fontWeight: 500 }}>
          {bookmarks.length}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {bookmarks.map(bm => (
          <div
            key={bm.id}
            style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}
          >
            <Bookmark size={16} color="#6366f1" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {bm.title}
              </p>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                {bm.subject} · Saved {new Date(bm.savedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
              <Link to={`/library/${bm.examId}/${bm.subjectId}/${bm.chapterId}`}>
                <button style={{ padding: '0.4rem 0.6rem', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: '#6366f1' }}>
                  <ExternalLink size={13} /> Open
                </button>
              </Link>
              <button
                onClick={() => removeBookmark(bm.id)}
                style={{ padding: '0.4rem', border: '1px solid #fee2e2', borderRadius: '6px', background: 'white', cursor: 'pointer', color: '#dc2626', display: 'flex' }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
