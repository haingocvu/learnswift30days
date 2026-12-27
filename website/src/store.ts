import { useSyncExternalStore } from 'react'

export type DayLog = { learn?: boolean; code?: boolean; wrap?: boolean; min?: number; note?: string }
export type State = { cfg?: { start?: string }; checks?: Record<string, boolean> } & { [day: `day-${number}`]: DayLog | undefined }
type View = { state: State; ready: boolean; status: string }
type Bag = Record<string, Record<string, unknown> | undefined>

export const PARTS = ['learn', 'code', 'wrap'] as const
export const DEFAULT_START = '2026-12-28'
const LS = 'swift28' // giữ nguyên khóa và id tài liệu của bản trước để không mất dữ liệu

let view: View = { state: {}, ready: false, status: 'Đang tải tiến độ…' }
try { view.state = JSON.parse(localStorage.getItem(LS) || '{}') || {} } catch { /* trình duyệt chặn lưu */ }

const subs = new Set<() => void>()
const emit = (p: Partial<View>) => { view = { ...view, ...p }; subs.forEach(f => f()) }
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => { subs.delete(f) }), () => view)

let col: any = null
const dirty = new Set<string>(), busy = new Set<string>()
const timers: Record<string, ReturnType<typeof setTimeout>> = {}
const mirror = () => { try { localStorage.setItem(LS, JSON.stringify(view.state)) } catch { /* bỏ qua */ } }

async function flush(k: string): Promise<void> {
  clearTimeout(timers[k])
  if (!col || !dirty.has(k) || busy.has(k)) return
  busy.add(k); dirty.delete(k); emit({ status: 'Đang lưu…' })
  let ok = true
  try { await col.doc(k).set((view.state as Bag)[k]) }
  catch {
    ok = false; dirty.add(k); emit({ status: 'Chưa lưu được, sẽ thử lại sau 5 giây' })
    timers[k] = setTimeout(() => flush(k), 5000)
  }
  busy.delete(k)
  if (!ok) return
  if (dirty.has(k)) return flush(k)
  if (!dirty.size && !busy.size) emit({ status: 'Đã lưu vào tài khoản Claude' })
}

export function put(k: string, patch: Record<string, unknown>, wait = 0) {
  if (!view.ready) return
  emit({ state: { ...view.state, [k]: { ...(view.state as Bag)[k], ...patch } } as State })
  mirror()
  if (!col) return emit({ status: 'Đã lưu trong trình duyệt này' })
  dirty.add(k); clearTimeout(timers[k]); timers[k] = setTimeout(() => flush(k), wait)
}

const flushAll = () => [...dirty].forEach(flush)
addEventListener('pagehide', flushAll)
document.addEventListener('visibilitychange', () => { if (document.hidden) flushAll() })

async function connect() {
  const claude = (window as any).claude
  const failed = 'Không đọc được tiến độ đã lưu. Tải lại trang để thử lại'
  const slow = setTimeout(() => { if (!view.ready) emit({ status: 'Tải lâu hơn bình thường. Các ô sẽ mở khi đọc xong tiến độ' }) }, 10000)
  try {
    const [db, user] = await Promise.all([claude?.use?.('db'), claude?.use?.('user')])
    const id = db && await user?.id?.()
    if (!id) { clearTimeout(slow); return emit({ ready: true, status: 'Tiến độ chỉ lưu trong trình duyệt này' }) }
    const c = db.collection('data/users/' + id)
    c.onSnapshot((q: any) => {
      if (!view.ready && q.metadata?.fromCache) return
      const next: Bag = {}
      q.docs.forEach((s: any) => { next[s.id] = { ...s.data() } })
      // Bản đang sửa ở máy này thắng bản vừa nhận về
      for (const k of [...dirty, ...busy]) next[k] = (view.state as Bag)[k]
      clearTimeout(slow); col = c
      emit({ state: next as State, ready: true, status: view.ready ? view.status : 'Tiến độ lưu vào tài khoản Claude' })
      mirror()
    }, () => emit({ status: view.ready ? 'Mất kết nối. Tải lại trang để đồng bộ tiếp' : failed }))
  } catch { clearTimeout(slow); emit({ status: failed }) }
}
connect()

export const log = (s: State, n: number): DayLog => s[`day-${n}`] ?? {}
export const count = (s: State, n: number) => PARTS.filter(p => log(s, n)[p]).length
const startDate = (s: State) => { const [y, m, d] = (s.cfg?.start || DEFAULT_START).split('-').map(Number); return new Date(y, m - 1, d) }
export const dateOf = (s: State, n: number) => { const d = startDate(s); d.setDate(d.getDate() + n - 1); return d }
export const todayIndex = (s: State) => {
  const a = new Date(), b = startDate(s)
  return Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5) + 1
}
export const short = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`
export const long = (d: Date) => d.toLocaleDateString('vi', { weekday: 'long', day: 'numeric', month: 'numeric' }).toLowerCase()
