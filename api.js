// API client — replaces local IndexedDB with server calls for multi-device sync

const BASE = '/api'

async function request(url, options = {}) {
  const res = await fetch(BASE + url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || '请求失败')
  }
  return res.json()
}

// ─── Members ─────────────────────────────────────────────────────────────────
export async function getAllMembers() {
  return request('/members')
}

export async function addMember(name) {
  return request('/members', {
    method: 'POST',
    body: JSON.stringify({ name }),
  })
}

export async function updateMember(id, name) {
  return request(`/members/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name }),
  })
}

export async function deleteMember(id) {
  return request(`/members/${id}`, { method: 'DELETE' })
}

// ─── Records ─────────────────────────────────────────────────────────────────
export async function getAllRecords() {
  return request('/records')
}

export async function addRecord(record) {
  return request('/records', {
    method: 'POST',
    body: JSON.stringify(record),
  })
}

export async function updateRecord(id, updates) {
  return request(`/records/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  })
}

export async function deleteRecord(id) {
  return request(`/records/${id}`, { method: 'DELETE' })
}

export async function getLatestRecord() {
  return request('/records/latest')
}

// ─── Settings ────────────────────────────────────────────────────────────────
export async function getSettings() {
  return request('/settings')
}

export async function updateTotalCount(value) {
  return request('/settings/totalCount', {
    method: 'PUT',
    body: JSON.stringify({ value }),
  })
}

export async function updateAlertThreshold(value) {
  return request('/settings/alertThreshold', {
    method: 'PUT',
    body: JSON.stringify({ value }),
  })
}

// ─── Logs ────────────────────────────────────────────────────────────────────
export async function getAllLogs() {
  return request('/logs')
}

// ─── Seed ────────────────────────────────────────────────────────────────────
export async function seedIfEmpty() {
  return request('/seed', { method: 'POST' })
}
