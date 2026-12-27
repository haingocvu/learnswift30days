import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { weeks } from './curriculum'
import { count, dateOf, short, todayIndex, type State } from './store'

const H = 430, MIN = 1260
type P = { x: number; y: number }

const curve = (p: P[]) => p.slice(1).reduce((s, b, i) => {
  const a = p[i], z = p[i - 1] ?? a, c = p[i + 2] ?? b
  return s + `C${a.x + (b.x - z.x) / 6} ${a.y + (b.y - z.y) / 6} ${b.x - (c.x - a.x) / 6} ${b.y - (c.y - a.y) / 6} ${b.x} ${b.y}`
}, `M${p[0].x} ${p[0].y}`)

// Dãy đồi vẽ theo tỉ lệ chiều rộng để không méo khi cửa sổ đổi cỡ
const hills = (w: number, base: number, amp: number, k: number, phase: number) => {
  const pts = Array.from({ length: 41 }, (_, i) => ({ x: w * i / 40, y: base - amp * (Math.sin(i / 40 * k + phase) + .4 * Math.sin(i / 40 * k * 2.3 + phase * 2)) }))
  return curve(pts) + `L${w} ${H}L0 ${H}Z`
}

const Cloud = ({ x, y, s, o }: { x: number; y: number; s: number; o: number }) =>
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="var(--cloud)" d="M8 60C-10 60-8 36 12 36 12 14 42 6 54 24 66-2 108 2 110 30 124 20 146 30 142 46 158 46 158 60 146 60Z" />

export function Sky({ state, selected, onSelect }: { state: State; selected: number; onSelect: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(MIN)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(MIN, e.contentRect.width)))
    ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])

  const pad = Math.max(40, (w - 1360) / 2)
  const pts = Array.from({ length: 28 }, (_, i) => ({ x: pad + i * (w - 2 * pad) / 27, y: 262 - 132 * i / 27 - 24 * Math.sin(i / 7 * 2 * Math.PI) }))
  const next = [...Array(28).keys()].find(i => count(state, i + 1) < 3)
  const at = next ?? 27, bird = pts[at], today = todayIndex(state)

  const first = useRef(true)
  useEffect(() => {
    const el = box.current!, x = pts[selected - 1].x
    if (el.scrollWidth <= el.clientWidth) return
    const calm = first.current || matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: x - el.clientWidth / 2, behavior: calm ? 'instant' : 'smooth' })
    first.current = false
  }, [selected, w])

  return (
    <div className="sky" ref={box} role="group" aria-label="Lịch 28 ngày">
      <div className="scene" style={{ width: w, height: H }}>
        <svg width={w} height={H} aria-hidden="true">
          <circle className="sun" cx={w * .86} cy={318} r="74" />
          <Cloud x={w * .07} y={70} s={1.15} o={.75} /><Cloud x={w * .36} y={24} s={.8} o={.5} />
          <Cloud x={w * .55} y={214} s={1.3} o={.8} /><Cloud x={w * .79} y={196} s={.7} o={.6} />
          <path d={hills(w, 336, 14, 11, 1)} fill="var(--hill3)" />
          <path d={hills(w, 358, 12, 8, 3)} fill="var(--hill2)" />
          <path d={hills(w, 380, 6, 14, 0)} fill="var(--hill1)" />
          <path d={curve(pts)} className="route" />
          {at > 0 && <path d={curve(pts.slice(0, at + 1))} className="flown" />}
        </svg>
        {weeks.map((k, i) => (
          <div className="stage" key={k.name} style={{ left: pts[i * 7].x - 18, width: pts[6].x - pts[0].x + 30 }}><b>{k.name}</b></div>
        ))}
        {pts.map((p, i) => {
          const n = i + 1, c = count(state, n)
          return (
            <button key={n} type="button" className="stop" data-parts={c} data-today={n === today || undefined}
              aria-pressed={n === selected} aria-label={`Ngày ${n}, ${short(dateOf(state, n))}, xong ${c}/3 phần${n === today ? ', hôm nay' : ''}`}
              style={{ left: p.x, top: p.y }} onClick={() => onSelect(n)}>
              <span>{n}</span>{(n === selected || n === today) && <em>{n === today ? 'Hôm nay' : short(dateOf(state, n))}</em>}
            </button>
          )
        })}
        <svg className="bird" viewBox="0 0 120 80" aria-hidden="true" style={{ transform: `translate(${bird.x - 44}px, ${bird.y - 84}px)` }}>
          <g transform="rotate(-14 60 40)">
            <path fill="var(--orange)" d="M106 40C101 34 91 33 82 34 74 18 54 5 24 1 45 14 57 26 62 35 48 36 34 35 12 29L27 40 12 51C34 45 48 44 62 45 57 54 45 66 24 79 54 75 74 62 82 46 91 47 101 46 106 40Z" />
            <path fill="var(--orange-deep)" d="M106 40C101 46 91 47 82 46 74 62 54 75 24 79 45 66 57 54 62 45 48 44 34 45 12 51L27 40Z" />
            <circle cx="96" cy="38.5" r="1.7" fill="#fff" />
          </g>
        </svg>
      </div>
    </div>
  )
}
