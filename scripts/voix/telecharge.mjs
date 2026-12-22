// Pose le modèle de voix à côté du site, pour ne dépendre de personne le jour où quelqu'un l'installe.
// node scripts/voix/telecharge.mjs <dossier>   (chaque fichier est vérifié par son empreinte)
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'
const M = JSON.parse(fs.readFileSync(new URL('../../src/voice/files.json', import.meta.url), 'utf8')), out = process.argv[2] ?? 'voix'; const sum = (b) => createHash('sha256').update(b).digest('hex'); let bad = 0
for (const l of ['fr', 'en']) for (const [f, size, sha] of M[l].files) {
  const to = path.join(out, l, f); if (fs.existsSync(to) && fs.statSync(to).size === size && sum(fs.readFileSync(to)) === sha) { console.log('déjà là', to); continue }
  fs.mkdirSync(path.dirname(to), { recursive: true }); let ok = false
  let pause = 5; for (let n = 0; n < 9 && !ok; n++) try { const r = await fetch(`https://huggingface.co/justdataplz/pocket-tts-web/resolve/${M.rev}/${M[l].dir}/${f}`); if (!r.ok) { pause = Math.max(pause, Math.min(90, Number(r.headers.get('retry-after')) || 0)); throw new Error('réponse ' + r.status) } const b = Buffer.from(await r.arrayBuffer()); if (b.length !== size || sum(b) !== sha) throw new Error('empreinte différente'); fs.writeFileSync(to, b); ok = true; console.log('reçu', to, (size / 1e6).toFixed(1), 'Mo') } catch (e) { console.log(f, String(e.message ?? e)); await new Promise((k) => setTimeout(k, pause * 1000)); pause = Math.min(90, pause * 2) } // Hugging Face répond parfois « trop de demandes » : on attend de plus en plus longtemps
  if (!ok) { bad++; fs.rmSync(to, { force: true }) }
}
fs.writeFileSync(path.join(out, 'CREDITS.txt'), `Voix de Pom : modèle Pocket TTS de Kyutai (CC BY 4.0), voix Estelle (français) et Jane, corpus VCTK (anglais, CC BY 4.0).\nConversion ONNX pour le navigateur : justdataplz/pocket-tts-web, révision ${M.rev}.\nhttps://huggingface.co/kyutai/pocket-tts\nhttps://huggingface.co/justdataplz/pocket-tts-web\n`)
if (bad) console.log(`::warning::${bad} fichier(s) de voix manquent : l'appli ira les chercher chez Hugging Face.`)
