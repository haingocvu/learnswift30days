// Đọc thẳng giao-trinh-swift.md: sửa giáo trình rồi build lại là trang đổi theo.
import source from '../../giao-trinh-swift.md?raw'

export type Link = [label: string, url: string]
export type Day = { n: number; learn: string; source: string; make: string; links: Link[] }
export type Note = { title: string; html: string }
export type Week = { name: string; product: string; intro: string; code: { title: string; text: string }[]; notes: Note[] }

const inline = (t: string) =>
  t.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\((https[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')

const cells = (row: string) => row.replace(/^\| | \|$/g, '').split(' | ')
const isItem = (l: string) => /^(- |\d\. )/.test(l)

function block(text: string): string {
  const lines = text.trim().split('\n')
  if (lines[0].startsWith('|')) return `<ul>${lines.slice(2).map(l => `<li>${cells(l).map(inline).join('. ')}</li>`).join('')}</ul>`
  if (isItem(lines[0])) return `<ul>${lines.map(l => `<li>${inline(l.replace(/^(- |\d\. )/, ''))}</li>`).join('')}</ul>`
  return `<p>${inline(text)}</p>`
}
const blocks = (text: string) => text.trim().split(/\n\s*\n/).filter(Boolean).map(block).join('')
const checks = (text: string) => [...text.matchAll(/^- \[ \] (.+)$/gm)].map(m => inline(m[1]))
const noChecks = (text: string) => text.replace(/^- \[ \] .+\n?/gm, '')

const sections = new Map(source.split(/^## /m).slice(1).map(s => {
  const i = s.indexOf('\n')
  return [s.slice(0, i).trim(), s.slice(i + 1)] as const
}))
const section = (name: string) => {
  const s = sections.get(name)
  if (s === undefined) throw new Error(`Giáo trình thiếu mục "${name}"`)
  return s
}

const DAY = 'https://www.hackingwithswift.com/100/swiftui/'
const HWS = 'https://www.hackingwithswift.com/books/ios-swiftui/'
const BOOK = 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/'
const d = (...n: number[]): Link[] => n.map(x => [`Day ${x}`, DAY + x])

const links: Record<number, Link[]> = {
  1: d(1, 2), 2: d(3, 4), 3: d(5, 6), 4: d(7, 8), 5: d(9), 6: d(14),
  7: [['A Swift Tour', BOOK + 'guidedtour']],
  8: d(10, 11), 9: d(12), 10: [['Enumerations', BOOK + 'enumerations']], 11: d(13),
  12: [...d(8), ['Codable', HWS + 'archiving-swift-objects-with-codable'], ['Error Handling', BOOK + 'errorhandling']],
  13: [['Concurrency', BOOK + 'concurrency']],
  15: d(16), 16: d(17), 17: d(20),
  18: [['List', HWS + 'introducing-list-your-best-friend'], ['onDelete()', HWS + 'deleting-items-using-ondelete']],
  19: d(36, 43),
  20: [['@Binding', HWS + 'creating-a-custom-component-with-binding'], ['URLSession', HWS + 'sending-and-receiving-codable-data-with-urlsession-and-swiftui']],
  21: d(37),
  23: [['SwiftData', HWS + 'introduction-to-swiftdata-and-swiftui'], ...d(54)],
  24: [['DatePicker', HWS + 'selecting-dates-and-times-with-datepicker'], ['Xóa', HWS + 'deleting-from-a-swiftdata-query'], ['Sửa', HWS + 'editing-swiftdata-model-objects']],
  25: [['Local notifications', HWS + 'scheduling-local-notifications']],
}

const products = [...section('Lộ trình 4 tuần').matchAll(/^\| \d \(ngày.*?\| .*? \| (.*?) \|$/gm)].map(m => m[1])

export const days: Day[] = []
export const weeks: Week[] = [...sections].flatMap(([name, body]) => {
  const head = /^Tuần (\d): (.+)/.exec(name)
  if (!head) return []
  for (const r of body.matchAll(/^\| (\d+) \| (.*?) \| (.*?) \| (.*?) \|$/gm))
    days.push({ n: +r[1], learn: inline(r[2]), source: inline(r[3]), make: inline(r[4]), links: links[+r[1]] ?? [] })
  const code = [...body.matchAll(/(?:^\*\*(Ngày[^\n]+)\*\*\n\n)?^```swift\n([\s\S]*?)^```/gm)]
    .map(m => ({ title: m[1] ?? '', text: m[2].trimEnd() }))
  const rest = body.replace(/^```swift\n[\s\S]*?^```/gm, '').replace(/^\*\*Ngày[^\n]+\n/gm, '').replace(/^\|.*\n/gm, '')
  const [intro, ...tail] = rest.trim().split(/\n\s*\n/)
  const notes: Note[] = []
  for (const t of tail) {
    const m = /^\*\*(.+?):\*\*\s*([\s\S]*)$/.exec(t.trim())
    if (m) notes.push({ title: m[1], html: m[2] ? block(m[2][0].toUpperCase() + m[2].slice(1)) : '' })
    else if (notes.length) notes[notes.length - 1].html += block(t)
  }
  return [{ name: head[2], product: products[+head[1] - 1], intro: inline(intro), code, notes }]
})
if (days.length !== 28 || weeks.length !== 4) throw new Error('Không đọc đủ 28 ngày từ giáo trình')

const setup = section('Chuẩn bị và nhịp học'), final = section('Tự kiểm tra cuối tháng')
const cut = noChecks(setup).indexOf('Mỗi buổi')
export const prep = checks(setup)
export const setupInfo = blocks(noChecks(setup).slice(0, cut))
export const rhythm = blocks(noChecks(setup).slice(cut))
export const selfCheck = checks(final)
export const late = blocks(noChecks(final).split(/\n\s*\n/).slice(1).join('\n\n'))
export const docs = blocks(section('Tài liệu miễn phí'))
