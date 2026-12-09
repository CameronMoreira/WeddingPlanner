/**
 * Saves a snapshot of each venue website's preview (photo URLs, description, prices, package PDFs)
 * to public/previews.json, so the hosted GitHub Pages build can show venue photos without the local server.
 * Photos stay on the venues' own sites; only their URLs are saved.
 *
 *   npm run snapshot:previews            # use the local cache where it's fresh (under 7 days)
 *   npm run snapshot:previews -- --refresh   # re-read every venue site
 */
import fs from 'node:fs'
import path from 'node:path'
import { VENUES } from '../src/data/venues.ts'
import { createPreviewer } from '../server/preview.ts'

const refresh = process.argv.includes('--refresh')
const root = process.cwd()
const preview = createPreviewer(path.join(root, 'data'))
const out: Record<string, unknown> = {}

for (const v of VENUES) {
  if (!v.website) continue
  const p = await preview(v.website, refresh)
  console.log(`${p.error ? '✗' : '✓'} ${v.name}: ${p.images.length} photos${p.error ? ` (${p.error})` : ''}`)
  if (!p.error) out[v.website] = p
}

fs.writeFileSync(path.join(root, 'public', 'previews.json'), JSON.stringify(out, null, 1))
console.log(`Saved ${Object.keys(out).length} venue previews to public/previews.json`)
