import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCurrentAffairs, CATEGORIES } from '../../hooks/useCurrentAffairs'
import { usePageSEO } from '../../hooks/usePageSEO'
import { TrendingUp, Search, X, ChevronLeft, ChevronRight } from 'lucide-react'
import AdSlot from '../AdSlot'

const PAGE_SIZE = 20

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

const DATE_RANGES = [
  { id: 'all',    label: 'All Time' },
  { id: 'week',   label: 'This Week' },
  { id: 'month',  label: 'This Month' },
  { id: '3month', label: 'Last 3 Months' },
]

function getDateThreshold(rangeId) {
  const now = new Date()
  if (rangeId === 'week') {
    const d = new Date(now); d.setDate(d.getDate() - 7); return d.toISOString().slice(0, 10)
  }
  if (rangeId === 'month') {
    const d = new Date(now); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 10)
  }
  if (rangeId === '3month') {
    const d = new Date(now); d.setMonth(d.getMonth() - 3); return d.toISOString().slice(0, 10)
  }
  return null
}

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

function dayLabel(dateStr) {
  const today     = new Date().toISOString().slice(0, 10)
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  if (dateStr === today)     return 'Today'
  if (dateStr === yesterday) return 'Yesterday'
  return formatDate(dateStr)
}

function groupByDate(articles) {
  const groups = {}
  for (const a of articles) {
    if (!groups[a.date]) groups[a.date] = []
    groups[a.date].push(a)
  }
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a))
}

function PageNumbers({ page, total, onChange }) {
  if (total <= 1) return null
  const pages = []
  const delta = 2
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= page - delta && i <= page + delta)) {
      pages.push(i)
    }
  }
  const withEllipsis = []
  let prev = null
  for (const p of pages) {
    if (prev && p - prev > 1) withEllipsis.push('…')
    withEllipsis.push(p)
    prev = p
  }

  const btn = (content, active, disabled, onClick) => (
    <button
      key={content}
      onClick={onClick}
      disabled={disabled}
      style={{
        minWidth: '34px', height: '34px', padding: '0 6px',
        border: `1.5px solid ${active ? '#6366f1' : '#e2e8f0'}`,
        borderRadius: '7px', background: active ? '#6366f1' : disabled ? '#f8fafc' : 'white',
        color: active ? 'white' : disabled ? '#cbd5e1' : '#475569',
        cursor: disabled ? 'default' : 'pointer', fontSize: '0.82rem', fontWeight: active ? 700 : 500,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {content}
    </button>
  )

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', marginTop: '2rem', flexWrap: 'wrap' }}>
      {btn(<ChevronLeft size={15} />, false, page === 1,  () => onChange(page - 1))}
      {withEllipsis.map((p, i) =>
        p === '…'
          ? <span key={`e${i}`} style={{ padding: '0 4px', color: '#94a3b8', fontSize: '0.82rem' }}>…</span>
          : btn(p, p === page, false, () => onChange(p))
      )}
      {btn(<ChevronRight size={15} />, false, page === total, () => onChange(page + 1))}
    </div>
  )
}

export default function CurrentAffairsHome() {
  const navigate = useNavigate()
  const { published } = useCurrentAffairs()

  const [examFilter,     setExamFilter]     = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [dateRange,      setDateRange]      = useState('all')
  const [search,         setSearch]         = useState('')
  const [page,           setPage]           = useState(1)

  usePageSEO({
    title: 'Daily Current Affairs — KAS & IAS Exam Preparation',
    description: 'Exam-oriented daily current affairs for KAS and IAS aspirants. Key facts, MCQ practice, and exam relevance for every topic.',
  })

  const resetPage = () => setPage(1)

  const filtered = useMemo(() => {
    const threshold = getDateThreshold(dateRange)
    const q = search.trim().toLowerCase()
    return published.filter(a => {
      if (examFilter !== 'All' && a.examType !== examFilter && a.examType !== 'Both') return false
      if (categoryFilter !== 'All' && a.category !== categoryFilter) return false
      if (threshold && a.date < threshold) return false
      if (q && !a.title.toLowerCase().includes(q) && !(a.summary || '').toLowerCase().includes(q)) return false
      return true
    })
  }, [published, examFilter, categoryFilter, dateRange, search])

  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage    = Math.min(page, totalPages)
  const pageSlice   = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const grouped     = useMemo(() => groupByDate(pageSlice), [pageSlice])

  const activeFilters = [examFilter !== 'All', categoryFilter !== 'All', dateRange !== 'all', search.trim() !== ''].filter(Boolean).length

  const clearAll = () => { setExamFilter('All'); setCategoryFilter('All'); setDateRange('all'); setSearch(''); resetPage() }

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
          <TrendingUp size={20} color="#6366f1" />
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1e293b' }}>Daily Current Affairs</h1>
        </div>
        <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
          Exam-oriented summaries with key facts and MCQ practice — updated daily
        </p>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1rem' }}>
        <Search size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
        <input
          value={search}
          onChange={e => { setSearch(e.target.value); resetPage() }}
          placeholder="Search by title or keyword…"
          style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '10px', padding: '0.6rem 2.2rem 0.6rem 2.3rem', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box', background: 'white', color: '#1e293b' }}
          onFocus={e => e.target.style.borderColor = '#6366f1'}
          onBlur={e => e.target.style.borderColor = '#e2e8f0'}
        />
        {search && (
          <button onClick={() => { setSearch(''); resetPage() }} style={{ position: 'absolute', right: '0.7rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', padding: '2px' }}>
            <X size={15} />
          </button>
        )}
      </div>

      {/* Filter rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
        {/* Exam filter */}
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#94a3b8', minWidth: '50px' }}>EXAM</span>
          {[{ id: 'All', label: 'All' }, { id: 'KAS', label: '🏛️ KAS' }, { id: 'UPSC', label: '🇮🇳 UPSC' }, { id: 'Both', label: '⭐ Common' }].map(f => (
            <button key={f.id} onClick={() => { setExamFilter(f.id); resetPage() }} style={{ padding: '0.3rem 0.8rem', borderRadius: '999px', border: '1.5px solid', borderColor: examFilter === f.id ? '#6366f1' : '#e2e8f0', background: examFilter === f.id ? '#6366f1' : 'white', color: examFilter === f.id ? 'white' : '#475569', fontWeight: 500, cursor: 'pointer', fontSize: '0.8rem' }}>
              {f.label}
            </button>
          ))}
        </div>

        {/* Date range filter */}
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#94a3b8', minWidth: '50px' }}>DATE</span>
          {DATE_RANGES.map(r => (
            <button key={r.id} onClick={() => { setDateRange(r.id); resetPage() }} style={{ padding: '0.3rem 0.8rem', borderRadius: '999px', border: '1.5px solid', borderColor: dateRange === r.id ? '#0ea5e9' : '#e2e8f0', background: dateRange === r.id ? '#0ea5e9' : 'white', color: dateRange === r.id ? 'white' : '#475569', fontWeight: 500, cursor: 'pointer', fontSize: '0.8rem' }}>
              {r.label}
            </button>
          ))}
        </div>

        {/* Category chips */}
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#94a3b8', minWidth: '50px' }}>TOPIC</span>
          <button onClick={() => { setCategoryFilter('All'); resetPage() }} style={{ padding: '0.25rem 0.7rem', borderRadius: '999px', border: '1px solid', borderColor: categoryFilter === 'All' ? '#1e293b' : '#e2e8f0', background: categoryFilter === 'All' ? '#1e293b' : 'white', color: categoryFilter === 'All' ? 'white' : '#64748b', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 500 }}>
            All
          </button>
          {CATEGORIES.map(cat => {
            const color  = CATEGORY_COLORS[cat] || '#6366f1'
            const active = categoryFilter === cat
            return (
              <button key={cat} onClick={() => { setCategoryFilter(cat); resetPage() }} style={{ padding: '0.25rem 0.7rem', borderRadius: '999px', border: `1px solid ${active ? color : '#e2e8f0'}`, background: active ? color : 'white', color: active ? 'white' : '#64748b', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 500 }}>
                {cat}
              </button>
            )
          })}
        </div>
      </div>

      {/* Results summary + clear */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
          {filtered.length === 0
            ? 'No articles found'
            : `${filtered.length} article${filtered.length !== 1 ? 's' : ''} · page ${safePage} of ${totalPages}`
          }
        </span>
        {activeFilters > 0 && (
          <button onClick={clearAll} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'none', border: '1px solid #e2e8f0', borderRadius: '999px', padding: '0.25rem 0.7rem', cursor: 'pointer', fontSize: '0.75rem', color: '#64748b' }}>
            <X size={12} /> Clear filters ({activeFilters})
          </button>
        )}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#94a3b8' }}>
          <TrendingUp size={36} style={{ margin: '0 auto 1rem', display: 'block', opacity: 0.3 }} />
          <p style={{ fontWeight: 500 }}>No articles found for these filters</p>
          <button onClick={clearAll} style={{ marginTop: '0.75rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', padding: '0.5rem 1.1rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
            Clear all filters
          </button>
        </div>
      ) : (
        <>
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
                        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                          <span style={{ background: `${color}15`, color, borderRadius: '5px', padding: '2px 8px', fontSize: '0.72rem', fontWeight: 700 }}>{article.category}</span>
                          <span style={{ background: article.examType === 'KAS' ? '#fef3c7' : article.examType === 'UPSC' ? '#eff6ff' : '#f0fdf4', color: article.examType === 'KAS' ? '#92400e' : article.examType === 'UPSC' ? '#1e40af' : '#15803d', borderRadius: '5px', padding: '2px 8px', fontSize: '0.72rem', fontWeight: 600 }}>
                            {article.examType === 'Both' ? 'KAS + UPSC' : article.examType}
                          </span>
                        </div>
                        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem', lineHeight: 1.4 }}>{article.title}</h3>
                        <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.6, marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {article.summary}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{article.sourceName}</span>
                          <span style={{ fontSize: '0.78rem', color, fontWeight: 600 }}>Read →</span>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {(idx + 1) % 2 === 0 && (
                  <AdSlot slotId="XXXXXXXXXX" style={{ marginTop: '1.5rem' }} />
                )}
              </div>
            ))}
          </div>

          <PageNumbers page={safePage} total={totalPages} onChange={p => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />

          {totalPages > 1 && (
            <div style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '0.78rem', color: '#94a3b8' }}>
              Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} articles
            </div>
          )}
        </>
      )}
    </div>
  )
}
