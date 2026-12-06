import { useState, useEffect } from 'react'
import { FileText, ExternalLink, Download, AlertCircle } from 'lucide-react'
import { PYQ_PRELIMS, PYQ_MAINS, PYQ_SOURCES } from '../../data/pyqData'
import { api } from '../../api/studyhubApi'
import AdSlot from '../AdSlot'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const LANG_COLOR = { EN: { bg: '#eff6ff', text: '#1d4ed8' }, KN: { bg: '#fdf4ff', text: '#7e22ce' } }

function proxyUrl(paperUrl) {
  return `${API_URL}/pyq/proxy?url=${encodeURIComponent(paperUrl)}`
}

function PaperCard({ paper }) {
  const src = PYQ_SOURCES[paper.source]
  const [downloading, setDownloading] = useState(false)
  const [dlError, setDlError] = useState(null)

  const handleDownload = async (e) => {
    e.preventDefault()
    if (!paper.download) {
      window.open(paper.url, '_blank', 'noreferrer')
      return
    }
    setDownloading(true)
    setDlError(null)
    try {
      const res = await fetch(proxyUrl(paper.url))
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setDlError(data.detail || 'Download failed — please try again.')
        setDownloading(false)
        return
      }
      const blob = await res.blob()
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = paper.name.replace(/[^a-z0-9 ]/gi, '').replace(/\s+/g, '_') + '.pdf'
      link.click()
      URL.revokeObjectURL(link.href)
    } catch {
      setDlError('Could not connect. Please try again.')
    }
    setDownloading(false)
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: '1rem',
      padding: '0.9rem 1.1rem',
      border: '1px solid #e2e8f0', borderRadius: '10px',
      background: 'white', transition: 'box-shadow 0.15s',
      flexDirection: 'column',
    }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.07)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '100%' }}>
        <div style={{ background: '#f1f5f9', borderRadius: '8px', padding: '8px', flexShrink: 0, display: 'flex' }}>
          <FileText size={18} color="#64748b" />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1e293b', marginBottom: '0.3rem' }}>
            {paper.name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            {paper.lang.map(l => (
              <span key={l} style={{ background: LANG_COLOR[l].bg, color: LANG_COLOR[l].text, fontSize: '0.68rem', fontWeight: 700, padding: '1px 7px', borderRadius: '999px' }}>
                {l}
              </span>
            ))}
            <span style={{ background: src.bg, color: src.color, fontSize: '0.68rem', fontWeight: 600, padding: '1px 7px', borderRadius: '999px' }}>
              {src.label}
            </span>
          </div>
          {paper.note && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.3rem' }}>
              <AlertCircle size={11} color="#f59e0b" />
              <span style={{ fontSize: '0.72rem', color: '#92400e' }}>{paper.note}</span>
            </div>
          )}
        </div>

        <button
          onClick={handleDownload}
          disabled={downloading}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.35rem',
            padding: '0.45rem 0.9rem',
            background: downloading
              ? '#94a3b8'
              : paper.download
                ? 'linear-gradient(135deg, #10b981, #059669)'
                : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: 'white', border: 'none', borderRadius: '8px',
            fontSize: '0.8rem', fontWeight: 600, cursor: downloading ? 'wait' : 'pointer',
            flexShrink: 0,
          }}>
          {downloading
            ? 'Loading…'
            : paper.download
              ? <><Download size={13} /> Download</>
              : <><ExternalLink size={13} /> View</>}
        </button>
      </div>

      {dlError && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', padding: '0.4rem 0.75rem', width: '100%' }}>
          <AlertCircle size={13} color="#dc2626" />
          <span style={{ fontSize: '0.78rem', color: '#dc2626' }}>{dlError}</span>
        </div>
      )}
    </div>
  )
}

function YearSection({ cycleData }) {
  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {cycleData.papers.map(paper => <PaperCard key={paper.id} paper={paper} />)}
      </div>
    </div>
  )
}

function KASContent() {
  const [tab,     setTab]     = useState('prelims')
  const [selYear, setSelYear] = useState('2026')
  const [dbPapers, setDbPapers] = useState([])

  // Fetch DB-added papers for current exam+stage and merge with hardcoded
  useEffect(() => {
    api.getPYQPapers('kas', tab)
      .then(p => setDbPapers(Array.isArray(p) ? p : []))
      .catch(() => setDbPapers([]))
  }, [tab])

  const hardcoded = tab === 'prelims' ? PYQ_PRELIMS : PYQ_MAINS

  // Merge: add DB papers into their year groups (or new groups)
  const dbByYear = {}
  dbPapers.forEach(p => {
    if (!dbByYear[p.year]) dbByYear[p.year] = []
    dbByYear[p.year].push({ id: p.id, name: p.name, lang: p.lang, source: p.source, url: p.url, download: p.download, note: p.note || undefined })
  })
  const merged = hardcoded.map(yr => ({
    ...yr,
    papers: [...yr.papers, ...(dbByYear[yr.year] || [])],
  }))
  Object.entries(dbByYear).forEach(([year, papers]) => {
    if (!merged.find(y => y.year === year)) merged.push({ year, papers })
  })
  merged.sort((a, b) => Number(b.year) - Number(a.year))
  const years      = merged.map(d => d.year)
  const activeYear = years.includes(selYear) ? selYear : years[0]
  const cycleData  = merged.find(d => d.year === activeYear)

  const totalYears  = new Set(merged.flatMap(d => [d.year])).size
  const totalPapers = merged.reduce((s, c) => s + c.papers.length, 0)

  return (
    <>
      {/* Stats strip */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        {[
          { value: `${totalYears}`,  label: 'Exam cycles', color: '#6366f1' },
          { value: '2',              label: 'Exam stages',  color: '#0ea5e9' },
          { value: `${totalPapers}`, label: 'Paper links',  color: '#10b981' },
          { value: 'EN / KN',        label: 'Languages',    color: '#f59e0b' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.65rem 1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: s.color }}>{s.value}</span>
            <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Prelims / Mains tabs */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.25rem', background: '#f1f5f9', borderRadius: '10px', padding: '4px', width: 'fit-content' }}>
        {[{ id: 'prelims', label: 'Prelims' }, { id: 'mains', label: 'Mains' }].map(t => (
          <button key={t.id}
            onClick={() => { setTab(t.id); setSelYear(t.id === 'prelims' ? (PYQ_PRELIMS[0]?.year || '') : (PYQ_MAINS[0]?.year || '')) }}
            style={{ padding: '0.45rem 1.25rem', borderRadius: '8px', border: 'none', background: tab === t.id ? 'white' : 'transparent', color: tab === t.id ? '#4f46e5' : '#64748b', fontWeight: tab === t.id ? 700 : 500, cursor: 'pointer', fontSize: '0.875rem', boxShadow: tab === t.id ? '0 1px 4px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.15s' }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Year pills */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.8rem', color: '#94a3b8', alignSelf: 'center', marginRight: '0.25rem' }}>Select year:</span>
        {years.map(y => (
          <button key={y} onClick={() => setSelYear(y)}
            style={{ padding: '0.35rem 0.9rem', borderRadius: '999px', border: '1.5px solid', borderColor: activeYear === y ? '#6366f1' : '#e2e8f0', background: activeYear === y ? '#6366f1' : 'white', color: activeYear === y ? 'white' : '#475569', fontSize: '0.84rem', fontWeight: activeYear === y ? 700 : 500, cursor: 'pointer', transition: 'all 0.15s' }}
          >
            {y}
          </button>
        ))}
      </div>

      {/* Papers */}
      {cycleData && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>
              {activeYear} – {tab === 'prelims' ? 'Prelims' : 'Mains'}
            </h2>
            <span style={{ background: '#f1f5f9', color: '#64748b', fontSize: '0.75rem', padding: '2px 8px', borderRadius: '999px' }}>
              {cycleData.papers.length} paper{cycleData.papers.length !== 1 ? 's' : ''}
            </span>
          </div>
          <YearSection cycleData={cycleData} />
        </div>
      )}

      {/* Disclaimer */}
      <div style={{ marginTop: '2rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '1rem 1.1rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <AlertCircle size={16} color="#d97706" style={{ flexShrink: 0, marginTop: '1px' }} />
        <p style={{ fontSize: '0.8rem', color: '#92400e', lineHeight: 1.6 }}>
          PDFs are served directly from StudyHub — no third-party site visit required.
          2026 papers are not yet available as the exam was recently held.
          KPSC official PDFs are linked where available.
        </p>
      </div>

      {/* PYQ bottom ad — replace slotId with your AdSense ad unit ID */}
      <AdSlot slotId="XXXXXXXXXX" style={{ marginTop: '0.5rem' }} />
    </>
  )
}

function IASContent() {
  const [tab,     setTab]     = useState('prelims')
  const [selYear, setSelYear] = useState('')
  const [dbPapers, setDbPapers] = useState([])

  useEffect(() => {
    api.getPYQPapers('ias', tab)
      .then(p => { const data = Array.isArray(p) ? p : []; setDbPapers(data); if (data.length) setSelYear(data[0].year) })
      .catch(() => setDbPapers([]))
  }, [tab])

  const dbByYear = {}
  dbPapers.forEach(p => {
    if (!dbByYear[p.year]) dbByYear[p.year] = []
    dbByYear[p.year].push({ id: p.id, name: p.name, lang: p.lang, source: p.source, url: p.url, download: p.download, note: p.note || undefined })
  })
  const merged = Object.entries(dbByYear).map(([year, papers]) => ({ year, papers })).sort((a, b) => Number(b.year) - Number(a.year))
  const years      = merged.map(d => d.year)
  const activeYear = years.includes(selYear) ? selYear : years[0]
  const cycleData  = merged.find(d => d.year === activeYear)

  if (dbPapers.length === 0) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '40vh', textAlign: 'center', padding: '2rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
      <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' }}>IAS / UPSC Papers — Coming Soon</h2>
      <p style={{ fontSize: '0.875rem', color: '#64748b', maxWidth: '380px', lineHeight: 1.6 }}>
        UPSC Civil Services Prelims and Mains papers will be added here. Check back soon.
      </p>
    </div>
  )

  return (
    <>
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.25rem', background: '#f1f5f9', borderRadius: '10px', padding: '4px', width: 'fit-content' }}>
        {[{ id: 'prelims', label: 'Prelims' }, { id: 'mains', label: 'Mains' }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: '0.45rem 1.25rem', borderRadius: '8px', border: 'none', background: tab === t.id ? 'white' : 'transparent', color: tab === t.id ? '#4f46e5' : '#64748b', fontWeight: tab === t.id ? 700 : 500, cursor: 'pointer', fontSize: '0.875rem', boxShadow: tab === t.id ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}>
            {t.label}
          </button>
        ))}
      </div>
      {years.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {years.map(y => (
            <button key={y} onClick={() => setSelYear(y)}
              style={{ padding: '0.35rem 0.9rem', borderRadius: '999px', border: '1.5px solid', borderColor: activeYear === y ? '#6366f1' : '#e2e8f0', background: activeYear === y ? '#6366f1' : 'white', color: activeYear === y ? 'white' : '#475569', fontSize: '0.84rem', fontWeight: activeYear === y ? 700 : 500, cursor: 'pointer' }}>
              {y}
            </button>
          ))}
        </div>
      )}
      {cycleData && <YearSection cycleData={cycleData} />}
    </>
  )
}

export default function PYQHome() {
  const [exam, setExam] = useState('kas')

  return (
    <div style={{ padding: '2rem', maxWidth: '860px', margin: '0 auto' }}>

      {/* Page header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.3rem' }}>
          Previous Year Question Papers
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
          Practise actual examination papers and understand question trends.
        </p>
      </div>

      {/* KAS / IAS top-level tabs */}
      <div style={{ display: 'flex', gap: '0', marginBottom: '1.75rem', borderBottom: '2px solid #e2e8f0' }}>
        {[
          { id: 'kas', label: 'KAS (Karnataka)', badge: 'KPSC' },
          { id: 'ias', label: 'IAS / UPSC',      badge: 'Coming soon' },
        ].map(t => (
          <button key={t.id} onClick={() => setExam(t.id)}
            style={{
              padding: '0.6rem 1.25rem', border: 'none', background: 'transparent', cursor: 'pointer',
              fontSize: '0.9rem', fontWeight: exam === t.id ? 700 : 500,
              color: exam === t.id ? '#4f46e5' : '#64748b',
              borderBottom: exam === t.id ? '2px solid #6366f1' : '2px solid transparent',
              marginBottom: '-2px', transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', gap: '0.4rem',
            }}
          >
            {t.label}
            <span style={{ background: exam === t.id ? '#ede9fe' : '#f1f5f9', color: exam === t.id ? '#6d28d9' : '#94a3b8', fontSize: '0.65rem', fontWeight: 700, padding: '1px 6px', borderRadius: '999px' }}>
              {t.badge}
            </span>
          </button>
        ))}
      </div>

      {exam === 'kas' ? <KASContent /> : <IASContent />}
    </div>
  )
}
