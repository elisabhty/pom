// Moteur de voix du téléphone : la boucle de génération de Pocket TTS (Kyutai, CC BY 4.0) sur onnxruntime-web, un seul cœur.
// Rien ne sort du téléphone : le texte entre ici, le son en sort.
const F16 = typeof Float16Array !== 'undefined' ? Float16Array : null
const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
/** Découpe en morceaux de mots (modèle unigramme de SentencePiece, meilleur chemin). */
export class Tokenizer {
  constructor(t) {
    this.v = new Map(); this.b = new Map(); let mn = 0, mx = 1
    t.pieces.forEach(([w, s, k], i) => { if (k === 1 || k === 4) { this.v.set(w, [i, s]); mx = Math.max(mx, w.length); mn = Math.min(mn, s) } else if (k === 6) this.b.set(parseInt(w.slice(3, 5), 16), i) })
    this.mx = mx; this.unk = mn - 10
  }
  encode(s) {
    const x = '▁' + s.replaceAll(' ', '▁'), n = x.length, sc = new Float64Array(n + 1).fill(-1e18), fr = new Int32Array(n + 1), id = new Array(n + 1); sc[0] = 0
    for (let i = 0; i < n; i++) {
      if (sc[i] <= -1e18) continue
      for (let l = 1; l <= Math.min(this.mx, n - i); l++) { const p = this.v.get(x.substr(i, l)); if (p && sc[i] + p[1] > sc[i + l]) { sc[i + l] = sc[i] + p[1]; fr[i + l] = i; id[i + l] = [p[0]] } }
      if (sc[i] + this.unk > sc[i + 1]) { sc[i + 1] = sc[i] + this.unk; fr[i + 1] = i; id[i + 1] = [...new TextEncoder().encode(x[i])].map((b) => this.b.get(b) ?? 0) }
    }
    const r = []; for (let i = n; i > 0; i = fr[i]) r.unshift(...id[i]); return r
  }
}
/** Ponctuation et guillemets, comme à l'entraînement du modèle. @param {string} s @param {any} t */
export function normalize(s, t) {
  let x = s.trim().replace(/\s+/g, ' '); for (const [a, b] of Object.entries(t.replace_characters ?? {})) x = x.replaceAll(a, b)
  x = x.replace(/[’‘]/g, "'").replace(/…/g, '.').replace(/[«»“”"]/g, ''); if (t.remove_semicolons) x = x.replaceAll(';', ',')
  x = x.replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').trim(); if (!x) return ''; if (t.capitalize_first_letter) x = x[0].toUpperCase() + x.slice(1); return /[\p{L}\p{N}]$/u.test(x) ? x + '.' : x
}
export class Engine {
  constructor(ort) { this.ort = ort }
  /** @param {{bundle:any,tokenizer:any,init:ArrayBuffer,voice:ArrayBuffer,nets:Record<string,()=>Promise<ArrayBuffer>>}} m */
  async load({ bundle, tokenizer, nets, init, voice }) {
    this.c = bundle; this.tok = new Tokenizer(tokenizer); this.s = {}
    for (const [k, f] of Object.entries(nets)) this.s[k] = await this.ort.InferenceSession.create(new Uint8Array(await f()), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' })
    const d = new DataView(init), T = ['float32', 'int64', 'bool', 'float16']; let p = 8; this.init = []
    for (let n = d.getUint32(4, true); n > 0; n--) { const ty = d.getUint8(p), nd = d.getUint8(p + 1); p += 2; const dims = []; for (let k = 0; k < nd; k++, p += 4) dims.push(d.getUint32(p, true)); const nb = d.getUint32(p, true); p += 4; const b = init.slice(p, p + nb); p += nb; this.init.push([T[ty], ty === 0 ? new Float32Array(b) : ty === 1 ? new BigInt64Array(b) : ty === 2 ? new Uint8Array(b) : F16 ? new F16(b) : new Uint16Array(b), dims]) }
    this.rows = new DataView(voice).getUint32(8, true); this.vc = new Uint16Array(voice.slice(20))
  }
  /** Une phrase, en Float32 à 24 kHz. Renvoie aussi si le modèle a bien fini sa phrase. @param {string} text */
  async say(text, { seed = 1, temp = 0.3, stop = () => false } = {}) {
    const { ort, c, s } = this, x = normalize(text, c.text); if (!x) return null; const ids = this.tok.encode(x), C = c.capacity, L = c.layers, H = c.heads, D = c.head_dim, T = (t, d, m) => new ort.Tensor(t, d, m)
    const R = rng(seed), gauss = () => Math.sqrt(-2 * Math.log(R() || 1e-9)) * Math.cos(6.283185307 * R())
    const emb = (await s.text.run({ token_ids: T('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]) }))[s.text.outputNames[0]]
    const K = Array.from({ length: L * 2 }, () => new Uint16Array(H * C * D)), V = K.map((a) => (F16 ? new F16(a.buffer) : a)), W = this.rows, per = H * W * D
    for (let q = 0; q < L * 2; q++) for (let h = 0; h < H; h++) K[q].set(this.vc.subarray(q * per + h * W * D, q * per + (h + 1) * W * D), h * C * D)
    let pos = W; const o0 = s.main.outputNames
    const step = async (seq, te) => {
      const f = { sequence: seq, text_embeddings: te }; for (let l = 0; l < L; l++) { f[`state_${3 * l}`] = T('float16', V[2 * l], [1, H, C, D]); f[`state_${3 * l + 1}`] = T('float16', V[2 * l + 1], [1, H, C, D]); f[`state_${3 * l + 2}`] = T('int64', BigInt64Array.of(BigInt(pos)), [1]) }
      const r = await s.main.run(f); let nl = 0
      for (let l = 0; l < L; l++) for (let z = 0; z < 2; z++) { const t = r[`out_state_${3 * l + z}`]; nl = t.dims[2]; const d = t.data, a = K[2 * l + z], u = new Uint16Array(d.buffer, d.byteOffset, d.length); for (let h = 0; h < H; h++) a.set(u.subarray(h * nl * D, (h + 1) * nl * D), (h * C + pos) * D) }
      pos += nl; return [r[o0[0]].data.slice(), r[o0[1]].data[0]]
    }
    const Z = c.latent_dim, one = [1, 1], S0 = T('float32', new Float32Array([0]), one), S1 = T('float32', new Float32Array([1]), one), T0 = T('float32', new Float32Array(0), [1, 0, c.conditioning_dim])
    await step(T('float32', new Float32Array(0), [1, 0, Z]), emb); let cur = new Float32Array(Z).fill(NaN), eos = -1; const lat = [], after = (x.split(' ').length <= 4 ? 3 : 1) + 2, sd = Math.sqrt(temp)
    for (let n = 0; n < 230 && pos < C - 1; n++) {
      if (stop()) return null
      const [cd, e] = await step(T('float32', cur, [1, 1, Z]), T0); if (e > c.eos_threshold && eos < 0) eos = n; if (eos >= 0 && n >= eos + after) break
      const z = new Float32Array(Z); for (let i = 0; i < Z; i++) z[i] = gauss() * sd
      const v = (await s.flow.run({ c: T('float32', cd, [c.conditioning_dim]), s: S0, t: S1, x: T('float32', z.slice(), [1, Z]) }))[s.flow.outputNames[0]].data; for (let i = 0; i < Z; i++) z[i] += v[i]; lat.push(z); cur = z
    }
    let st = this.init.map(([t, d, m]) => T(t, d, m)); const parts = [], inn = s.dec.inputNames, onn = s.dec.outputNames
    for (let k = 0; k < lat.length; k += 12) { if (stop()) return null; const g = lat.slice(k, k + 12), b = new Float32Array(g.length * Z); g.forEach((z, i) => b.set(z, i * Z)); const f = { [inn[0]]: T('float32', b, [1, g.length, Z]) }; st.forEach((t, i) => { f[inn[i + 1]] = t }); const r = await s.dec.run(f); parts.push(r[onn[0]].data.slice()); st = onn.slice(1).map((n) => r[n]) }
    const a = new Float32Array(parts.reduce((q, p) => q + p.length, 0)); let o = 0; for (const p of parts) { a.set(p, o); o += p.length }
    const rate = x.length / (a.length / c.sample_rate); return { a, ok: eos >= 0 && rate > 6.5 && rate < 30 }
  }
}
