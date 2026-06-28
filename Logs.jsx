import { format } from 'date-fns'

export default function Logs({ logs }) {
  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4">
        <h2 className="text-sm font-semibold text-slate-700 mb-1">使用日志</h2>
        <p className="text-xs text-slate-400">记录所有操作，方便核对</p>
      </div>

      {logs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-ocean-100 p-8 text-center">
          <p className="text-3xl mb-2">📝</p>
          <p className="text-sm text-slate-400">暂无日志</p>
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((log, i) => (
            <div
              key={log.id}
              className="bg-white rounded-2xl border border-ocean-100 shadow-sm p-4 flex items-start gap-3 animate-fade-in-up"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="w-8 h-8 rounded-full bg-ocean-50 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-sm">
                  {log.action === '新增记录' ? '🏊' :
                   log.action === '删除记录' ? '🗑️' :
                   log.action === '修改记录' ? '✏️' :
                   log.action === '新增成员' ? '👤' :
                   log.action === '修改成员' ? '👤' :
                   log.action === '删除成员' ? '👤' :
                   log.action === '修改设置' ? '⚙️' :
                   log.action === '初始化' ? '🚀' : '📝'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-semibold text-ocean-600 bg-ocean-50 px-2 py-0.5 rounded-full">
                    {log.action}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{log.detail}</p>
                <p className="text-xs text-slate-300 mt-1">
                  {format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
