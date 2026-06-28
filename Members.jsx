import { useState, useMemo } from 'react'

const COLORS = ['#3b8ef4', '#2570e9', '#1d5bd6', '#60aef8', '#93cbfb', '#1e4bad']

export default function Members({ members, records, onAdd, onUpdate, onDelete }) {
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')

  const memberStats = useMemo(() => {
    return members.map(m => ({
      ...m,
      used: records.filter(r => r.memberId === m.id).reduce((s, r) => s + r.count, 0),
    }))
  }, [members, records])

  const handleAdd = (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    onAdd(newName.trim())
    setNewName('')
  }

  const startEdit = (m) => {
    setEditingId(m.id)
    setEditName(m.name)
  }

  const saveEdit = async () => {
    if (!editName.trim()) return
    await onUpdate(editingId, editName.trim())
    setEditingId(null)
  }

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* Add member form */}
      <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">新增成员</h2>
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="输入姓名"
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-300 placeholder:text-slate-300"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-gradient-to-r from-ocean-500 to-ocean-600 text-white text-sm font-medium rounded-xl hover:from-ocean-600 hover:to-ocean-700 active:scale-95 transition-all shadow-md shadow-ocean-200 cursor-pointer"
          >
            添加
          </button>
        </form>
      </div>

      {/* Members list */}
      <div className="space-y-2">
        {memberStats.map((m, i) => (
          <div
            key={m.id}
            className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 flex items-center gap-4 animate-fade-in-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
              style={{ background: COLORS[i % COLORS.length] }}
            >
              {m.name[0]}
            </div>

            <div className="flex-1 min-w-0">
              {editingId === m.id ? (
                <input
                  type="text"
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  onBlur={saveEdit}
                  onKeyDown={e => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEditingId(null) }}
                  autoFocus
                  className="w-full px-3 py-1.5 bg-slate-50 border border-ocean-300 rounded-lg text-sm focus:outline-none"
                />
              ) : (
                <div>
                  <p className="font-semibold text-slate-800 text-sm">{m.name}</p>
                  <p className="text-xs text-slate-400">已使用 {m.used} 次</p>
                </div>
              )}
            </div>

            {editingId !== m.id && (
              <div className="flex gap-1.5 shrink-0">
                <button
                  onClick={() => startEdit(m)}
                  className="px-3 py-1.5 text-xs font-medium text-ocean-600 bg-ocean-50 rounded-lg hover:bg-ocean-100 transition-colors cursor-pointer"
                >
                  编辑
                </button>
                <button
                  onClick={() => { if (confirm(`确定删除「${m.name}」？其所有记录也将被删除。`)) onDelete(m.id) }}
                  className="px-3 py-1.5 text-xs font-medium text-red-500 bg-red-50 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                >
                  删除
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {members.length === 0 && (
        <div className="bg-white rounded-2xl border border-ocean-100 p-8 text-center">
          <p className="text-3xl mb-2">👥</p>
          <p className="text-sm text-slate-400">还没有成员，请添加</p>
        </div>
      )}
    </div>
  )
}
