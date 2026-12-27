import { useState } from 'react'
import type { Week } from './curriculum'

const RE = /(\/\/.*)|("(?:\\.|[^"\\])*")|(@\w+|\b(?:import|struct|class|final|enum|case|func|let|var|private|static|init|self|return|guard|else|if|for|in|do|catch|try|await|async|throws|throw|some|as|nil|true|false)\b)|(\b[A-Z]\w*)|(\b\d+\b)/g
const KIND = ['', 'c', 's', 'k', 't', 'n']

function paint(text: string) {
  const out: React.ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(RE)) {
    out.push(text.slice(last, m.index), <i key={m.index} className={KIND[m.findIndex((g, i) => i > 0 && g !== undefined)]}>{m[0]}</i>)
    last = m.index + m[0].length
  }
  return [...out, text.slice(last)]
}

export function useCopy() {
  const [label, setLabel] = useState('')
  const copy = async (text: string) => {
    let ok = true
    try { await navigator.clipboard.writeText(text) } catch { ok = false }
    setLabel(ok ? 'Đã chép' : 'Không chép được'); setTimeout(() => setLabel(''), 1600)
    return ok
  }
  return [label, copy] as const
}

export function Code({ week, day }: { week: Week; day: number }) {
  const [tab, setTab] = useState(day === 25 ? 1 : 0)
  const [label, copy] = useCopy()
  const cur = week.code[tab] ?? week.code[0]
  return (
    <div className="code">
      <div className="bar">
        {week.code.length > 1
          ? week.code.map((c, i) => <button type="button" key={c.title} aria-pressed={c === cur} onClick={() => setTab(i)}>{c.title}</button>)
          : <span>Code mẫu của tuần</span>}
        <button type="button" className="copy" onClick={() => copy(cur.text)}>{label || 'Chép code'}</button>
      </div>
      <pre tabIndex={0}><code>{paint(cur.text)}</code></pre>
    </div>
  )
}
