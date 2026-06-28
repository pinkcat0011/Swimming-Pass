import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { utils, writeFile } from 'xlsx'

export default function Records({ members, records, onEdit, onDelete }) {
  const [filterMember, setFilterMember] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [search, setSearch] = useState('')

  const getMemberName = (id) => members.find(m => m.id === id)?.name || '未知'

  const filtered = useMemo(() => {
    let result = [...records]
    if (filterMember) result = result.filter(r => r.memberId === Number(filterMember))
    if (dateFrom) result = result.filter(r => r.date >= dateFrom)
    if (dateTo) result = result.filter(r => r.date <= dateTo)
    if (search) {
      const s = search.toLowerCase()
      result = result.filter(r =>
        getMemberName(r.memberId).toLowerCase().includes(s) ||
        (r.note && r.note.toLowerCase().includes(s))
      )
    }
    return result.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
  }, [records, filterMember, dateFrom, dateTo, search, members])

  const handleExportExcel = () => {
    const data = filtered.map(r => ({
      '日期': r.date,
      '游泳人': getMemberName(r.memberId),
      '次数': r.count,
      '备注': r.note || '',
    }))
    const ws = utils.json_to_sheet(data)
    const wb = utils.book_new()
    utils.book_append_sheet(wb, ws, '游泳记录')
    writeFile(wb, `游泳记录_${format(new Date(), 'yyyyMMdd')}.xlsx`)
  }

  const handleExportCSV = () => {
    const header = '日期,游泳人,次数,备注\n'
    const rows = filtered.map(r =>
      `${r.date},${getMemberName(r.memberId)},${r.count},"${r.note || ''}"`
    ).join('\n')
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `游泳记录_${format(new Date(), 'yyyyMMdd')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* Filters */}
      <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">查询记录</h2>
          <div className="flex gap-2">
            <button onClick={handleExportExcel} className="px-3 py-1.5 text-xs font-medium text-ocean-600 bg-ocean-50 rounded-lg hover:bg-ocean-100 transition-colors cursor-pointer">
              📥 Excel
            </button>
            <button onClick={handleExportCSV} className="px-3 py-1.5 text-xs font-medium text-ocean-600 bg-ocean-50 rounded-lg hover:bg-ocean-100 transition-colors cursor-pointer">
              📥 CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <select
            value={filterMember}
            onChange={e => setFilterMember(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-300"
          >
            <option value="">全部成员</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <input
            type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            placeholder="开始日期"
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-300"
          />
          <input
            type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            placeholder="结束日期"
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-300"
          />
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="搜索备注..."
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-300 placeholder:text-slate-300"
          />
        </div>
      </div>

      {/* Record count */}
      <p className="text-xs text-slate-400 px-1">
        共 {filtered.length} 条记录 · 合计 {filtered.reduce((s, r) => s + r.count, 0)} 次
      </p>

      {/* Records list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-ocean-100 p-8 text-center">
            <p className="text-3xl mb-2">📭</p>
            <p className="text-sm text-slate-400">暂无记录</p>
          </div>
        ) : (
          filtered.map((r, i) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 flex items-center gap-4 hover:shadow-md transition-shadow animate-fade-in-up"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-slate-800 text-sm">{getMemberName(r.memberId)}</span>
                  <span className="px-2 py-0.5 bg-ocean-50 text-ocean-600 text-xs rounded-full font-medium">{r.count} 次</span>
                  {r.note && <span className="text-xs text-slate-400 truncate">{r.note}</span>}
                </div>
                <p className="text-xs text-slate-400">{r.date}</p>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button
                  onClick={() => onEdit(r)}
                  className="px-3 py-1.5 text-xs font-medium text-ocean-600 bg-ocean-50 rounded-lg hover:bg-ocean-100 transition-colors cursor-pointer"
                >
                  编辑
                </button>
                <button
                  onClick={() => { if (confirm('确定删除此记录？')) onDelete(r.id) }}
                  className="px-3 py-1.5 text-xs font-medium text-red-500 bg-red-50 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                >
                  删除
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
