// La voix travaille à part, pour ne jamais ralentir l'écran.
import * as ort from 'onnxruntime-web/wasm'
import wasm from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'
import { Engine } from './engine.js'
import { slow } from './slow.js'
ort.env.wasm.wasmPaths = { wasm }; ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error'
let e = null, gen = 0; const Q = []; let busy = false
const pump = async () => {
  if (busy) return; busy = true
  while (Q.length) {
    const { id, text, seed, g } = Q.shift(); if (g !== gen) { postMessage({ k: 'none', id }); continue }
    try { const t = performance.now(); let r = null; for (let q = 0; q < 3 && !(r && r.ok); q++) { r = await e.say(text, { seed: seed + q * 97, stop: () => g !== gen }); if (g !== gen) { r = null; break } } if (!r) postMessage({ k: 'none', id }); else { const speed = r.a.length / e.c.sample_rate / ((performance.now() - t) / 1000), a = slow(r.a).slice(); postMessage({ k: 'pcm', id, a, sr: e.c.sample_rate, speed }, [a.buffer]) } } catch (x) { postMessage({ k: 'none', id, e: String(x?.message ?? x) }) }
  }
  busy = false
}
self.onmessage = async ({ data: m }) => {
  if (m.k === 'load') {
    try {
      const c = await caches.open(m.cache); const get = async (f) => { const r = (await c.match(m.key + f)) ?? (await fetch(m.base + f)); if (!r.ok) throw new Error('fichier ' + f); return r }; const buf = async (f) => (await get(f)).arrayBuffer(); const n = new Engine(ort)
      await n.load({ bundle: await (await get('bundle.json')).json(), tokenizer: await (await get('tokenizer.json')).json(), init: await buf('mimi_init.bin'), voice: await buf(`voices/${m.voice}.bin`), nets: { text: () => buf('text_conditioner.onnx'), flow: () => buf('flow_lm_flow.onnx'), dec: () => buf('mimi_decoder.onnx'), main: () => buf('flow_lm_main.onnx') } }); e = n; postMessage({ k: 'ready' }); void pump()
    } catch (x) { postMessage({ k: 'fail', e: String(x?.message ?? x) }) }
  } else if (m.k === 'say') { Q.push({ ...m, g: gen }); if (e) void pump() } else if (m.k === 'drop') { gen++ }
}
