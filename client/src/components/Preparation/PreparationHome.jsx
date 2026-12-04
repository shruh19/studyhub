import { useState, useEffect } from 'react'
import { usePageSEO } from '../../hooks/usePageSEO'

const CORS_PROXY = 'https://api.allorigins.win/raw?url='

const OFFICIAL_SOURCES = {
  kas: {
    name: 'KPSC — Karnataka PSC',
    siteUrl: 'https://kpsc.kar.nic.in/',
    notifUrl: 'https://kpsc.kar.nic.in/new_web/notifications.aspx',
    rssUrl: 'https://news.google.com/rss/search?q=KPSC+Karnataka+notification+recruitment&hl=en-IN&gl=IN&ceid=IN:en',
    color: '#6366f1',
    icon: '🏛️',
  },
  ias: {
    name: 'UPSC — Union PSC',
    siteUrl: 'https://upsc.gov.in/',
    notifUrl: 'https://upsc.gov.in/whatsnew',
    rssUrl: 'https://news.google.com/rss/search?q=UPSC+Civil+Services+notification+official&hl=en-IN&gl=IN&ceid=IN:en',
    color: '#0ea5e9',
    icon: '🇮🇳',
  },
}

function parseRssXml(xml) {
  const doc = new DOMParser().parseFromString(xml, 'text/xml')
  return [...doc.querySelectorAll('item')].slice(0, 15).map(item => {
    const getText = (tag) => item.getElementsByTagName(tag)[0]?.textContent?.trim() || ''
    // Google News puts URL as text content of <link> (a text node sibling)
    const linkEl = item.getElementsByTagName('link')[0]
    const link = linkEl?.textContent || linkEl?.nextSibling?.nodeValue?.trim() || getText('guid') || ''
    const sourceEl = item.getElementsByTagName('source')[0]
    return {
      title: getText('title').replace(/^<!\[CDATA\[|\]\]>$/g, ''),
      link: link.replace(/^<!\[CDATA\[|\]\]>$/g, ''),
      pubDate: getText('pubDate'),
      source: sourceEl?.textContent?.trim() || '',
    }
  }).filter(it => it.title && it.link)
}

function useOfficialUpdates(exam) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    setItems([])
    const src = OFFICIAL_SOURCES[exam]
    fetch(`${CORS_PROXY}${encodeURIComponent(src.rssUrl)}`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text() })
      .then(xml => {
        const parsed = parseRssXml(xml)
        if (parsed.length === 0) throw new Error('No items in feed')
        setItems(parsed)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [exam])

  return { items, loading, error }
}

const ELIGIBILITY = {
  kas: {
    overview: 'KAS (Karnataka Administrative Service) is conducted by KPSC (Karnataka Public Service Commission). Officers serve the Karnataka state government in various administrative roles.',
    criteria: [
      {
        icon: '🎂', label: 'Age Limit', color: '#6366f1',
        rows: [
          { cat: 'General (OC)', value: '21 – 35 years' },
          { cat: 'OBC (Category 2A, 2B, 3A, 3B)', value: '21 – 38 years' },
          { cat: 'SC / ST / Category 1', value: '21 – 40 years' },
          { cat: 'PwD (General)', value: '21 – 45 years' },
          { cat: 'Ex-Servicemen', value: 'Up to 45 years' },
        ],
      },
      {
        icon: '🎓', label: 'Educational Qualification', color: '#0ea5e9',
        rows: [
          { cat: 'Minimum', value: "Bachelor's Degree from any recognized university" },
          { cat: 'Preferred', value: 'Any stream — Arts, Science, Commerce, Engineering' },
          { cat: 'Final year students', value: 'Can apply but must produce degree at time of joining' },
        ],
      },
      {
        icon: '🌍', label: 'Nationality & Domicile', color: '#10b981',
        rows: [
          { cat: 'Nationality', value: 'Indian Citizen' },
          { cat: 'Domicile', value: 'Karnataka domicile required for some reserved posts' },
          { cat: 'Kannada Knowledge', value: 'Kannada language paper is compulsory in Mains' },
        ],
      },
      {
        icon: '🔄', label: 'Number of Attempts', color: '#f59e0b',
        rows: [
          { cat: 'General (OC)', value: '4 attempts' },
          { cat: 'OBC (2A, 2B, 3A, 3B)', value: '7 attempts' },
          { cat: 'SC / ST / Category 1', value: 'Unlimited (within age limit)' },
          { cat: 'PwD', value: 'Unlimited (within age limit)' },
        ],
      },
      {
        icon: '🏥', label: 'Physical Standards', color: '#8b5cf6',
        rows: [
          { cat: 'General', value: 'Must be physically and mentally fit for government service' },
          { cat: 'Medical exam', value: 'Required after final selection' },
          { cat: 'Vision', value: 'As per KPSC medical standards' },
        ],
      },
      {
        icon: '✅', label: 'Who Should Apply', color: '#dc2626',
        rows: [
          { cat: 'Ideal candidates', value: 'Those passionate about public service in Karnataka' },
          { cat: 'Background', value: 'Any graduate — no specific stream required' },
          { cat: 'Language', value: 'Must be comfortable reading/writing Kannada' },
          { cat: 'Commitment', value: 'Requires 1–2 years of dedicated preparation' },
        ],
      },
    ],
    posts: ['Deputy Commissioner (DC)', 'Assistant Commissioner (AC)', 'Tahsildar', 'Block Development Officer (BDO)', 'Commercial Tax Officer', 'Treasury Deputy Superintendent'],
    exam: { prelims: '200 marks (GS + CSAT)', mains: '1750 marks (9 papers)', interview: '200 marks', total: '1950 marks' },
  },
  ias: {
    overview: 'IAS (Indian Administrative Service) is part of the UPSC Civil Services Examination — the most prestigious competitive exam in India. IAS officers serve in the central and state governments.',
    criteria: [
      {
        icon: '🎂', label: 'Age Limit', color: '#6366f1',
        rows: [
          { cat: 'General', value: '21 – 32 years' },
          { cat: 'OBC', value: '21 – 35 years (+3 years relaxation)' },
          { cat: 'SC / ST', value: '21 – 37 years (+5 years relaxation)' },
          { cat: 'PwD (General)', value: '21 – 42 years (+10 years relaxation)' },
          { cat: 'Ex-Servicemen', value: 'Up to 37 years (varies by category)' },
          { cat: 'J&K domicile', value: '+5 years relaxation' },
        ],
      },
      {
        icon: '🎓', label: 'Educational Qualification', color: '#0ea5e9',
        rows: [
          { cat: 'Minimum', value: "Bachelor's Degree from any recognized university (UGC approved)" },
          { cat: 'Stream', value: 'Any — Arts, Science, Commerce, Engineering, Medicine, Law' },
          { cat: 'Final year students', value: 'Can appear in Prelims; degree required before Mains' },
          { cat: 'Foreign degrees', value: 'Must be recognized by Association of Indian Universities (AIU)' },
        ],
      },
      {
        icon: '🌍', label: 'Nationality', color: '#10b981',
        rows: [
          { cat: 'IAS / IPS / IFS', value: 'Must be Indian Citizen' },
          { cat: 'Other services', value: 'Citizens of Nepal, Bhutan, or Tibetan refugees (1962) may apply for certain posts' },
          { cat: 'Persons of Indian Origin (PIO)', value: 'Eligible for certain services after migration clearance' },
        ],
      },
      {
        icon: '🔄', label: 'Number of Attempts', color: '#f59e0b',
        rows: [
          { cat: 'General', value: '6 attempts' },
          { cat: 'OBC', value: '9 attempts' },
          { cat: 'SC / ST', value: 'Unlimited (within age limit)' },
          { cat: 'PwD (General/OBC)', value: '9 attempts' },
          { cat: 'PwD (SC/ST)', value: 'Unlimited (within age limit)' },
        ],
      },
      {
        icon: '🏥', label: 'Physical Standards', color: '#8b5cf6',
        rows: [
          { cat: 'General', value: 'Must be physically and mentally fit' },
          { cat: 'Medical exam', value: 'Detailed medical test after final selection' },
          { cat: 'IPS/IFS', value: 'Stricter physical standards (height, weight, vision)' },
          { cat: 'IAS', value: 'Relatively relaxed — most disabilities accommodated' },
        ],
      },
      {
        icon: '✅', label: 'Who Should Apply', color: '#dc2626',
        rows: [
          { cat: 'Ideal candidates', value: 'Those wanting to serve at national/state level administration' },
          { cat: 'Background', value: 'Any graduate — engineering, medicine, arts all equally valid' },
          { cat: 'Mindset', value: 'Must enjoy reading, current affairs, and policy analysis' },
          { cat: 'Commitment', value: 'Requires 1–3 years of full-time dedicated preparation' },
          { cat: 'Language', value: 'English or Hindi medium (Mains optional in regional language)' },
        ],
      },
    ],
    posts: ['District Collector / DM', 'Secretary to Government', 'Commissioner', 'Chief Secretary', 'Cabinet Secretary', "India's Ambassador (IFS)"],
    exam: { prelims: '400 marks (GS I + CSAT)', mains: '1750 marks (9 papers)', interview: '275 marks', total: '2025 marks' },
  },
}

const IAS_TIMELINE = [
  {
    phase: 'Phase 1',
    title: 'Foundation (Months 1–3)',
    color: '#6366f1',
    steps: [
      { label: 'Understand the Syllabus', detail: 'Download UPSC official syllabus. Read Prelims GS I & II (CSAT) + Mains syllabus carefully. Identify overlap with your optional subject.' },
      { label: 'Choose Resources', detail: 'NCERT Books (6th–12th) for History, Geography, Polity, Science. Laxmikanth for Polity, Spectrum for Modern History, GC Leong for Geography.' },
      { label: 'Build NCERT Base', detail: 'Read all NCERT books first. Make short notes while reading. Focus on concepts, not rote learning.' },
      { label: 'Start The Hindu / PIB Daily', detail: 'Read newspaper for 1 hour daily. Note important current affairs. Start a Current Affairs notebook.' },
    ],
  },
  {
    phase: 'Phase 2',
    title: 'Subject Preparation (Months 4–8)',
    color: '#0ea5e9',
    steps: [
      { label: 'History & Culture', detail: 'Ancient → Medieval → Modern History. Art & Culture (Nitin Singhania). Previous Year Questions subject-wise.' },
      { label: 'Geography', detail: 'Physical Geography (GC Leong), Indian Geography (NCERT + Atlas). Practice map-based questions.' },
      { label: 'Polity & Governance', detail: 'Laxmikanth Indian Polity (all chapters). Read Constitution articles. Practice MCQs daily.' },
      { label: 'Economy', detail: 'NCERT Economics (11th–12th). Ramesh Singh Indian Economy. Budget & Economic Survey highlights.' },
      { label: 'Environment & Science', detail: 'Shankar IAS Environment. NCERT Science basics. Current environment events (COP, NGT orders).' },
      { label: 'Optional Subject', detail: 'Start optional subject preparation in parallel. Solve previous 10 years papers. Join test series if possible.' },
    ],
  },
  {
    phase: 'Phase 3',
    title: 'Prelims Prep (Months 9–11)',
    color: '#f59e0b',
    steps: [
      { label: 'Mock Tests', detail: 'Solve at least 3–4 full mock tests per week. Analyze mistakes. Time yourself strictly (2 hrs).' },
      { label: 'Previous Year Papers', detail: 'Solve all UPSC Prelims PYQs from 2010–present. Identify repeating topics and pattern.' },
      { label: 'CSAT Practice', detail: 'Practice comprehension, logical reasoning, basic maths. Aim for 33%+ in CSAT (qualifying only).' },
      { label: 'Rapid Revision', detail: 'Revise short notes 3–4 times. Revise static subjects (Polity, History, Geography) every 2 weeks.' },
    ],
  },
  {
    phase: 'Phase 4',
    title: 'Mains Preparation (Post-Prelims)',
    color: '#10b981',
    steps: [
      { label: 'Answer Writing Practice', detail: 'Write 2–3 answers daily. Use Introduction → Body → Conclusion format. Practice within word limits (150 / 250 words).' },
      { label: 'Essay Writing', detail: 'Practice 1 essay per week. Cover multidimensional aspects. Use data, quotes and case studies.' },
      { label: 'Ethics Paper (GS IV)', detail: 'Read Lexicon Ethics. Practice case studies. Use real examples from governance and public life.' },
      { label: 'Optional Subject Mains', detail: 'Complete optional syllabus. Solve previous 7 years papers. Join optional test series.' },
    ],
  },
  {
    phase: 'Phase 5',
    title: 'Interview Preparation',
    color: '#8b5cf6',
    steps: [
      { label: 'DAF (Detailed Application Form)', detail: 'Know every detail you filled in DAF. Expect questions on hometown, college, hobbies, work experience.' },
      { label: 'Current Affairs & Opinions', detail: 'Form balanced opinions on national issues. Practice articulating views clearly and confidently.' },
      { label: 'Mock Interviews', detail: 'Appear in at least 5–10 mock interviews. Record yourself. Work on body language and communication.' },
      { label: 'Personality Development', detail: "Stay calm under pressure. Be honest about what you don't know. Show administrative aptitude and empathy." },
    ],
  },
]

const KAS_TIMELINE = [
  {
    phase: 'Phase 1',
    title: 'Foundation (Months 1–2)',
    color: '#6366f1',
    steps: [
      { label: 'Understand KAS Syllabus', detail: 'Download KPSC official KAS syllabus. KAS Prelims has GS Paper I & II. Mains has 9 papers including Kannada/English language papers.' },
      { label: 'Karnataka Focus Resources', detail: 'NCERT + Karnataka State Board textbooks. Karnataka History (Suryanath Kamath). Karnataka Rajyashastra for state polity.' },
      { label: 'Build Base with NCERTs', detail: 'Read NCERT books 6th–12th for all GS subjects. Special focus on Karnataka geography, history and culture.' },
      { label: 'Start Prajavani / Deccan Herald Daily', detail: 'Read Deccan Herald or Prajavani (Kannada) daily. Focus on Karnataka government schemes, news and policy.' },
    ],
  },
  {
    phase: 'Phase 2',
    title: 'Subject Preparation (Months 3–7)',
    color: '#0ea5e9',
    steps: [
      { label: 'Karnataka History & Culture', detail: 'Hoysala, Vijayanagara, Bahmani, Mysore kingdoms. Freedom movement in Karnataka. Art, architecture and culture of Karnataka.' },
      { label: 'Karnataka Geography', detail: 'Districts, rivers, Western Ghats, wildlife sanctuaries. Agriculture, minerals, irrigation projects of Karnataka.' },
      { label: 'Karnataka Polity & Administration', detail: 'Karnataka Panchayat Raj Act. State Budget, BBMP, BDA. Chief Ministers and important state legislation.' },
      { label: 'General Studies (National)', detail: 'Indian Polity (Laxmikanth), Economy (Ramesh Singh), Environment, Science & Technology.' },
      { label: 'Kannada Language Paper', detail: 'Practice essay writing, précis, translation in Kannada. Study Kannada grammar. Read classic Kannada literature.' },
      { label: 'Optional Subject', detail: 'Choose optional based on background. History, Political Science, Kannada Literature are popular choices.' },
    ],
  },
  {
    phase: 'Phase 3',
    title: 'Prelims Prep (Months 8–10)',
    color: '#f59e0b',
    steps: [
      { label: 'KAS Previous Year Papers', detail: 'Solve all KPSC KAS Prelims PYQs from 2010 onwards. Notice heavy weightage on Karnataka-specific questions.' },
      { label: 'Mock Tests', detail: 'Join KAS-specific mock test series. Focus on Karnataka GK, current affairs and state governance.' },
      { label: 'Karnataka Current Affairs', detail: 'Compile monthly current affairs focusing on Karnataka. Government schemes, appointments, awards from the state.' },
      { label: 'Revision Strategy', detail: 'Revise Karnataka-specific topics every 10 days. Make a one-page summary for each subject.' },
    ],
  },
  {
    phase: 'Phase 4',
    title: 'Mains Preparation (Post-Prelims)',
    color: '#10b981',
    steps: [
      { label: 'Answer Writing in Kannada/English', detail: 'Practice writing answers in Kannada for language papers. English answers for GS papers. Practice within word limits.' },
      { label: 'Karnataka Specific Essays', detail: 'Practice essays on Karnataka development, water disputes, tribal issues, urban governance.' },
      { label: 'Ethics & Case Studies', detail: 'Karnataka administrative case studies. Local governance challenges. Relate ethics to Karnataka ground realities.' },
      { label: 'Optional Subject Mains', detail: 'Complete optional subject preparation. Solve KPSC KAS optional PYQs. Focus on Karnataka angle where applicable.' },
    ],
  },
  {
    phase: 'Phase 5',
    title: 'Interview Preparation',
    color: '#8b5cf6',
    steps: [
      { label: 'Know Your District & Region', detail: 'Know details about your home district — economy, issues, development projects, MLAs, MPs.' },
      { label: 'Karnataka Issues & Policies', detail: 'Be ready to discuss Cauvery dispute, North-South Karnataka divide, Kalyana Karnataka development, urban issues in Bengaluru.' },
      { label: 'Kannada Speaking Practice', detail: 'Some interview panels prefer Kannada. Practice speaking Kannada confidently. Know key Kannada administrative terms.' },
      { label: 'Mock Interviews', detail: 'Appear in KPSC-focused mock interviews. Be ready to explain why you want to serve Karnataka specifically.' },
    ],
  },
]

function UpdatesView({ exam }) {
  const { items, loading, error } = useOfficialUpdates(exam)
  const src = OFFICIAL_SOURCES[exam]

  function fmtDate(str) {
    if (!str) return ''
    try { return new Date(str).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) }
    catch { return str }
  }

  return (
    <div>
      {/* Official site quick links */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <a href={src.siteUrl} target="_blank" rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: `${src.color}10`, border: `1px solid ${src.color}40`, borderRadius: '8px', color: src.color, fontWeight: 600, fontSize: '0.83rem', textDecoration: 'none' }}>
          {src.icon} {src.name} — Official Site ↗
        </a>
        <a href={src.notifUrl} target="_blank" rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#475569', fontWeight: 600, fontSize: '0.83rem', textDecoration: 'none' }}>
          🔔 View All Official Notifications ↗
        </a>
      </div>

      {/* Feed */}
      <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ padding: '0.85rem 1.1rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Latest Updates &amp; Notifications</span>
          <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: '#94a3b8' }}>via Google News</span>
        </div>

        {loading && (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>
            Loading updates...
          </div>
        )}

        {error && (
          <div style={{ padding: '1.5rem 1.25rem' }}>
            <p style={{ color: '#dc2626', fontSize: '0.83rem', marginBottom: '0.5rem' }}>Could not load feed. Check the official site directly:</p>
            <a href={src.notifUrl} target="_blank" rel="noopener noreferrer" style={{ color: src.color, fontSize: '0.83rem', fontWeight: 600 }}>
              {src.notifUrl} ↗
            </a>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>No recent updates found.</div>
        )}

        {!loading && items.map((item, i) => (
          <a
            key={i}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'block', padding: '0.85rem 1.1rem', borderBottom: i < items.length - 1 ? '1px solid #f8fafc' : 'none', textDecoration: 'none', transition: 'background 0.1s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: src.color, flexShrink: 0, marginTop: '5px' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '0.84rem', fontWeight: 600, color: '#1e293b', margin: 0, lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                  {item.title}
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.3rem', fontSize: '0.72rem', color: '#94a3b8' }}>
                  {item.source && <span>{item.source}</span>}
                  {item.pubDate && <span>{fmtDate(item.pubDate)}</span>}
                </div>
              </div>
              <span style={{ fontSize: '0.75rem', color: src.color, flexShrink: 0 }}>↗</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

export default function PreparationHome() {
  usePageSEO({
    title: 'KAS & IAS Preparation Guide — Eligibility & Timeline',
    description: 'Complete KAS and IAS preparation guide with eligibility criteria, age limit, attempts, and step-by-step timeline.',
  })

  const [activeExam, setActiveExam] = useState('kas')
  const [activeView, setActiveView] = useState('eligibility')
  const [expandedStep, setExpandedStep] = useState(null)

  const timeline = activeExam === 'kas' ? KAS_TIMELINE : IAS_TIMELINE
  const elig = ELIGIBILITY[activeExam]

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.4rem' }}>Study Roadmap</h1>
      <p style={{ color: '#64748b', marginBottom: '1.75rem' }}>Eligibility, criteria, preparation timeline and official updates for KAS &amp; IAS</p>

      {/* Exam Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', background: '#f1f5f9', borderRadius: '10px', padding: '4px', width: 'fit-content' }}>
        {[
          { id: 'kas', label: 'KAS (Karnataka)', emoji: '🏛️' },
          { id: 'ias', label: 'IAS (UPSC)', emoji: '🇮🇳' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveExam(tab.id); setExpandedStep(null) }}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: '8px', border: 'none',
              background: activeExam === tab.id ? 'white' : 'transparent',
              color: activeExam === tab.id ? '#4f46e5' : '#64748b',
              fontWeight: activeExam === tab.id ? 700 : 500,
              cursor: 'pointer', fontSize: '0.875rem',
              boxShadow: activeExam === tab.id ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
              transition: 'all 0.15s',
            }}
          >
            {tab.emoji} {tab.label}
          </button>
        ))}
      </div>

      {/* Inner view tabs */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.75rem', borderBottom: '2px solid #f1f5f9' }}>
        {[
          { id: 'eligibility', label: '📋 Eligibility & Criteria' },
          { id: 'timeline', label: '🗓️ Preparation Timeline' },
        ].map(v => (
          <button
            key={v.id}
            onClick={() => setActiveView(v.id)}
            style={{
              padding: '0.5rem 1rem', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: '0.875rem', fontWeight: activeView === v.id ? 700 : 500,
              color: activeView === v.id ? '#4f46e5' : '#64748b',
              borderBottom: activeView === v.id ? '2px solid #6366f1' : '2px solid transparent',
              marginBottom: '-2px', transition: 'all 0.15s',
            }}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* ── ELIGIBILITY VIEW ── */}
      {activeView === 'eligibility' && (
        <div>
          {/* Overview */}
          <div style={{ background: 'linear-gradient(135deg, #eff6ff, #f5f3ff)', border: '1px solid #c7d2fe', borderRadius: '12px', padding: '1.1rem 1.25rem', marginBottom: '1.5rem' }}>
            <p style={{ fontSize: '0.875rem', color: '#3730a3', lineHeight: 1.7, margin: 0 }}>{elig.overview}</p>
          </div>

          {/* Exam structure quick stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.6rem', marginBottom: '1.75rem' }}>
            {[
              { label: 'Prelims', value: elig.exam.prelims, color: '#6366f1' },
              { label: 'Mains', value: elig.exam.mains, color: '#0ea5e9' },
              { label: 'Interview', value: elig.exam.interview, color: '#f59e0b' },
              { label: 'Total Marks', value: elig.exam.total, color: '#10b981' },
            ].map(s => (
              <div key={s.label} style={{ background: 'white', border: `1px solid ${s.color}30`, borderRadius: '10px', padding: '0.85rem 1rem' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 600, color: s.color, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>{s.label}</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b' }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Criteria cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.75rem' }}>
            {elig.criteria.map((c, i) => (
              <div key={i} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                <div style={{ background: `${c.color}10`, borderBottom: `1px solid ${c.color}25`, padding: '0.75rem 1.1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ fontSize: '1.1rem' }}>{c.icon}</span>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e293b' }}>{c.label}</span>
                </div>
                <div style={{ padding: '0.5rem 0' }}>
                  {c.rows.map((row, j) => (
                    <div key={j} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '0.5rem', padding: '0.55rem 1.1rem', borderBottom: j < c.rows.length - 1 ? '1px solid #f8fafc' : 'none' }}>
                      <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500 }}>{row.cat}</span>
                      <span style={{ fontSize: '0.82rem', color: '#1e293b', fontWeight: 600 }}>{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Posts you can get */}
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem 1.25rem' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.75rem', marginTop: 0 }}>🏆 Posts You Can Get After Selection</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {elig.posts.map((p, i) => (
                <span key={i} style={{ background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0', borderRadius: '999px', padding: '0.3rem 0.85rem', fontSize: '0.8rem', fontWeight: 500 }}>{p}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── TIMELINE VIEW ── */}
      {activeView === 'timeline' && (
        <div>
          {/* Phase overview badges */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
            {timeline.map(phase => (
              <span key={phase.phase} style={{ background: `${phase.color}18`, color: phase.color, border: `1px solid ${phase.color}40`, borderRadius: '999px', padding: '0.25rem 0.75rem', fontSize: '0.78rem', fontWeight: 600 }}>
                {phase.phase}: {phase.title.split('(')[0].trim()}
              </span>
            ))}
          </div>

          {/* Timeline */}
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '19px', top: '24px', bottom: '24px', width: '2px', background: 'linear-gradient(to bottom, #6366f1, #8b5cf6, #0ea5e9, #10b981)', borderRadius: '2px', opacity: 0.25 }} />

            {timeline.map((phase, pi) => (
              <div key={pi} style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: `linear-gradient(135deg, ${phase.color}, ${phase.color}cc)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 2px 8px ${phase.color}40`, zIndex: 1 }}>
                    <span style={{ color: 'white', fontWeight: 700, fontSize: '0.75rem' }}>{pi + 1}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: phase.color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{phase.phase}</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>{phase.title}</div>
                  </div>
                </div>

                <div style={{ marginLeft: '56px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {phase.steps.map((step, si) => {
                    const key = `${pi}-${si}`
                    const isOpen = expandedStep === key
                    return (
                      <div key={si} style={{ background: 'white', border: `1px solid ${isOpen ? phase.color + '60' : '#e2e8f0'}`, borderRadius: '10px', overflow: 'hidden', transition: 'border-color 0.15s' }}>
                        <button
                          onClick={() => setExpandedStep(isOpen ? null : key)}
                          style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: isOpen ? phase.color : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.15s' }}>
                              <span style={{ fontSize: '0.68rem', fontWeight: 700, color: isOpen ? 'white' : '#94a3b8' }}>{si + 1}</span>
                            </div>
                            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b' }}>{step.label}</span>
                          </div>
                          <span style={{ color: '#94a3b8', fontSize: '1rem', flexShrink: 0 }}>{isOpen ? '−' : '+'}</span>
                        </button>
                        {isOpen && (
                          <div style={{ padding: '0.65rem 1rem 0.9rem 3.4rem', fontSize: '0.84rem', color: '#475569', lineHeight: 1.7, borderTop: `1px solid ${phase.color}20` }}>
                            {step.detail}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── UPDATES VIEW ── */}
      {activeView === 'updates' && <UpdatesView exam={activeExam} />}

      {/* ── OFFICIAL UPDATES — always visible ── */}
      <div style={{ marginTop: '2.5rem', paddingTop: '2rem', borderTop: '2px solid #f1f5f9' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', marginBottom: '1.25rem' }}>🔔 Official Updates &amp; Notifications</h2>
        <UpdatesView exam={activeExam} />
      </div>
    </div>
  )
}
