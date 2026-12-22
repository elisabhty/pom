// Liste toutes les phrases à enregistrer : node --experimental-strip-types scripts/voix/lignes.mjs > lignes.json
import { readFileSync } from 'node:fs'
import { statics, nameId } from '../../src/story/compose.ts'
const P = JSON.parse(readFileSync(new URL('./prenoms.json', import.meta.url), 'utf8')); const out = {}
for (const l of ['fr', 'en']) { const seen = new Set(); out[l] = statics(l).map((x) => ({ ...x, k: 'line' })); for (const n of P[l].split(/\s+/)) { const id = nameId(n); if (!seen.has(id)) { seen.add(id); out[l].push({ id, text: n + '.', k: 'name' }) } } }
process.stdout.write(JSON.stringify(out))
