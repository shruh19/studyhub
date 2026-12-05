import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCurrentAffairs, CATEGORIES } from '../../hooks/useCurrentAffairs'
import { usePageSEO } from '../../hooks/usePageSEO'
import { TrendingUp } from 'lucide-react'
import AdSlot from '../AdSlot'

const EXAM_FILTERS = [
  { id: 'All', label: 'All Exams' },
  { id: 'KAS', label: '🏛️ KAS' },
  { id: 'UPSC', label: '🇮🇳 �UPSC' },
  { id: 'Both', label: '⭐ Common' },
]

const CATEGORY_COLORS = {
  'Economy': '#0ea5e9',
  'Polity & Governance': '#6366f1',
  'International Relations': '#8b5cf6',
  'Science & Technology': '#10b981',
  'Environment & Ecology': '#22c55e',
  'Karnataka': '#f59e0b',
  'Social Issues': '#ec4899',
  'Defence & Security': '#ef4444',
  'History & Culture': '#a855f7',
}

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

function dayLabel(dateStr) {
  const today = new Date().toISOString().slice(0, 10)
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  if (dateStr === today) return 'Today'
  if (dateStr === yesterday) return 'Yesterday'
  return formatDate(dateStr)
}

function groupByDate(articles) {
  const groups = {}
  for (const a of articles) {
    const d = a.date
    if (!groups[d]) groups[d] = []
    groups[d].push(a)
  }
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a))
}

export default function CurrentAffairsHome() {
  const navigate = useNavigate()
  const { published } = useCurrentAffairs()
  const [examFilter, setExamFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')

  usePageSEO({
    title: 'Daily Current Affairs — KAS & IAS Exam Preparation',
    description: 'Exam-oriented daily current affairs for KAS and IAS aspirants. Key facts, MCQ practice, and exam relevance for every topic.',
  })

  const filtered = useMemo(() => {
    return published.filter(a => {
      const examMatch = examFilter === 'All' || a.examType === examFilter || a.examType === 'Both'
      const catMatch = categoryFilter === 'All' || a.category === categoryFilter
      return examMatch && catMatch
    })
  }, [published, examFilter, categoryFilter])

  const grouped = useMemo(() => groupByDate(filtered), [filtered])

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
          <TrendingUp size={20} color="#6366f1" />
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1e293b' }}>Daily Current Affairs</h1>
        </div>
        <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
          Exam-oriented summaries with key facts and MCQ practice — updated daily
        </p>
      </div>

      {/* Exam filter pills */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {[{ id: 'All', label: 'All Exams' }, { id: 'KAS', label: '🏛️ KAS' }, { id: 'UPSC', label: '🇮🇳 UPSC' }, { id: 'Both', label: '⭐ Common' }].map(f => (
          <button key={f.id} onClick={() => setExamFilter(f.id)} style={{ padding: '0.4rem 0.9rem', borderRadius: '999px', border: '1.5px solid', borderColor: examFilter === f.id ? '#6366f1' : '#e2e8f0', background: examFilter === f.id ? '#6366f1' : 'white', color: examFilter === f.id ? 'white' : '#475569', fontWeight: 500, cursor: 'pointer', fontSize: '0.82rem', transition: 'all 0.15s' }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Category chips */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        <button onClick={() => setCategoryFilter('All')} style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', border: '1px solid', borderColor: categoryFilter === 'All' ? '#1e293b' : '#e2e8f0', background: categoryFilter === 'All' ? '#1e293b' : 'white', color: categoryFilter === 'All' ? 'white' : '#64748b', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 500 }}>
          All Topics
        </button>
        {CATEGORIES.map(cat => {
          const color = CATEGORY_COLORS[cat] || '#6366f1'
          const active = categoryFilter === cat
          return (
            <button key={cat} onClick={() => setCategoryFilter(cat)} style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', border: `1px solid ${active ? color : '#e2e8f0'}`, background: active ? color : 'white', color: active ? 'white' : '#64748b', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 500, transition: 'all 0.15s' }}>
              {cat}
            </button>
          )
        })}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#94a3b8' }}>
          <TrendingUp size={36} style={{ margin: '0 auto 1rem', display: 'block', opacity: 0.3 }} />
          <p style={{ fontWeight: 500 }}>No articles found for these filters</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {grouped.map(([date, articles], idx) => (
            <div key={date}>
              {/* Date heading */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.9rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b' }}>{dayLabel(date)}</span>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{formatDate(date)}</span>
                <div style={{ flex: 1, height: '1px', background: '#f1f5f9' }} />
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{articles.length} article{articles.length !== 1 ? 's' : ''}</span>
              </div>

              {/* Cards grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '0.9rem' }}>
                {articles.map(article => {
                  const color = CATEGORY_COLORS[article.category] || '#6366f1'
                  return (
                    <div
                      key={article.id}
                      onClick={() => navigate(`/current-affairs/${article.id}`)}
                      style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem 1.25rem', cursor: 'pointer', transition: 'all 0.15s', borderLeft: `3px solid ${color}` }}
                      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'; e.currentTarget.style.borderColor = color }}
                      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.borderLeftColor = color }}
                    >
                      {/* Badges */}
                      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                        <span style={{ background: `${color}15`, color, borderRadius: '5px', padding: '2px 8px', fontSize: '0.72rem', fontWeight: 700 }}>{article.category}</span>
                        <span style={{ background: article.examType === 'KAS' ? '#fef3c7' : article.examType === 'UPSC' ? '#eff6ff' : '#f0fdf4', color: article.examType === 'KAS' ? '#92400e' : article.examType === 'UPSC' ? '#1e40af' : '#15803d', borderRadius: '5px', padding: '2px 8px', fontSize: '0.72rem', fontWeight: 600 }}>
                          {article.examType === 'Both' ? 'KAS + UPSC' : article.examType}
                        </span>
                      </div>
                      {/* Title */}
                      <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem', lineHeight: 1.4 }}>{article.title}</h3>
                      {/* Summary */}
                      <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.6, marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {article.summary}
                      </p>
                      {/* Footer */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{article.sourceName}</span>
                        <span style={{ fontSize: '0.78rem', color, fontWeight: 600 }}>Read →</span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Ad after every 2nd date group — replace slotId with your AdSense ad unit ID */}
              {(idx + 1) % 2 === 0 && (
                <AdSlot slotId="XXXXXXXXXX" style={{ marginTop: '1.5rem' }} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
