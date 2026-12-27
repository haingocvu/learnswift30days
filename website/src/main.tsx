import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { days, docs, late, prep, rhythm, selfCheck, setupInfo, weeks } from './curriculum'
import { DEFAULT_START, PARTS, count, dateOf, log, long, put, short, todayIndex, useStore, type State } from './store'
import { Sky } from './Sky'
import { Code, useCopy } from './Code'
import './style.css'

const Html = ({ html, as: Tag = 'div', className }: { html: string; as?: 'div' | 'span' | 'h2' | 'p'; className?: string }) =>
  <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />
const Tick = () => <svg className="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.8 4.8L19.5 7.5" /></svg>

const fromHash = () => { const n = +(/^#ngay-(\d+)$/.exec(location.hash)?.[1] ?? 0); return n >= 1 && n <= 28 ? n : 0 }
const PART_NAMES = { learn: 'Học', code: 'Gõ code', wrap: 'Chốt buổi' }
const PART_TIME = { learn: '45–60 phút', code: '45 phút', wrap: '10 phút' }

const markdown = (s: State) => '# Nhật ký học Swift\n\n' + days
  .filter(d => count(s, d.n) || log(s, d.n).note || log(s, d.n).min)
  .map(d => {
    const l = log(s, d.n)
    return `## Ngày ${d.n} (${short(dateOf(s, d.n))})\n\n${PARTS.map(p => `- [${l[p] ? 'x' : ' '}] ${PART_NAMES[p]}`).join('\n')}\n- Số phút: ${l.min || 0}\n\n${l.note || ''}`
  }).join('\n\n')

function Checklist({ id, items, state }: { id: string; items: string[]; state: State }) {
  return <>{items.map((t, i) => {
    const k = `${id}-${i}`
    return <label className="check" key={k}><input id={k} type="checkbox" checked={!!state.checks?.[k]} onChange={e => put('checks', { [k]: e.target.checked })} /><Tick /><Html as="span" html={t} /></label>
  })}</>
}

function App() {
  const { state, ready, status } = useStore()
  const [picked, setPicked] = useState(fromHash)
  const [label, copy] = useCopy()
  const [dump, setDump] = useState('')
  const today = todayIndex(state)
  const n = picked || Math.min(28, Math.max(1, today))
  const day = days[n - 1], week = weeks[Math.ceil(n / 7) - 1], entry = log(state, n)

  useEffect(() => { const f = () => setPicked(fromHash()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const go = (x: number) => { setPicked(x); try { history.replaceState(null, '', '#ngay-' + x) } catch { /* khung nhúng chặn */ } }

  const done = days.filter(d => count(state, d.n) === 3).length
  const behind = days.filter(d => d.n < today && count(state, d.n) < 3).length
  const hours = (days.reduce((a, d) => a + (log(state, d.n).min || 0), 0) / 60).toLocaleString('vi', { maximumFractionDigits: 1 })
  const headline = done === 28 ? 'Bay hết 28 chặng rồi' : today < 1 ? (today === 0 ? 'Mai cất cánh' : `Còn ${1 - today} ngày nữa cất cánh`)
    : behind ? `Còn ${behind} ngày cần học bù` : 'Đang bay đúng lịch'
  const minutes = (m: number) => put(`day-${n}`, { min: Math.min(1440, Math.max(0, Math.round(m) || 0)) }, 500)

  return <>
    <header>
      <div className="wrap top">
        <div><h1>Học Swift 28 ngày</h1><p>{headline}. Đã xong {done} ngày, học {hours} giờ.</p></div>
        <p className="status" role="status">{status}</p>
      </div>
      <Sky state={state} selected={n} onSelect={go} />
    </header>

    <main>
      <fieldset disabled={!ready} className="wrap day">
        <div className="lesson">
          <p className="when">Ngày {n}, {long(dateOf(state, n))}</p>
          <Html as="h2" html={day.learn} />
          {PARTS.map(p => (
            <div className="part" key={p} data-on={!!entry[p]}>
              <label className="check big">
                <input id={`p-${p}`} type="checkbox" checked={!!entry[p]} onChange={e => put(`day-${n}`, { [p]: e.target.checked })} /><Tick />
                <span><b>{PART_NAMES[p]} <small>{PART_TIME[p]}</small></b><Html as="span" html={p === 'learn' ? day.source : p === 'code' ? day.make : 'Viết ba dòng vào nhật ký, rồi commit'} /></span>
              </label>
              {p === 'learn' && day.links.length > 0 && <div className="links">{day.links.map(([t, u]) => <a key={u} href={u} target="_blank" rel="noopener">{t}</a>)}</div>}
            </div>
          ))}
        </div>
        <div className="journal">
          <label htmlFor="note">Nhật ký ngày {n}</label>
          <textarea id="note" value={entry.note ?? ''} placeholder={'Hôm nay học được gì?\nCòn vướng chỗ nào?\nMai làm gì trước?'} onChange={e => put(`day-${n}`, { note: e.target.value }, 700)} />
          <div className="time">
            <label htmlFor="min">Số phút học</label>
            <input id="min" type="number" inputMode="numeric" min={0} max={1440} value={entry.min || ''} placeholder="0" onChange={e => minutes(+e.target.value)} />
            {[15, 45].map(m => <button key={m} type="button" onClick={() => minutes((entry.min || 0) + m)}>+{m}</button>)}
          </div>
        </div>
        <nav aria-label="Chuyển ngày">
          <button type="button" disabled={n === 1} onClick={() => go(n - 1)}>Ngày trước</button>
          {today >= 1 && today <= 28 && n !== today && <button type="button" onClick={() => go(today)}>Về hôm nay</button>}
          <button type="button" className={count(state, n) === 3 ? 'main' : ''} disabled={n === 28} onClick={() => go(n + 1)}>Ngày sau</button>
        </nav>
      </fieldset>

      <section className="week"><div className="wrap">
        <div className="intro"><h2>Tuần {Math.ceil(n / 7)}: {week.name}</h2><Html as="p" html={week.intro} /><p>Cuối tuần có: <b>{week.product}</b></p></div>
        <div className="split">
          <Code key={`${week.name}-${n === 25}`} week={week} day={n} />
          <div className="notes">{week.notes.map(x => <div key={x.title} className={x.title === 'Đạt khi' ? 'goal' : ''}><h3>{x.title}</h3><Html html={x.html} /></div>)}</div>
        </div>
      </div></section>

      <fieldset disabled={!ready} className="wrap lists">
        <div>
          <h2>Trước khi bắt đầu</h2><Html html={setupInfo} />
          <Checklist id="prep" items={prep} state={state} />
          <div className="time start"><label htmlFor="start">Ngày bắt đầu</label><input id="start" type="date" value={state.cfg?.start || DEFAULT_START} onChange={e => e.target.value && put('cfg', { start: e.target.value })} /></div>
          <p>Đổi ngày này thì cả lịch dời theo, tiến độ vẫn giữ nguyên.</p>
        </div>
        <div><h2>Cuối tháng tự làm được</h2><p>Làm đủ bảy việc mà không cần AI viết hộ là đã nắm cơ bản.</p><Checklist id="self" items={selfCheck} state={state} /></div>
      </fieldset>

      <section className="guide"><div className="wrap lists">
        <div><h2>Nhịp học mỗi ngày</h2><Html html={rhythm} /></div>
        <div><h2>Khi bị trễ</h2><Html html={late} /></div>
        <div><h2>Tài liệu</h2><Html html={docs} /></div>
        <div><h2>Mang nhật ký đi</h2><p>Chép toàn bộ tiến độ và ghi chú thành Markdown để lưu vào repo.</p>
          <button type="button" className="main" onClick={async () => { const t = markdown(state); setDump(await copy(t) ? '' : t) }}>{label || 'Chép nhật ký'}</button>
          {dump && <textarea readOnly aria-label="Nhật ký Markdown" value={dump} onFocus={e => e.target.select()} />}</div>
      </div></section>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
