import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EXAMS } from '../../data/kasContent'
import { usePlanner } from '../../hooks/usePlanner'
import { CheckCircle, Circle, Clock, RefreshCw } from 'lucide-react'
import { usePageSEO } from '../../hooks/usePageSEO'

const STATUSES = [
  { id: 'not_started', label: 'Not Started', icon: Circle, color: '#94a3b8' },
  { id: 'in_progress', label: 'In Progress', icon: Clock, color: '#f59e0b' },
  { id: 'revised', label: 'Revised', icon: RefreshCw, color: '#3b82f6' },
  { id: 'done', label: 'Done', icon: CheckCircle, color: '#22c55e' },
]

export default function PlannerHome() {
  usePageSEO({
    title: 'Study Planner — KAS & IAS Syllabus Tracker',
    description: 'Track your KAS and IAS exam preparation progress. Mark chapters as completed, in-progress or revised across all subjects of the syllabus.',
  })
  const { plannerData, updateChapterStatus, getChapterStatus } = usePlanner()
  const subjects = EXAMS[0].data.subjects

  const totalChapters = subjects.reduce((acc, s) => acc + s.chapters.length, 0)
  const doneCount = subjects.reduce((acc, s) =>
    acc + s.chapters.filter(c => getChapterStatus(s.id, c.id) === 'done').length, 0)
  const progress = totalChapters > 0 ? Math.round((doneCount / totalChapters) * 100) : 0

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' }}>Study Planner</h1>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Track your progress through the KAS syllabus</p>

      {/* Progress overview */}
      <div style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', borderRadius: '12px', padding: '1.5rem', color: 'white', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <p style={{ opacity: 0.85, fontSize: '0.875rem' }}>KAS Syllabus Progress</p>
            <p style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1 }}>{progress}%</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ opacity: 0.85, fontSize: '0.875rem' }}>Chapters Completed</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{doneCount} / {totalChapters}</p>
          </div>
        </div>
        <div style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.3)', borderRadius: '999px', height: '8px' }}>
          <div style={{ background: 'white', borderRadius: '999px', height: '8px', width: `${progress}%`, transition: 'width 0.5s' }} />
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '1.25rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {STATUSES.map(s => (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#475569' }}>
            <s.icon size={14} color={s.color} />
            {s.label}
          </div>
        ))}
      </div>

      {/* Subjects */}
      {subjects.map(subject => {
        const done = subject.chapters.filter(c => getChapterStatus(subject.id, c.id) === 'done').length
        const pct = Math.round((done / subject.chapters.length) * 100)
        return (
          <div key={subject.id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', marginBottom: '1rem', overflow: 'hidden' }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>{subject.icon}</span>
                <h3 style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.95rem' }}>{subject.name}</h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '80px', background: '#f1f5f9', borderRadius: '999px', height: '6px' }}>
                  <div style={{ background: '#22c55e', borderRadius: '999px', height: '6px', width: `${pct}%` }} />
                </div>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8', minWidth: '50px', textAlign: 'right' }}>{done}/{subject.chapters.length}</span>
              </div>
            </div>
            <div>
              {subject.chapters.map(chapter => {
                const status = getChapterStatus(subject.id, chapter.id)
                const statusDef = STATUSES.find(s => s.id === status) || STATUSES[0]
                const StatusIcon = statusDef.icon
                return (
                  <div key={chapter.id} style={{ display: 'flex', alignItems: 'center', padding: '0.65rem 1.25rem', borderBottom: '1px solid #f8fafc', gap: '0.75rem' }}>
                    <StatusIcon size={16} color={statusDef.color} style={{ flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: '0.875rem', color: '#374151' }}>{chapter.title}</span>
                    <div style={{ display: 'flex', gap: '0.3rem' }}>
                      {STATUSES.map(s => (
                        <button
                          key={s.id}
                          onClick={() => updateChapterStatus(subject.id, chapter.id, s.id)}
                          title={s.label}
                          style={{
                            width: '24px', height: '24px', borderRadius: '50%',
                            border: status === s.id ? `2px solid ${s.color}` : '1px solid #e2e8f0',
                            background: status === s.id ? s.color : 'white',
                            cursor: 'pointer',
                          }}
                        />
                      ))}
                    </div>
                    <Link to={`/library/kas/${subject.id}/${chapter.id}`} style={{ textDecoration: 'none', fontSize: '0.75rem', color: '#6366f1' }}>
                      Study →
                    </Link>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
