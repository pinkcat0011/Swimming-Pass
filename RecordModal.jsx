import { useState, useEffect } from 'react'
import { format } from 'date-fns'

export default function RecordModal({ mode, record, members, onSave, onClose }) {
  const [memberId, setMemberId] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [count, setCount] = useState(1)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (mode === 'edit' && record) {
      setMemberId(record.memberId)
      setDate(record.date)
      setCount(record.count)
      setNote(record.note || '')
    } else if (members.length > 0) {
      setMemberId(members[0].id)
    }
  }, [mode, record, members])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!memberId) return
    onSave({ memberId: Number(memberId), date, count: Number(count), note: note.trim() })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md bg-white rounded-t-2xl md:rounded-2xl p-6 animate-scale-in max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-slate-800">
            {mode === 'add' ? '新增记录' : '编辑记录'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 transition-colors cursor-pointer">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Member select */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">游泳人</label>
            <select
              value={memberId}
              onChange={e => setMemberId(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-300 focus:border-ocean-400 transition-all"
            >
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">游泳日期</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-300 focus:border-ocean-400 transition-all"
            />
          </div>

          {/* Count */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">次数</label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCount(Math.max(1, count - 1))}
                className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 text-lg font-bold hover:bg-slate-200 transition-colors cursor-pointer flex items-center justify-center"
              >
                −
              </button>
              <input
                type="number"
                min="1"
                max="10"
                value={count}
                onChange={e => setCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-20 text-center px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-ocean-300 focus:border-ocean-400 transition-all"
              />
              <button
                type="button"
                onClick={() => setCount(Math.min(10, count + 1))}
                className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 text-lg font-bold hover:bg-slate-200 transition-colors cursor-pointer flex items-center justify-center"
              >
                +
              </button>
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">备注 <span className="text-slate-300">（选填）</span></label>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="例如：晨泳、夜场、带朋友..."
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-300 focus:border-ocean-400 transition-all placeholder:text-slate-300"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-ocean-500 to-ocean-600 text-white rounded-xl font-medium text-sm hover:from-ocean-600 hover:to-ocean-700 active:scale-[0.98] transition-all shadow-md shadow-ocean-200 cursor-pointer mt-2"
          >
            保存
          </button>
        </form>
      </div>
    </div>
  )
}
