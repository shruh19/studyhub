import { Router } from 'express'
import { readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ACTIVITY_FILE = join(__dirname, '../data/chapter-activity.json')
const COMMUNITY_FILE = join(__dirname, '../data/community-chapters.json')

function readActivity() {
  try { return JSON.parse(readFileSync(ACTIVITY_FILE, 'utf-8')) } catch { return [] }
}
function writeActivity(data) {
  writeFileSync(ACTIVITY_FILE, JSON.stringify(data, null, 2))
}
function readCommunity() {
  try { return JSON.parse(readFileSync(COMMUNITY_FILE, 'utf-8')) } catch { return [] }
}

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'

function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token']
  if (token !== ADMIN_PASSWORD) return res.status(401).json({ error: 'Unauthorized' })
  next()
}

const router = Router()

// POST /api/admin/log  — called by client on chapter create/update
router.post('/log', (req, res) => {
  const { action, userId, userName, examId, subjectId, chapterId, title, keyPoints, previousYearQs, content } = req.body
  if (!userId || !title) return res.status(400).json({ error: 'userId and title are required' })

  const activity = readActivity()
  const entry = {
    id: `activity_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    action: action || 'created',
    userId,
    userName: userName || 'Anonymous',
    examId,
    subjectId,
    chapterId,
    title,
    keyPointsCount: (keyPoints || []).filter(k => k.trim()).length,
    keyPoints: keyPoints || [],
    previousYearQs: previousYearQs || [],
    contentLength: (content || '').length,
    contentPreview: (content || '').slice(0, 300),
    timestamp: new Date().toISOString(),
  }
  activity.push(entry)
  writeActivity(activity)
  res.status(201).json({ ok: true })
})

// GET /api/admin/chapters — returns all activity + community chapters (admin only)
router.get('/chapters', requireAdmin, (req, res) => {
  const activity = readActivity()
  const community = readCommunity().map(c => ({
    id: c.id,
    action: 'shared',
    userId: c.authorId,
    userName: c.authorName,
    examId: c.examId,
    subjectId: c.subjectId,
    chapterId: c.id,
    title: c.title,
    keyPointsCount: (c.keyPoints || []).length,
    keyPoints: c.keyPoints || [],
    previousYearQs: c.previousYearQs || [],
    contentLength: (c.content || '').length,
    contentPreview: (c.content || '').slice(0, 300),
    timestamp: c.sharedAt,
    isCommunity: true,
  }))

  // Merge, deduplicate by chapterId+action, sort newest first
  const combined = [...activity, ...community].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  res.json(combined)
})

// GET /api/admin/stats — summary counts (admin only)
router.get('/stats', requireAdmin, (req, res) => {
  const activity = readActivity()
  const community = readCommunity()

  const uniqueUsers = new Set([...activity.map(a => a.userId), ...community.map(c => c.authorId)]).size
  const byAction = activity.reduce((acc, a) => { acc[a.action] = (acc[a.action] || 0) + 1; return acc }, {})
  const bySubject = [...activity, ...community].reduce((acc, a) => {
    if (a.subjectId) acc[a.subjectId] = (acc[a.subjectId] || 0) + 1
    return acc
  }, {})

  res.json({
    totalEntries: activity.length + community.length,
    uniqueUsers,
    communityShared: community.length,
    byAction: { ...byAction, shared: community.length },
    bySubject,
  })
})

// DELETE /api/admin/chapters/:id — admin can remove any community chapter
router.delete('/chapters/:id', requireAdmin, (req, res) => {
  const community = readCommunity()
  const idx = community.findIndex(c => c.id === req.params.id)
  if (idx >= 0) {
    community.splice(idx, 1)
    writeFileSync(COMMUNITY_FILE, JSON.stringify(community, null, 2))
  }
  const activity = readActivity().filter(a => a.chapterId !== req.params.id)
  writeActivity(activity)
  res.json({ ok: true })
})

export { readActivity, writeActivity }
export default router
