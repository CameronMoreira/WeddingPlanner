import fs from 'node:fs'
import { strFromU8, unzipSync } from 'fflate'

/** Minimal .xlsx reader: typed-in cell values and hyperlinks, keyed by cell reference ("B7"). Formulas are ignored. */
export interface Sheet {
  value: (ref: string) => string
  link: (ref: string) => string
  lastRow: number
}

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
const attr = (tag: string, name: string) => decode(tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1] ?? '')
/** joined text runs, without the phonetic hints Excel may add */
const runs = (xml: string) => [...xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => decode(m[1])).join('')

export function readXlsx(file: string): Record<string, Sheet> {
  const zip = unzipSync(fs.readFileSync(file))
  const part = (p: string) => (zip[p] ? strFromU8(zip[p]) : '')
  const rels = (p: string) => new Map([...part(p).matchAll(/<Relationship\s[^>]*>/g)].map((m) => [attr(m[0], 'Id'), attr(m[0], 'Target')]))
  const shared = [...part('xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => runs(m[1]))
  const bookRels = rels('xl/_rels/workbook.xml.rels')
  const out: Record<string, Sheet> = {}
  for (const [tag] of part('xl/workbook.xml').matchAll(/<sheet\s[^>]*>/g)) {
    const target = (bookRels.get(attr(tag, 'r:id')) ?? '').replace(/^\/?(xl\/)?/, '')
    const xml = part(`xl/${target}`)
    const links = rels(`xl/${target.replace(/([^/]+)$/, '_rels/$1.rels')}`)
    const values = new Map<string, string>()
    let lastRow = 0
    for (const [, head, body = ''] of xml.matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const raw = body.match(/<v>([\s\S]*?)<\/v>/)?.[1]
      const type = attr(head, 't')
      const val = type === 's' ? shared[Number(raw)] : type === 'inlineStr' ? runs(body) : raw && decode(raw)
      if (!val?.trim()) continue
      const ref = attr(head, 'r')
      values.set(ref, val.trim())
      lastRow = Math.max(lastRow, Number(ref.replace(/\D/g, '')))
    }
    const hyper = new Map<string, string>()
    for (const [h] of xml.matchAll(/<hyperlink\s[^>]*>/g)) hyper.set(attr(h, 'ref'), links.get(attr(h, 'r:id')) ?? '')
    out[attr(tag, 'name')] = { value: (r) => values.get(r) ?? '', link: (r) => hyper.get(r) ?? '', lastRow }
  }
  return out
}
