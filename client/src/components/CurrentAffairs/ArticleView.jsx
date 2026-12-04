import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, ExternalLink, CheckCircle, XCircle } from 'lucide-react'
import { useCurrentAffairs } from '../../hooks/useCurrentAffairs'
import { usePageSEO } from '../../hooks/usePageSEO'

const CATEGORY_COLORS = {
  'Economy': '#0ea5e9', 'Polity & Governance': '#6366f1', 'International Relations': '#8b5cf6',
  'Science & Technology': '#10b981', 'Environment & Ecology': '#22c55e',
  'Karnataka': '#f59e0b', 'Social Issues': '#ec4899', 'Defence & Security': '#ef4444', 'History & Culture': '#a855f7',
}

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

function Section({ icon, title, color = '#6366f1', children }) {
  return (
    <div style={{ marginBottom: '1.75rem' }}>
      <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ width: '28px', height: '28px', borderRadius: '7px', background: `${color}15`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>{icon}</span>
        {title}
      </h2>
      {children}
    </div>
  )
}

function MCQ({ q }) {
  const [selected, setSelected] = useState(null)
  const answered = selected !== null
  const isCorrect = selected === q.answerIndex

  const optionStyle = (idx) => {
    const isSelected = selected === idx
    const isAnswer = idx === q.answerIndex
    let bg = 'white', border = '#e2e8f0', color = '#374151', fontWeight = 400
    if (answered) {
      if (isAnswer) { bg = '#f0fdf4'; border = '#16a34a'; color = '#15803d'; fontWeight = 600 }
      else if (isSelected && !isAnswer) { bg = '#fef2f2'; border = '#dc2626'; color = '#dc2626' }
      else { color = '#94a3b8' }
    } else if (isSelected) { bg = '#eff6ff'; border = '#6366f1'; color = '#4f46e5' }
    return { display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.75rem 1rem', border: `1.5px solid ${border}`, borderRadius: '9px', cursor: answered ? 'default' : 'pointer', background: bg, color, fontWeight, transition: 'all 0.15s', marginBottom: '0.5rem' }
  }

  const labels = ['A', 'B', 'C', 'D']

  return (
    <div>
      <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1e293b', marginBottom: '1rem', lineHeight: 1.5 }}>{q.question}</p>
      {q.options.map((opt, idx) => (
        <div key={idx} style={optionStyle(idx)} onClick={() => !answered && setSelected(idx)}>
          <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: answered && idx === q.answerIndex ? '#16a34a' : answered && idx === selected && idx !== q.answerIndex ? '#dc2626' : '#f1f5f9', color: answered && (idx === q.answerIndex || (idx === selected && idx !== q.answerIndex)) ? 'white' : '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0, transition: 'all 0.15s' }}>
            {answered && idx === q.answerIndex ? '✓' : answered && idx === selected && idx !== q.answerIndex ? '✗' : labels[idx]}
          </span>
          <span style={{ fontSize: '0.875rem' }}>{opt}</span>
        </div>
      ))}
      {answered && (
        <div style={{ marginTop: '0.75rem', padding: '0.9rem 1rem', background: isCorrect ? '#f0fdf4' : '#fef2f2', border: `1px solid ${isCorrect ? '#bbf7d0' : '#fecaca'}`, borderRadius: '9px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            {isCorrect ? <CheckCircle size={16} color="#16a34a" /> : <XCircle size={16} color="#dc2626" />}
            <span style={{ fontWeight: 700, fontSize: '0.85rem', color: isCorrect ? '#15803d' : '#dc2626' }}>
              {isCorrect ? 'Correct!' : `Incorrect — Correct answer: ${labels[q.answerIndex]}. ${q.options[q.answerIndex]}`}
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.6, margin: 0 }}>{q.explanation}</p>
        </div>
      )}
      {!answered && (
        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem' }}>Click an option to check your answer</p>
      )}
    </div>
  )
}

export default function ArticleView() {
  const { articleId } = useParams()
  const navigate = useNavigate()
  const { getArticle } = useCurrentAffairs()
  const article = getArticle(articleId)

  usePageSEO({
    title: article ? `${article.title} — Current Affairs` : 'Current Affairs',
    description: article?.summary || '',
  })

  if (!article) return (
    <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
      <p>Article not found.</p>
      <button onClick={() => navigate('/current-affairs')} style={{ marginTop: '1rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', padding: '0.5rem 1rem', cursor: 'pointer' }}>Back to Current Affairs</button>
    </div>
  )

  const color = CATEGORY_COLORS[article.category] || '#6366f1'

  return (
    <div style={{ padding: '2rem', maxWidth: '780px', margin: '0 auto' }}>
      {/* Back */}
      <button onClick={() => navigate('/current-affairs')} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', fontSize: '0.875rem', marginBottom: '1.5rem', padding: 0 }}>
        <ArrowLeft size={15} /> Daily Current Affairs
      </button>

      {/* Meta */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
        <span style={{ background: `${color}15`, color, borderRadius: '6px', padding: '3px 10px', fontSize: '0.75rem', fontWeight: 700 }}>{article.category}</span>
        <span style={{ background: article.examType === 'KAS' ? '#fef3c7' : article.examType === 'UPSC' ? '#eff6ff' : '#f0fdf4', color: article.examType === 'KAS' ? '#92400e' : article.examType === 'UPSC' ? '#1e40af' : '#15803d', borderRadius: '6px', padding: '3px 10px', fontSize: '0.75rem', fontWeight: 600 }}>
          {article.examType === 'Both' ? 'KAS + UPSC' : article.examType}
        </span>
        <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center' }}>{formatDate(article.date)}</span>
      </div>

      {/* Title */}
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1e293b', lineHeight: 1.35, marginBottom: '1.75rem' }}>{article.title}</h1>

      {/* What Happened */}
      <Section icon="📰" title="What Happened?" color={color}>
        <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.8, background: '#f8fafc', borderRadius: '10px', padding: '1rem 1.1rem', borderLeft: `3px solid ${color}` }}>
          {article.whatHappened}
        </p>
      </Section>

      {/* Why Important */}
      <Section icon="❓" title="Why is it Important?" color="#f59e0b">
        <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.8, background: '#fffbeb', borderRadius: '10px', padding: '1rem 1.1rem', borderLeft: '3px solid #f59e0b' }}>
          {article.whyImportant}
        </p>
      </Section>

      {/* Exam Relevance */}
      {article.examRelevance?.length > 0 && (
        <Section icon="📚" title="Exam Relevance" color="#8b5cf6">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {article.examRelevance.map((r, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.6rem 1rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                <span style={{ background: r.exam === 'KAS' ? '#fef3c7' : r.exam === 'UPSC' ? '#eff6ff' : '#f0fdf4', color: r.exam === 'KAS' ? '#92400e' : r.exam === 'UPSC' ? '#1e40af' : '#15803d', borderRadius: '5px', padding: '1px 8px', fontSize: '0.72rem', fontWeight: 700, flexShrink: 0 }}>
                  {r.exam}
                </span>
                <span style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 600 }}>{r.paper}</span>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>— {r.topic}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Key Facts */}
      {article.keyFacts?.length > 0 && (
        <Section icon="🔑" title="Key Facts to Remember" color="#10b981">
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
            {article.keyFacts.map((fact, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', padding: '0.65rem 1rem', borderBottom: i < article.keyFacts.length - 1 ? '1px solid #f8fafc' : 'none' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', flexShrink: 0, marginTop: '7px' }} />
                <span style={{ fontSize: '0.85rem', color: '#374151', lineHeight: 1.5 }}>{fact}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Practice Question */}
      {article.practiceQ && (
        <Section icon="✏️" title="Practice Question" color="#6366f1">
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem 1.25rem' }}>
            <MCQ q={article.practiceQ} />
          </div>
        </Section>
      )}

      {/* Source */}
      <div style={{ padding: '0.85rem 1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
          Source: <strong style={{ color: '#1e293b' }}>{article.sourceName}</strong>
        </span>
        {article.sourceUrl && (
          <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', color: '#6366f1', fontWeight: 600, textDecoration: 'none' }}>
            Visit official source <ExternalLink size={12} />
          </a>
        )}
      </div>
    </div>
  )
}
