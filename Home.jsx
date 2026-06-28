import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { format } from 'date-fns'

const COLORS = ['#3b8ef4', '#2570e9', '#1d5bd6', '#60aef8', '#93cbfb', '#1e4bad']

export default function Home({ members, records, settings, usedCount, remaining, onAddRecord, onUndo }) {
  const memberUsage = useMemo(() => {
    return members.map(m => {
      const used = records.filter(r => r.memberId === m.id).reduce((s, r) => s + r.count, 0)
      return { name: m.name, id: m.id, used, percent: settings.totalCount > 0 ? ((used / settings.totalCount) * 100).toFixed(1) : 0 }
    }).sort((a, b) => b.used - a.used)
  }, [members, records, settings.totalCount])

  const chartData = memberUsage.map(m => ({ name: m.name, value: m.used }))
  const isLow = remaining <= settings.alertThreshold
  const pct = settings.totalCount > 0 ? Math.round((usedCount / settings.totalCount) * 100) : 0

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Low balance alert */}
      {isLow && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="text-amber-800 font-semibold text-sm">余额不足</p>
            <p className="text-amber-600 text-xs">剩余次数仅剩 {remaining} 次，请及时充值！</p>
          </div>
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <div className="bg-white rounded-2xl p-4 md:p-6 border border-ocean-100 shadow-sm">
          <p className="text-xs text-slate-400 mb-1">总次数</p>
          <p className="text-2xl md:text-4xl font-bold text-ocean-900">{settings.totalCount}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 md:p-6 border border-ocean-100 shadow-sm">
          <p className="text-xs text-slate-400 mb-1">已使用</p>
          <p className="text-2xl md:text-4xl font-bold text-ocean-600">{usedCount}</p>
          <div className="mt-2 h-1.5 bg-ocean-100 rounded-full overflow-hidden">
            <div className="h-full bg-ocean-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(pct, 100)}%` }} />
          </div>
        </div>
        <div className={`rounded-2xl p-4 md:p-6 border shadow-sm ${isLow ? 'bg-amber-50 border-amber-200' : 'bg-white border-ocean-100'}`}>
          <p className="text-xs text-slate-400 mb-1">剩余</p>
          <p className={`text-2xl md:text-4xl font-bold ${isLow ? 'text-amber-600' : 'text-emerald-600'}`}>{remaining}</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex gap-3">
        <button onClick={onAddRecord} className="flex-1 py-3 bg-gradient-to-r from-ocean-500 to-ocean-600 text-white rounded-xl font-medium text-sm hover:from-ocean-600 hover:to-ocean-700 active:scale-[0.98] transition-all shadow-md shadow-ocean-200 cursor-pointer">
          + 新增记录
        </button>
        <button onClick={onUndo} className="px-5 py-3 bg-white border border-ocean-200 text-ocean-600 rounded-xl font-medium text-sm hover:bg-ocean-50 active:scale-[0.98] transition-all cursor-pointer">
          ↩ 撤销
        </button>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 md:p-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">使用分布</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={40}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #dbeefe', fontSize: 13 }}
                  formatter={(v) => [`${v} 次`, '使用次数']}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Member cards */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">成员使用情况</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {memberUsage.map((m, i) => (
            <div
              key={m.id}
              className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 hover:shadow-md transition-shadow animate-fade-in-up"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                    style={{ background: COLORS[i % COLORS.length] }}
                  >
                    {m.name[0]}
                  </div>
                  <span className="font-semibold text-slate-800">{m.name}</span>
                </div>
                <span className="text-xs text-slate-400">{m.percent}%</span>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-2xl font-bold text-ocean-700">{m.used}</span>
                  <span className="text-xs text-slate-400 ml-1">次</span>
                </div>
                <div className="h-1.5 flex-1 mx-3 bg-ocean-50 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(parseFloat(m.percent), 100)}%`, background: COLORS[i % COLORS.length] }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
