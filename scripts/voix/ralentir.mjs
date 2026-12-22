// Applique au dossier de travail le même ralenti que le téléphone : lit *.f32, écrit *.slow.f32. node scripts/voix/ralentir.mjs <dossier>
import fs from 'node:fs'; import { slow } from '../../src/voice/slow.js'
const d = process.argv[2]; let n = 0; for (const f of fs.readdirSync(d)) if (f.endsWith('.f32') && !f.endsWith('.slow.f32')) { const b = fs.readFileSync(d + '/' + f), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), y = slow(x); fs.writeFileSync(d + '/' + f.replace('.f32', '.slow.f32'), Buffer.from(y.buffer, y.byteOffset, y.byteLength)); n++ }
console.log(n, 'phrases posées')
