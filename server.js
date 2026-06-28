import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import db from './db-init.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

// ─── Helper ──────────────────────────────────────────────────────────────────
function addLog(action, detail) {
  db.prepare('INSERT INTO logs (action, detail, timestamp) VALUES (?, ?, ?)').run(
    action, detail, Date.now()
  )
}

function getSetting(key) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key)
  return row ? row.value : null
}

// ─── MEMBERS ─────────────────────────────────────────────────────────────────
app.get('/api/members', (req, res) => {
  const members = db.prepare('SELECT * FROM members ORDER BY created_at ASC').all()
  res.json(members.map(m => ({ id: m.id, name: m.name, createdAt: m.created_at })))
})

app.post('/api/members', (req, res) => {
  const { name } = req.body
  if (!name?.trim()) return res.status(400).json({ error: '姓名不能为空' })
  try {
    const info = db.prepare('INSERT INTO members (name, created_at) VALUES (?, ?)').run(name.trim(), Date.now())
    addLog('新增成员', `添加了成员「${name.trim()}」`)
    res.json({ id: info.lastInsertRowid, name: name.trim(), createdAt: Date.now() })
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: '成员已存在' })
    throw e
  }
})

app.put('/api/members/:id', (req, res) => {
  const { name } = req.body
  if (!name?.trim()) return res.status(400).json({ error: '姓名不能为空' })
  const member = db.prepare('SELECT * FROM members WHERE id = ?').get(req.params.id)
  if (!member) return res.status(404).json({ error: '成员不存在' })
  const oldName = member.name
  try {
    db.prepare('UPDATE members SET name = ? WHERE id = ?').run(name.trim(), req.params.id)
    addLog('修改成员', `将「${oldName}」改为「${name.trim()}」`)
    res.json({ id: member.id, name: name.trim(), createdAt: member.created_at })
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: '成员已存在' })
    throw e
  }
})

app.delete('/api/members/:id', (req, res) => {
  const member = db.prepare('SELECT * FROM members WHERE id = ?').get(req.params.id)
  if (!member) return res.status(404).json({ error: '成员不存在' })
  db.prepare('DELETE FROM records WHERE member_id = ?').run(req.params.id)
  db.prepare('DELETE FROM members WHERE id = ?').run(req.params.id)
  addLog('删除成员', `删除了成员「${member.name}」及其所有记录`)
  res.json({ ok: true })
})

// ─── RECORDS ─────────────────────────────────────────────────────────────────
app.get('/api/records', (req, res) => {
  const records = db.prepare(`
    SELECT r.*, m.name as member_name
    FROM records r
    LEFT JOIN members m ON r.member_id = m.id
    ORDER BY r.date DESC, r.created_at DESC
  `).all()
  res.json(records.map(r => ({
    id: r.id,
    memberId: r.member_id,
    memberName: r.member_name || '未知',
    date: r.date,
    count: r.count,
    note: r.note || '',
    createdAt: r.created_at,
  })))
})

app.post('/api/records', (req, res) => {
  const { memberId, date, count, note } = req.body
  if (!memberId || !date) return res.status(400).json({ error: '缺少必填字段' })
  const member = db.prepare('SELECT name FROM members WHERE id = ?').get(memberId)
  const now = Date.now()
  const info = db.prepare('INSERT INTO records (member_id, date, count, note, created_at) VALUES (?, ?, ?, ?, ?)').run(
    memberId, date, count || 1, note || '', now
  )
  addLog('新增记录', `${member?.name || '未知'} 使用了 ${count || 1} 次`)
  res.json({ id: info.lastInsertRowid, memberId, date, count: count || 1, note: note || '', createdAt: now })
})

app.put('/api/records/:id', (req, res) => {
  const { memberId, date, count, note } = req.body
  const record = db.prepare('SELECT * FROM records WHERE id = ?').get(req.params.id)
  if (!record) return res.status(404).json({ error: '记录不存在' })
  const updates = {}
  if (memberId !== undefined) updates.member_id = memberId
  if (date !== undefined) updates.date = date
  if (count !== undefined) updates.count = count
  if (note !== undefined) updates.note = note

  const sets = Object.keys(updates).map(k => `${k} = ?`).join(', ')
  const values = [...Object.values(updates), req.params.id]
  db.prepare(`UPDATE records SET ${sets} WHERE id = ?`).run(...values)
  addLog('修改记录', '修改了游泳记录')
  res.json({ ok: true })
})

app.delete('/api/records/:id', (req, res) => {
  const record = db.prepare(`
    SELECT r.*, m.name as member_name FROM records r LEFT JOIN members m ON r.member_id = m.id WHERE r.id = ?
  `).get(req.params.id)
  if (!record) return res.status(404).json({ error: '记录不存在' })
  db.prepare('DELETE FROM records WHERE id = ?').run(req.params.id)
  addLog('删除记录', `删除了 ${record.member_name || '未知'} 的记录 (${record.count}次)`)
  res.json({ ok: true })
})

app.get('/api/records/latest', (req, res) => {
  const record = db.prepare('SELECT * FROM records ORDER BY created_at DESC LIMIT 1').get()
  if (!record) return res.json(null)
  res.json({
    id: record.id,
    memberId: record.member_id,
    date: record.date,
    count: record.count,
    note: record.note || '',
    createdAt: record.created_at,
  })
})

// ─── SETTINGS ────────────────────────────────────────────────────────────────
app.get('/api/settings', (req, res) => {
  res.json({
    totalCount: parseInt(getSetting('totalCount') || '140'),
    alertThreshold: parseInt(getSetting('alertThreshold') || '10'),
  })
})

app.put('/api/settings/totalCount', (req, res) => {
  const { value } = req.body
  if (value === undefined || value < 1) return res.status(400).json({ error: '无效数值' })
  const old = getSetting('totalCount')
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('totalCount', String(value))
  addLog('修改设置', `总次数从 ${old || 140} 改为 ${value}`)
  res.json({ totalCount: value })
})

app.put('/api/settings/alertThreshold', (req, res) => {
  const { value } = req.body
  if (value === undefined || value < 0) return res.status(400).json({ error: '无效数值' })
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('alertThreshold', String(value))
  res.json({ alertThreshold: value })
})

// ─── LOGS ────────────────────────────────────────────────────────────────────
app.get('/api/logs', (req, res) => {
  const logs = db.prepare('SELECT * FROM logs ORDER BY timestamp DESC LIMIT 200').all()
  res.json(logs.map(l => ({ id: l.id, action: l.action, detail: l.detail, timestamp: l.timestamp })))
})

// ─── SEED ────────────────────────────────────────────────────────────────────
app.post('/api/seed', (req, res) => {
  const count = db.prepare('SELECT COUNT(*) as c FROM members').get().c
  if (count > 0) return res.json({ seeded: false, message: '已有数据，跳过初始化' })

  const insertMember = db.prepare('INSERT INTO members (name, created_at) VALUES (?, ?)')
  const insertRecord = db.prepare('INSERT INTO records (member_id, date, count, note, created_at) VALUES (?, ?, ?, ?, ?)')
  const now = Date.now()

  const members = ['张三', '李四', '王五']
  const ids = []
  const tx = db.transaction(() => {
    for (const name of members) {
      const info = insertMember.run(name, now)
      ids.push(info.lastInsertRowid)
    }
    const samples = [
      [ids[0], '2026-06-28', 1, '晨泳', now],
      [ids[0], '2026-06-25', 2, '夜场', now - 1000],
      [ids[1], '2026-06-27', 1, '', now - 2000],
      [ids[2], '2026-06-26', 1, '带朋友', now - 3000],
    ]
    for (const [mid, date, count, note, ts] of samples) {
      insertRecord.run(mid, date, count, note, ts)
    }
    addLog('初始化', '系统已初始化并添加了示例数据')
  })
  tx()
  res.json({ seeded: true })
})

// ─── STATIC FILES (production) ───────────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, 'client', 'dist')
  app.use(express.static(distPath))
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`)
})
