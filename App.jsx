import { useState, useEffect, useCallback } from 'react'
import {
  getAllMembers, getAllRecords, getSettings, getLatestRecord,
  addRecord as dbAddRecord, updateRecord as dbUpdateRecord,
  deleteRecord as dbDeleteRecord, addMember as dbAddMember,
  updateMember as dbUpdateMember, deleteMember as dbDeleteMember,
  updateTotalCount as dbUpdateTotalCount, updateAlertThreshold,
  getAllLogs, seedIfEmpty,
} from './api'
import Home from './components/Home'
import Records from './components/Records'
import Members from './components/Members'
import Settings from './components/Settings'
import Stats from './components/Stats'
import Logs from './components/Logs'
import RecordModal from './components/RecordModal'

const TABS = [
  { key: 'home', label: '首页', icon: '🏠' },
  { key: 'records', label: '记录', icon: '📋' },
  { key: 'members', label: '成员', icon: '👥' },
  { key: 'stats', label: '统计', icon: '📊' },
  { key: 'settings', label: '设置', icon: '⚙️' },
  { key: 'logs', label: '日志', icon: '📝' },
]

export default function App() {
  const [tab, setTab] = useState('home')
  const [members, setMembers] = useState([])
  const [records, setRecords] = useState([])
  const [settings, setSettings] = useState({ totalCount: 140, alertThreshold: 10 })
  const [logs, setLogs] = useState([])
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState(null)

  const loadData = useCallback(async () => {
    const [m, r, s, l] = await Promise.all([
      getAllMembers(), getAllRecords(), getSettings(), getAllLogs(),
    ])
    setMembers(m)
    setRecords(r)
    setSettings(s)
    setLogs(l)
  }, [])

  useEffect(() => {
    seedIfEmpty().then(loadData)
  }, [loadData])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const handleAddRecord = async (data) => {
    await dbAddRecord(data)
    await loadData()
    showToast('记录已添加')
    setModal(null)
  }

  const handleUpdateRecord = async (id, data) => {
    await dbUpdateRecord(id, data)
    await loadData()
    showToast('记录已更新')
    setModal(null)
  }

  const handleDeleteRecord = async (id) => {
    await dbDeleteRecord(id)
    await loadData()
    showToast('记录已删除')
  }

  const handleUndo = async () => {
    const latest = await getLatestRecord()
    if (!latest) { showToast('没有可撤销的记录'); return }
    await dbDeleteRecord(latest.id)
    await loadData()
    showToast('已撤销最近一条记录')
  }

  const handleAddMember = async (name) => {
    await dbAddMember(name)
    await loadData()
    showToast('成员已添加')
  }

  const handleUpdateMember = async (id, name) => {
    await dbUpdateMember(id, name)
    await loadData()
    showToast('成员已更新')
  }

  const handleDeleteMember = async (id) => {
    await dbDeleteMember(id)
    await loadData()
    showToast('成员已删除')
  }

  const handleUpdateTotalCount = async (val) => {
    await dbUpdateTotalCount(val)
    await loadData()
    showToast('总次数已更新')
  }

  const handleUpdateThreshold = async (val) => {
    await updateAlertThreshold(val)
    await loadData()
    showToast('提醒阈值已更新')
  }

  const usedCount = records.reduce((sum, r) => sum + r.count, 0)
  const remaining = settings.totalCount - usedCount

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-ocean-100">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-ocean-400 to-ocean-600 flex items-center justify-center text-white text-lg shadow-md shadow-ocean-200">
              🏊
            </div>
            <div>
              <h1 className="text-lg font-semibold text-ocean-900 leading-tight">游泳卡管理</h1>
              <p className="text-xs text-ocean-400 leading-tight">剩余 <span className="font-semibold text-ocean-600">{remaining}</span> 次</p>
            </div>
          </div>
          <button
            onClick={() => setModal({ mode: 'add' })}
            className="px-4 py-2 bg-gradient-to-r from-ocean-500 to-ocean-600 text-white text-sm font-medium rounded-xl hover:from-ocean-600 hover:to-ocean-700 active:scale-95 transition-all shadow-md shadow-ocean-200 cursor-pointer"
          >
            + 新增记录
          </button>
        </div>
      </header>

      {/* Desktop nav */}
      <nav className="hidden md:block sticky top-[61px] z-30 bg-white/70 backdrop-blur-lg border-b border-ocean-50">
        <div className="max-w-5xl mx-auto px-4 flex gap-1">
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all cursor-pointer ${
                tab === t.key
                  ? 'text-ocean-600 bg-ocean-50 border-b-2 border-ocean-500'
                  : 'text-slate-500 hover:text-ocean-500 hover:bg-ocean-50/50'
              }`}
            >
              <span className="mr-1.5">{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {tab === 'home' && (
          <Home
            members={members} records={records} settings={settings}
            usedCount={usedCount} remaining={remaining}
            onAddRecord={() => setModal({ mode: 'add' })}
            onUndo={handleUndo}
          />
        )}
        {tab === 'records' && (
          <Records
            members={members} records={records}
            onEdit={(r) => setModal({ mode: 'edit', record: r })}
            onDelete={handleDeleteRecord}
          />
        )}
        {tab === 'members' && (
          <Members
            members={members} records={records}
            onAdd={handleAddMember}
            onUpdate={handleUpdateMember}
            onDelete={handleDeleteMember}
          />
        )}
        {tab === 'stats' && (
          <Stats members={members} records={records} settings={settings} usedCount={usedCount} />
        )}
        {tab === 'settings' && (
          <Settings
            settings={settings}
            onUpdateTotalCount={handleUpdateTotalCount}
            onUpdateThreshold={handleUpdateThreshold}
          />
        )}
        {tab === 'logs' && <Logs logs={logs} />}
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-t border-ocean-100 px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="flex justify-around">
          {TABS.slice(0, 5).map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex flex-col items-center py-2 px-3 text-xs transition-all cursor-pointer ${
                tab === t.key ? 'text-ocean-600' : 'text-slate-400'
              }`}
            >
              <span className="text-lg mb-0.5">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Modal */}
      {modal && (
        <RecordModal
          mode={modal.mode}
          record={modal.record}
          members={members}
          onSave={modal.mode === 'add' ? handleAddRecord : (data) => handleUpdateRecord(modal.record.id, data)}
          onClose={() => setModal(null)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fade-in-up">
          <div className="px-5 py-2.5 bg-ocean-900 text-white text-sm rounded-xl shadow-xl">
            {toast}
          </div>
        </div>
      )}
    </div>
  )
}
