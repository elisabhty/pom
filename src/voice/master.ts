// Une même pièce pour toutes les voix (la banque, le téléphone, la sienne) : même niveau, un peu d'air autour.
import { rand } from '../story/compose'
/** dur : la voix ; all : la voix et le silence qui la suit. */
export type Clip = { url: string; dur: number; all: number; pauses: [number, number][]; mute?: boolean }
const SR = 24000
const OAC = () => (window.OfflineAudioContext ?? (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext)
export async function decode(b: ArrayBuffer): Promise<Float32Array> {
  try { const c = new (OAC())(1, 1, SR); const x = await c.decodeAudioData(b.slice(0)); if (x.sampleRate === SR && x.numberOfChannels === 1) return x.getChannelData(0); const o = new (OAC())(1, Math.max(1, Math.ceil(x.duration * SR)), SR); const s = o.createBufferSource(); s.buffer = x; s.connect(o.destination); s.start(); return (await o.startRendering()).getChannelData(0) } catch {
    // un Safari qui refuse le 24 kHz : on décode à son rythme, puis on rééchantillonne à la main
    const x = await new (OAC())(1, 1, 44100).decodeAudioData(b.slice(0)), a = x.getChannelData(0), k = x.sampleRate / SR, y = new Float32Array(Math.floor(a.length / k)); for (let i = 0; i < y.length; i++) { const p = i * k, q = Math.floor(p), f = p - q; y[i] = a[q] * (1 - f) + (a[q + 1] ?? 0) * f } return y
  }
}
/** Coupe les blancs, met tout le monde au même niveau. */
export function level(a: Float32Array, target = 0.105) {
  const w = 240, e: number[] = []; for (let i = 0; i + w <= a.length; i += w) { let s = 0; for (let k = i; k < i + w; k++) s += a[k] * a[k]; e.push(Math.sqrt(s / w)) }
  const mx = Math.max(...e, 1e-6), on = e.map((v) => v > Math.max(0.005, mx * 0.035)); const i0 = Math.max(0, on.indexOf(true) - 4) * w, i1 = Math.min(a.length, (on.lastIndexOf(true) + 10) * w); if (i1 <= i0) return a.slice()
  const v = e.filter((x) => x > mx * 0.12); const r = Math.sqrt(v.reduce((s, x) => s + x * x, 0) / Math.max(1, v.length)); const o = a.slice(i0, i1); let g = Math.min(9, target / Math.max(1e-5, r)), p = 0; for (const x of o) p = Math.max(p, Math.abs(x)); if (p * g > 0.94) g = 0.94 / p
  const f = 240; for (let i = 0; i < o.length; i++) o[i] *= g * Math.min(1, i / f, (o.length - i) / (f * 3)); return o
}
/** Les silences à l'intérieur de la phrase : ils servent à éclairer les mots au bon moment. */
export function pausesOf(a: Float32Array): [number, number][] { const w = 240, out: [number, number][] = []; let mx = 0; for (const x of a) mx = Math.max(mx, Math.abs(x)); let s = -1; for (let i = 0, t = 0; i + w <= a.length; i += w, t++) { let e = 0; for (let k = i; k < i + w; k++) e += a[k] * a[k]; const q = Math.sqrt(e / w) < mx * 0.022; if (q && s < 0) s = t; if ((!q || i + 2 * w > a.length) && s >= 0) { if (t - s >= 11) out.push([(s * w) / SR, (t * w) / SR]); s = -1 } } return out }
let IR: AudioBuffer | null = null
const room = (c: BaseAudioContext) => { if (IR) return IR; const n = Math.round(1.15 * SR), b = c.createBuffer(2, n, SR), R = rand(41); for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); let lp = 0, e = 0; for (let i = Math.round(0.016 * SR); i < n; i++) { const t = i / SR; lp += ((R() * 2 - 1) - lp) * (0.62 - 0.32 * Math.min(1, t)); d[i] = lp * Math.exp(-t * 5.4); e += d[i] * d[i] } const g = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) d[i] *= g } return (IR = b) }
export function wav(ch: Float32Array[], sr = SR): Blob { const n = ch[0].length, k = ch.length, b = new ArrayBuffer(44 + n * k * 2), d = new DataView(b); const s = (o: number, x: string) => { for (let i = 0; i < x.length; i++) d.setUint8(o + i, x.charCodeAt(i)) }; s(0, 'RIFF'); d.setUint32(4, 36 + n * k * 2, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, k, true); d.setUint32(24, sr, true); d.setUint32(28, sr * k * 2, true); d.setUint16(32, k * 2, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, n * k * 2, true); const o = new Int16Array(b, 44); for (let i = 0, p = 0; i < n; i++) for (let q = 0; q < k; q++) { const v = ch[q][i]; o[p++] = (v < -1 ? -1 : v > 1 ? 1 : v) * 32767 } return new Blob([b], { type: 'audio/wav' }) }
/** mood « call » : la voix arrive d'abord comme au téléphone, puis la pièce s'ouvre. */
export async function master(raw: Float32Array, opt: { wet?: number; phone?: boolean; tail?: number } = {}): Promise<Clip> {
  const a = level(raw), dur = a.length / SR, pauses = pausesOf(a), n = a.length + Math.round(Math.max(0.35, opt.tail ?? 0.75) * SR), all = n / SR
  try {
    const c = new (OAC())(2, n, SR); const b = c.createBuffer(1, a.length, SR); b.copyToChannel(a as Float32Array<ArrayBuffer>, 0); const s = c.createBufferSource(); s.buffer = b; let head: AudioNode = s
    if (opt.phone) { const h = c.createBiquadFilter(), l = c.createBiquadFilter(), g = c.createGain(); h.type = 'highpass'; h.frequency.value = 420; h.Q.value = 0.9; l.type = 'lowpass'; l.frequency.value = 3000; l.Q.value = 0.9; g.gain.value = 1.25; head = s.connect(h).connect(l).connect(g) }
    const dry = c.createGain(), wet = c.createGain(), v = c.createConvolver(); dry.gain.value = 0.95; wet.gain.value = opt.phone ? 0.02 : (opt.wet ?? 0.13); v.normalize = false; v.buffer = room(c); head.connect(dry).connect(c.destination); head.connect(v).connect(wet).connect(c.destination); s.start()
    const r = await c.startRendering(), L = r.getChannelData(0), D = r.getChannelData(1); const f = Math.min(2400, n - a.length); for (let i = 0; i < f; i++) { const k = i / f; L[n - 1 - i] *= k; D[n - 1 - i] *= k } return { url: URL.createObjectURL(wav([L, D])), dur, all, pauses }
  } catch { const x = new Float32Array(n); x.set(a); return { url: URL.createObjectURL(wav([x])), dur, all, pauses } }
}
/** Le temps de lire une phrase qui n'a pas de voix : un silence, pour que le lecteur continue d'avancer. */
export const quiet = (dur: number, tail: number): Clip => ({ url: URL.createObjectURL(wav([new Float32Array(Math.round((dur + tail) * 8000))], 8000)), dur, all: dur + tail, pauses: [], mute: true })
/** À quel instant chaque mot est dit : on répartit les lettres sur le temps parlé, en sautant les silences. */
export function wordTimes(text: string, c: { dur: number; pauses: [number, number][] }): number[] {
  const w = text.split(/\s+/).filter(Boolean), len = w.map((x) => x.length + (/[,;:]$/.test(x) ? 0.6 : 0) + 1), tot = len.reduce((a, b) => a + b, 0); const quiet = c.pauses.reduce((s, [a, b]) => s + b - a, 0), talk = Math.max(0.1, c.dur - quiet - 0.1); let acc = 0; return len.map((l) => { let t = (acc / tot) * talk; acc += l; for (const [a, b] of c.pauses) { if (t >= a - 0.02) t += b - a } return t })
}
