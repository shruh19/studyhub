import { useState, useEffect } from 'react'
import { ExternalLink, RefreshCw, Bookmark } from 'lucide-react'
import { NEWS_SOURCES, EPAPER_LINKS } from '../../data/newsSources'
import { useNotes } from '../../hooks/useNotes'
import { usePageSEO } from '../../hooks/usePageSEO'

const RSS2JSON = 'https://api.rss2json.com/v1/api.json?rss_url='
const CORS_PROXY = 'https://api.allorigins.win/get?url='

function parseRssXml(xmlString) {
  const parser = new DOMParser()
  const xml = parser.parseFromString(xmlString, 'text/xml')
  const items = [...xml.querySelectorAll('item')].slice(0, 15)
  return items.map(item => {
    const getText = (tag) => item.querySelector(tag)?.textContent?.trim() || ''
    const link = getText('link') || item.querySelector('link')?.getAttribute('href') || ''
    const description = getText('description') || getText('summary') || getText('content')
    return {
      title: getText('title'),
      link,
      pubDate: getText('pubDate') || getText('published') || getText('updated'),
      summary: description.replace(/<[^>]*>/g, '').slice(0, 300),
    }
  }).filter(item => item.title)
}

export default function NewsHome() {
  usePageSEO({
    title: 'Daily Current Affairs — KAS & IAS News',
    description: 'Daily current affairs headlines from The Hindu, PIB, Deccan Herald and more for KAS and IAS/UPSC exam preparation. Stay updated on important news.',
  })
  const [activeSource, setActiveSource] = useState(NEWS_SOURCES[0])
  const [headlines, setHeadlines] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('news')
  const { addNote } = useNotes()
  const [saved, setSaved] = useState({})

  const [lastFetched, setLastFetched] = useState(null)

  const fetchNews = async (source) => {
    setLoading(true)
    setError('')
    setHeadlines([])
    try {
      // Try rss2json first
      let items = null
      try {
        const res = await fetch(`${RSS2JSON}${encodeURIComponent(source.rssUrl)}&count=15`)
        const data = await res.json()
        if (data.status === 'ok' && data.items?.length) {
          items = data.items.map(item => ({
            title: item.title,
            link: item.link,
            pubDate: item.pubDate,
            summary: item.description?.replace(/<[^>]*>/g, '').slice(0, 300) || '',
          }))
        }
      } catch { /* fall through to CORS proxy */ }

      // Fallback: fetch RSS directly via CORS proxy and parse XML
      if (!items) {
        const res = await fetch(`${CORS_PROXY}${encodeURIComponent(source.rssUrl)}`)
        const data = await res.json()
        if (!data.contents) throw new Error('Could not fetch feed')
        items = parseRssXml(data.contents)
      }

      if (!items || items.length === 0) throw new Error('No headlines found')
      setHeadlines(items)
      setLastFetched(new Date())
    } catch (err) {
      setError(`Could not load headlines. Please try again later. (${err.message})`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'news') fetchNews(activeSource)
  }, [activeSource, activeTab])

  const handleSaveToNotes = (item) => {
    addNote({
      title: `Current Affairs: ${item.title}`,
      content: `**Source:** ${activeSource.name}\n**Date:** ${item.pubDate || new Date().toLocaleDateString()}\n\n**Headline:** ${item.title}\n\n**Summary:**\n${item.summary || ''}\n\n**Link:** ${item.link}`,
      subject: 'Current Affairs',
    })
    setSaved(s => ({ ...s, [item.link]: true }))
  }

  const categories = [...new Set(EPAPER_LINKS.map(l => l.category))]

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' }}>Daily News</h1>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Live headlines and e-newspaper quick links</p>

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {['news', 'epapers'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: '8px', border: 'none',
              background: activeTab === tab ? '#6366f1' : '#f1f5f9',
              color: activeTab === tab ? 'white' : '#475569',
              cursor: 'pointer', fontWeight: 500, fontSize: '0.875rem',
            }}
          >
            {tab === 'news' ? '📰 RSS Headlines' : '📄 E-Papers'}
          </button>
        ))}
      </div>

      {activeTab === 'news' && (
        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '1.5rem' }}>
          {/* Source list */}
          <div>
            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Sources</p>
            {NEWS_SOURCES.map(source => (
              <button
                key={source.id}
                onClick={() => setActiveSource(source)}
                style={{
                  width: '100%', textAlign: 'left', padding: '0.6rem 0.75rem', borderRadius: '8px',
                  border: '1px solid', borderColor: activeSource.id === source.id ? '#6366f1' : '#e2e8f0',
                  background: activeSource.id === source.id ? '#eff6ff' : 'white',
                  cursor: 'pointer', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
                  fontSize: '0.85rem', color: activeSource.id === source.id ? '#3730a3' : '#475569', fontWeight: activeSource.id === source.id ? 500 : 400,
                }}
              >
                <span>{source.icon}</span> {source.name}
              </button>
            ))}
          </div>

          {/* Headlines */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '2px' }}>{activeSource.name}</h2>
                {lastFetched && (
                  <p style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                    Fetched at {lastFetched.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })} · Articles update throughout the day
                  </p>
                )}
              </div>
              <button onClick={() => fetchNews(activeSource)} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.6rem', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '0.8rem', color: '#6366f1' }}>
                <RefreshCw size={13} /> Refresh
              </button>
            </div>

            {loading && <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Loading headlines...</p>}
            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', padding: '1rem', color: '#dc2626', fontSize: '0.875rem' }}>
                {error}
              </div>
            )}

            {headlines.map((item, i) => (
              <div key={i} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div style={{ flex: 1 }}>
                    <a href={item.link} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                      <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1e293b', lineHeight: 1.5, marginBottom: '0.4rem' }}>{item.title}</h3>
                    </a>
                    {item.summary && (
                      <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {item.summary}
                      </p>
                    )}
                    {item.pubDate && (
                      <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.4rem' }}>
                        {new Date(item.pubDate).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                      </p>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flexShrink: 0 }}>
                    <a href={item.link} target="_blank" rel="noreferrer">
                      <button style={{ padding: '0.3rem 0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.75rem', color: '#6366f1' }}>
                        <ExternalLink size={12} /> Read
                      </button>
                    </a>
                    <button
                      onClick={() => handleSaveToNotes(item)}
                      style={{ padding: '0.3rem 0.5rem', border: '1px solid', borderColor: saved[item.link] ? '#86efac' : '#e2e8f0', borderRadius: '6px', background: saved[item.link] ? '#d1fae5' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.75rem', color: saved[item.link] ? '#059669' : '#64748b' }}
                    >
                      <Bookmark size={12} /> {saved[item.link] ? 'Saved' : 'Note'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'epapers' && (
        <div>
          {categories.map(cat => (
            <div key={cat} style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>{cat}</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
                {EPAPER_LINKS.filter(l => l.category === cat).map(link => (
                  <a key={link.url} href={link.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                    <div
                      style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'all 0.1s' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(99,102,241,0.1)' }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none' }}
                    >
                      <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#1e293b' }}>{link.name}</span>
                      <ExternalLink size={14} color="#94a3b8" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
