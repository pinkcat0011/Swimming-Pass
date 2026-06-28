import { useState } from 'react'

export default function Settings({ settings, onUpdateTotalCount, onUpdateThreshold }) {
  const [totalCount, setTotalCount] = useState(settings.totalCount)
  const [threshold, setThreshold] = useState(settings.alertThreshold)

  return (
    <div className="space-y-4 animate-fade-in-up max-w-lg">
      {/* Total count */}
      <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-5">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-xl">🎫</span>
          <h2 className="text-sm font-semibold text-slate-700">游泳卡总次数</h2>
        </div>
        <p className="text-xs text-slate-400 mb-4 ml-9">修改后系统会自动重新计算剩余次数</p>
        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            value={totalCount}
            onChange={e => setTotalCount(Math.max(1, parseInt(e.target.value) || 1))}
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-300"
          />
          <button
            onClick={() => onUpdateTotalCount(totalCount)}
            className="px-5 py-2.5 bg-gradient-to-r from-ocean-500 to-ocean-600 text-white text-sm font-medium rounded-xl hover:from-ocean-600 hover:to-ocean-700 active:scale-95 transition-all shadow-md shadow-ocean-200 cursor-pointer"
          >
            保存
          </button>
        </div>
      </div>

      {/* Alert threshold */}
      <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-5">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-xl">⚠️</span>
          <h2 className="text-sm font-semibold text-slate-700">余额提醒阈值</h2>
        </div>
        <p className="text-xs text-slate-400 mb-4 ml-9">当剩余次数低于此值时，首页会显示提醒</p>
        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            value={threshold}
            onChange={e => setThreshold(Math.max(0, parseInt(e.target.value) || 0))}
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-300"
          />
          <button
            onClick={() => onUpdateThreshold(threshold)}
            className="px-5 py-2.5 bg-gradient-to-r from-ocean-500 to-ocean-600 text-white text-sm font-medium rounded-xl hover:from-ocean-600 hover:to-ocean-700 active:scale-95 transition-all shadow-md shadow-ocean-200 cursor-pointer"
          >
            保存
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="bg-ocean-50 rounded-2xl border border-ocean-100 p-5">
        <h3 className="text-sm font-semibold text-ocean-800 mb-2">💡 关于</h3>
        <ul className="text-xs text-ocean-600 space-y-1.5">
          <li>数据保存在浏览器本地 (IndexedDB)，关闭页面不会丢失</li>
          <li>所有拼卡成员通过同一网址访问即可查看最新数据</li>
          <li>建议定期使用「导出」功能备份数据</li>
          <li>如需重新办卡，修改总次数即可</li>
        </ul>
      </div>
    </div>
  )
}
