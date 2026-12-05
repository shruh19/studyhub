import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react'
import { useCurrentAffairs, CATEGORIES } from '../../hooks/useCurrentAffairs'
import { useAuth } from '../../context/AuthContext'

const EXAM_TYPES = ['KAS', 'UPSC', 'Both']
const BLANK_Q   = { question: '', options: ['', '', '', ''], answerIndex: 0, explanation: '' }
const BLANK_REL = { exam: 'Both', paper: '', topic: '' }

export default function ArticleEditor() {
  const { articleId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addArticle, updateArticle, getArticle } = useCurrentAffairs({ adminMode: true })

  const isEditing = Boolean(articleId)
  const existing  = isEditing ? getArticle(articleId) : null

  const today = new Date().toISOString().slice(0, 10)

  const [title,        setTitle]        = useState(existing?.title          || '')
  const [date,         setDate]         = useState(existing?.date           || today)
  const [category,     setCategory]     = useState(existing?.category       || CATEGORIES[0])
  const [examType,     setExamType]     = useState(existing?.exam_type      || 'Both')
  const [summary,      setSummary]      = useState(existing?.summary        || '')
  const [whatHappened, setWhatHappened] = useState(existing?.what_happened  || '')
  const [whyImportant, setWhyImportant] = useState(existing?.why_important  || '')
  const [examRelevance,setExamRelevance]= useState(existing?.exam_relevance || [{ ...BLANK_REL }])
  const [keyFacts,     setKeyFacts]     = useState(existing?.key_facts      || [''])
  const [practiceQ,    setPracticeQ]    = useState(existing?.practice_q     || { ...BLANK_Q, options: ['','','',''] })
  const [sourceName,   setSourceName]   = useState(existing?.source_name    || '')
  const [sourceUrl,    setSourceUrl]    = useState(existing?.source_url     || '')
  const [status,       setStatus]       = useState(existing?.status         || 'draft')
  const [saving,       setSaving]       = useState(false)
  const [saved,        setSaved]        = useState(false)
  const [saveError,    setSaveError]    = useState('')

  const inp = { width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '0.6rem 0.75rem', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box', background: 'white', color: '#1e293b' }

  const handleSave = async () => {
    if (!title.trim()) return
    setSaving(true)
    setSaveError('')
    const data = {
      title, date, category, examType, summary, whatHappened, whyImportant,
      examRelevance: examRelevance.filter(r => r.paper?.trim()),
      keyFacts:      keyFacts.filter(f => f.trim()),
      practiceQ:     practiceQ.question?.trim() ? practiceQ : null,
      sourceName, sourceUrl, status,
    }
    try {
      if (isEditing) {
        await updateArticle(articleId, data)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      } else {
        const a = await addArticle(data)
        navigate(`/current-affairs/${a.id}`)
      }
    } catch (e) {
      setSaveError(e.message || 'Failed to save')
    }
    setSaving(false)
  }

  const updateKF  = (i, v) => setKeyFacts(kf => { const n = [...kf]; n[i] = v; return n })
  const addKF     = ()     => setKeyFacts(kf => [...kf, ''])
  const removeKF  = (i)   => setKeyFacts(kf => kf.length > 1 ? kf.filter((_, j) => j !== i) : kf)

  const updateER  = (i, field, v) => setExamRelevance(er => er.map((r, j) => j === i ? { ...r, [field]: v } : r))
  const addER     = ()             => setExamRelevance(er => [...er, { ...BLANK_REL }])
  const removeER  = (i)            => setExamRelevance(er => er.length > 1 ? er.filter((_, j) => j !== i) : er)

  const updateOption = (i, v) => setPracticeQ(q => { const opts = [...q.options]; opts[i] = v; return { ...q, options: opts } })

  const sectionHead = (label) => (
    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>{label}</div>
  )

  return (
    <div style={{ padding: '2rem', maxWidth: '860px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button onClick={() => navigate('/admin')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#6366f1', fontSize: '0.875rem', padding: 0 }}>
            <ArrowLeft size={15} /> Admin
          </button>
          <span style={{ color: '#cbd5e1' }}>›</span>
          <span style={{ fontSize: '0.875rem', color: '#1e293b', fontWeight: 500 }}>{isEditing ? 'Edit Article' : 'New Article'}</span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button onClick={() => setStatus(s => s === 'published' ? 'draft' : 'published')} style={{ padding: '0.4rem 0.9rem', borderRadius: '999px', border: '1.5px solid', borderColor: status === 'published' ? '#16a34a' : '#e2e8f0', background: status === 'published' ? '#f0fdf4' : 'white', color: status === 'published' ? '#16a34a' : '#94a3b8', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>
            {status === 'published' ? '✓ Published' : '◦ Draft'}
          </button>
          {saveError && <span style={{ color: '#dc2626', fontSize: '0.78rem' }}>{saveError}</span>}
          <button onClick={handleSave} disabled={!title.trim() || saving}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1.1rem', background: saved ? '#d1fae5' : !title.trim() || saving ? '#e2e8f0' : '#6366f1', color: saved ? '#059669' : !title.trim() || saving ? '#94a3b8' : 'white', border: 'none', borderRadius: '8px', cursor: title.trim() && !saving ? 'pointer' : 'not-allowed', fontSize: '0.875rem', fontWeight: 600 }}>
            <Save size={14} /> {saving ? 'Saving…' : saved ? 'Saved!' : isEditing ? 'Save' : 'Publish'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            {sectionHead('Title *')}
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Article headline..." style={inp} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <div>{sectionHead('Date')}<input type="date" value={date} onChange={e => setDate(e.target.value)} style={inp} /></div>
            <div>{sectionHead('Category')}<select value={category} onChange={e => setCategory(e.target.value)} style={{ ...inp, cursor: 'pointer' }}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
            <div>{sectionHead('Exam Type')}<select value={examType} onChange={e => setExamType(e.target.value)} style={{ ...inp, cursor: 'pointer' }}>{EXAM_TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
          </div>
          <div>
            {sectionHead('Summary (2-3 lines shown in card)')}
            <textarea value={summary} onChange={e => setSummary(e.target.value)} rows={2} placeholder="Brief 1-2 sentence summary..." style={{ ...inp, resize: 'vertical' }} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem' }}>
            {sectionHead('📰 What Happened?')}
            <textarea value={whatHappened} onChange={e => setWhatHappened(e.target.value)} rows={7} placeholder="Factual explanation of the event..." style={{ ...inp, resize: 'vertical', fontSize: '0.85rem' }} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
          </div>
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem' }}>
            {sectionHead('❓ Why is it Important?')}
            <textarea value={whyImportant} onChange={e => setWhyImportant(e.target.value)} rows={7} placeholder="Significance for exam and real-world impact..." style={{ ...inp, resize: 'vertical', fontSize: '0.85rem' }} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
          </div>
        </div>

        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            {sectionHead('📚 Exam Relevance')}
            <button onClick={addER} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', fontSize: '0.78rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Plus size={13} /> Add</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {examRelevance.map((r, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '90px 1fr 1fr auto', gap: '0.5rem', alignItems: 'center' }}>
                <select value={r.exam} onChange={e => updateER(i, 'exam', e.target.value)} style={{ ...inp, padding: '0.5rem 0.4rem', fontSize: '0.78rem' }}>{['KAS','UPSC','Both'].map(x => <option key={x}>{x}</option>)}</select>
                <input value={r.paper} onChange={e => updateER(i,'paper',e.target.value)} placeholder="Paper / Stage..." style={{ ...inp, fontSize: '0.82rem' }} onFocus={e => e.target.style.borderColor='#6366f1'} onBlur={e => e.target.style.borderColor='#e2e8f0'} />
                <input value={r.topic} onChange={e => updateER(i,'topic',e.target.value)} placeholder="Topic..." style={{ ...inp, fontSize: '0.82rem' }} onFocus={e => e.target.style.borderColor='#6366f1'} onBlur={e => e.target.style.borderColor='#e2e8f0'} />
                <button onClick={() => removeER(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', padding: '2px' }}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            {sectionHead('🔑 Key Facts to Remember')}
            <button onClick={addKF} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', fontSize: '0.78rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Plus size={13} /> Add</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {keyFacts.map((f, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <input value={f} onChange={e => updateKF(i, e.target.value)} placeholder={`Fact ${i+1}…`} style={{ ...inp, flex: 1, fontSize: '0.85rem' }} onFocus={e => e.target.style.borderColor='#6366f1'} onBlur={e => e.target.style.borderColor='#e2e8f0'} />
                <button onClick={() => removeKF(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '2px' }}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem' }}>
          {sectionHead('✏️ Practice Question (MCQ)')}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <input value={practiceQ.question} onChange={e => setPracticeQ(q => ({...q, question: e.target.value}))} placeholder="Enter the question..." style={inp} onFocus={e => e.target.style.borderColor='#6366f1'} onBlur={e => e.target.style.borderColor='#e2e8f0'} />
            {['A','B','C','D'].map((label, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ width:'26px',height:'26px',borderRadius:'50%',background:practiceQ.answerIndex===i?'#6366f1':'#f1f5f9',color:practiceQ.answerIndex===i?'white':'#94a3b8',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.72rem',fontWeight:700,flexShrink:0,cursor:'pointer' }} onClick={() => setPracticeQ(q => ({...q, answerIndex: i}))}>{label}</span>
                <input value={practiceQ.options[i]} onChange={e => updateOption(i, e.target.value)} placeholder={`Option ${label}…`} style={{ ...inp, flex:1, border:`1.5px solid ${practiceQ.answerIndex===i?'#6366f1':'#e2e8f0'}` }} onFocus={e => e.target.style.borderColor='#6366f1'} onBlur={e => e.target.style.borderColor=practiceQ.answerIndex===i?'#6366f1':'#e2e8f0'} />
              </div>
            ))}
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>↑ Click the letter to mark correct answer</div>
            <textarea value={practiceQ.explanation} onChange={e => setPracticeQ(q => ({...q, explanation: e.target.value}))} rows={2} placeholder="Explanation shown after answering..." style={{ ...inp, resize:'vertical', fontSize:'0.85rem' }} onFocus={e => e.target.style.borderColor='#6366f1'} onBlur={e => e.target.style.borderColor='#e2e8f0'} />
          </div>
        </div>

        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem' }}>
          {sectionHead('🔗 Source')}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.75rem' }}>
            <input value={sourceName} onChange={e => setSourceName(e.target.value)} placeholder="e.g. PIB, RBI, MEA..." style={inp} onFocus={e => e.target.style.borderColor='#6366f1'} onBlur={e => e.target.style.borderColor='#e2e8f0'} />
            <input value={sourceUrl}  onChange={e => setSourceUrl(e.target.value)}  placeholder="https://..." style={inp} onFocus={e => e.target.style.borderColor='#6366f1'} onBlur={e => e.target.style.borderColor='#e2e8f0'} />
          </div>
        </div>
      </div>
    </div>
  )
}
