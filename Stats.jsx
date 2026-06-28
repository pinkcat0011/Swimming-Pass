import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts'

const COLORS = ['#3b8ef4', '#2570e9', '#1d5bd6', '#60aef8', '#93cbfb', '#1e4bad']

export default function Stats({ members, records, settings, usedCount }) {
  const memberStats = useMemo(() => {
    return members.map((m, i) => {
      const used = records.filter(r => r.memberId === m.id).reduce((s, r) => s + r.count, 0)
      const pct = settings.totalCount > 0 ? ((used / settings.totalCount) * 100) : 0
      return { name: m.name, used, pct, color: COLORS[i % COLORS.length] }
    }).sort((a, b) => b.used - a.used)
  }, [members, records, settings.totalCount])

  const pieData = memberStats.filter(m => m.used > 0).map(m => ({
    name: m.name, value: m.used,
  }))

  const remaining = settings.totalCount - usedCount

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 text-center">
          <p className="text-xs text-slate-400 mb-1">成员数</p>
          <p className="text-2xl font-bold text-ocean-700">{members.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 text-center">
          <p className="text-xs text-slate-400 mb-1">总记录</p>
          <p className="text-2xl font-bold text-ocean-700">{records.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 text-center">
          <p className="text-xs text-slate-400 mb-1">已使用</p>
          <p className="text-2xl font-bold text-ocean-600">{usedCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 text-center">
          <p className="text-xs text-slate-400 mb-1">剩余</p>
          <p className="text-2xl font-bold text-emerald-600">{remaining}</p>
        </div>
      </div>

      {/* Bar chart */}
      <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 md:p-6">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">每人使用次数</h2>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={memberStats} barSize={48}>
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #dbeefe', fontSize: 13 }}
                formatter={(v, name) => [`${v} 次`, name === 'used' ? '使用次数' : name]}
              />
              <Bar dataKey="used" name="使用次数" radius={[8, 8, 0, 0]}>
                {memberStats.map((m, i) => (
                  <Cell key={i} fill={m.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie chart */}
      {pieData.length > 0 && (
        <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 md:p-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">使用比例</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#94a3b8' }}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #dbeefe', fontSize: 13 }}
                  formatter={(v) => [`${v} 次`, '使用次数']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Detailed table */}
      <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm overflow-hidden">
        <div className="p-4 md:p-6 pb-0">
          <h2 className="text-sm font-semibold text-slate-700">详细统计</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ocean-100">
                <th className="text-left px-4 md:px-6 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">排名</th>
                <th className="text-left px-4 md:px-6 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">姓名</th>
                <th className="text-right px-4 md:px-6 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">累计次数</th>
                <th className="text-right px-4 md:px-6 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">占比</th>
              </tr>
            </thead>
            <tbody>
              {memberStats.map((m, i) => (
                <tr key={m.name} className="border-b border-slate-50 hover:bg-ocean-50/30 transition-colors">
                  <td className="px-4 md:px-6 py-3">
                    <span
                      className="w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold text-white"
                      style={{ background: m.color }}
                    >
                      {i + 1}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-3 font-medium text-slate-800">{m.name}</td>
                  <td className="px-4 md:px-6 py-3 text-right text-ocean-700 font-semibold">{m.used} 次</td>
                  <td className="px-4 md:px-6 py-3 text-right text-slate-500">{m.pct.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
