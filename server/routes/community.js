import { Router } from 'express'
import { readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_FILE = join(__dirname, '../data/community-chapters.json')
const ACTIVITY_FILE = join(__dirname, '../data/chapter-activity.json')

function readChapters() {
  try { return JSON.parse(readFileSync(DATA_FILE, 'utf-8')) } catch { return [] }
}
function writeChapters(chapters) {
  writeFileSync(DATA_FILE, JSON.stringify(chapters, null, 2))
}
function logActivity(entry) {
  try {
    const all = JSON.parse(readFileSync(ACTIVITY_FILE, 'utf-8') || '[]')
    all.push(entry)
    writeFileSync(ACTIVITY_FILE, JSON.stringify(all, null, 2))
  } catch { /* non-fatal */ }
}

const router = Router()

// GET /api/community/chapters?examId=kas&subjectId=polity
router.get('/chapters', (req, res) => {
  const { examId, subjectId } = req.query
  let chapters = readChapters()
  if (examId) chapters = chapters.filter(c => c.examId === examId)
  if (subjectId) chapters = chapters.filter(c => c.subjectId === subjectId)
  res.json(chapters)
})

// GET /api/community/chapters/:id
router.get('/chapters/:id', (req, res) => {
  const chapter = readChapters().find(c => c.id === req.params.id)
  if (!chapter) return res.status(404).json({ error: 'Not found' })
  res.json(chapter)
})

// POST /api/community/chapters
router.post('/chapters', (req, res) => {
  const { examId, subjectId, title, keyPoints, previousYearQs, content, authorId, authorName } = req.body
  if (!examId || !subjectId || !title || !authorId) {
    return res.status(400).json({ error: 'examId, subjectId, title, authorId are required' })
  }
  const chapters = readChapters()
  const newChapter = {
    id: `community_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    examId,
    subjectId,
    title,
    keyPoints: keyPoints || [],
    previousYearQs: previousYearQs || [],
    content: content || '',
    authorId,
    authorName: authorName || 'Anonymous',
    sharedAt: new Date().toISOString(),
    isCommunity: true,
  }
  chapters.push(newChapter)
  writeChapters(chapters)
  logActivity({
    id: `activity_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    action: 'shared',
    userId: authorId,
    userName: authorName || 'Anonymous',
    examId,
    subjectId,
    chapterId: newChapter.id,
    title,
    keyPointsCount: (keyPoints || []).filter(k => k.trim()).length,
    keyPoints: keyPoints || [],
    previousYearQs: previousYearQs || [],
    contentLength: (content || '').length,
    contentPreview: (content || '').slice(0, 300),
    timestamp: newChapter.sharedAt,
  })
  res.status(201).json(newChapter)
})

// DELETE /api/community/chapters/:id  (only author can delete)
router.delete('/chapters/:id', (req, res) => {
  const { id } = req.params
  const { authorId } = req.body
  const chapters = readChapters()
  const idx = chapters.findIndex(c => c.id === id)
  if (idx < 0) return res.status(404).json({ error: 'Not found' })
  if (chapters[idx].authorId !== authorId) return res.status(403).json({ error: 'Forbidden' })
  chapters.splice(idx, 1)
  writeChapters(chapters)
  res.json({ ok: true })
})

export default router
