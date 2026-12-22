// La voix qui dit les mots de la personne. Un seul téléchargement, gardé sur le téléphone ; ensuite, plus de réseau et plus de facture.
import { useSyncExternalStore } from 'react'
import files from './files.json'
import type { Lang } from '../story/types'
export type VoiceState = { on: 'off' | 'down' | 'asleep' | 'boot' | 'ready' | 'fail'; got: number; total: number; lang: Lang | null; speed: number }
type F = { dir: string; voice: string; files: [string, number, string][] }
const M = files as unknown as { rev: string } & Record<Lang, F>
const CACHE = 'pom-voix-' + M.rev.slice(0, 8); const key = (l: Lang) => `https://pom.voix/${l}/`
const local = (l: Lang) => new URL(`${import.meta.env.BASE_URL}voix/${l}/`, location.href).href; const far = (l: Lang) => `https://huggingface.co/justdataplz/pocket-tts-web/resolve/${M.rev}/${M[l].dir}/`
export const voiceSize = (l: Lang) => M[l].files.reduce((a, f) => a + f[1], 0)
let st: VoiceState = { on: 'off', got: 0, total: 1, lang: null, speed: 0 }; const subs = new Set<() => void>(); const put = (p: Partial<VoiceState>) => { st = { ...st, ...p }; subs.forEach((f) => f()) }
export const useVoice = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => st, () => st)
export const voice = () => st
if (import.meta.env.DEV) (window as unknown as { __voice: unknown }).__voice = voice
const able = () => typeof Worker !== 'undefined' && typeof caches !== 'undefined' && typeof WebAssembly !== 'undefined'
export const voicePossible = able
/** Les fichiers sont-ils déjà là ? */
export async function installed(l: Lang): Promise<boolean> { if (!able()) return false; try { const c = await caches.open(CACHE); for (const [f] of M[l].files) if (!(await c.match(key(l) + f))) return false; return true } catch { return false } }
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
async function grab(l: Lang, f: string, size: number, sha: string, tick: (n: number) => void): Promise<Blob> {
  let err: unknown
  for (const base of [local(l), far(l)]) try {
    const r = await fetch(base + f, { cache: 'no-store' }); if (!r.ok || /text\/html/.test(r.headers.get('content-type') ?? '')) throw new Error('absent'); const parts: BlobPart[] = []; let n = 0
    if (r.body) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value as BlobPart); n += value.length; tick(value.length) } } else { const b = await r.arrayBuffer(); parts.push(b); n = b.byteLength; tick(n) }
    const blob = new Blob(parts); if (blob.size !== size || (crypto.subtle && hex(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())) !== sha)) { tick(-n); throw new Error('incomplet') } return blob
  } catch (e) { err = e }
  throw err
}
let going: Promise<boolean> | null = null
/** Télécharge ce qui manque, puis démarre la voix. */
export function install(l: Lang): Promise<boolean> {
  if (going) return going
  going = (async () => {
    try {
      const c = await caches.open(CACHE); const total = voiceSize(l); let got = 0; put({ on: 'down', got: 0, total, lang: l }); let last = 0
      for (const [f, size, sha] of M[l].files) { if (await c.match(key(l) + f)) { got += size; put({ got }); continue } const b = await grab(l, f, size, sha, (n) => { got += n; const now = performance.now(); if (now - last > 120) { last = now; put({ got }) } }); await c.put(key(l) + f, new Response(b)) }
      put({ got: total }); void navigator.storage?.persist?.().catch(() => false); return await boot(l)
    } catch { put({ on: 'fail' }); return false } finally { going = null }
  })(); return going
}
export async function removeVoice() { mark(0); w?.terminate(); w = null; wait.forEach((f) => f(null)); wait.clear(); await caches.delete(CACHE).catch(() => false); put({ on: 'off', got: 0, lang: null }) }
let w: Worker | null = null, n = 0, up: Promise<boolean> | null = null; const wait = new Map<number, (p: Pcm | null) => void>()
export type Pcm = { a: Float32Array; sr: number }
// Un vieux téléphone peut manquer de mémoire et relancer la page : après deux réveils inachevés, on n'insiste plus tout seul.
const FLAG = 'pom.voix', tries = () => { try { return Number(localStorage.getItem(FLAG)) || 0 } catch { return 0 } }, mark = (n: number) => { try { if (n) localStorage.setItem(FLAG, String(n)); else localStorage.removeItem(FLAG) } catch { /* rien */ } }
export function boot(l: Lang): Promise<boolean> {
  if (st.on === 'ready' && st.lang === l) return Promise.resolve(true); if (up && st.lang === l) return up
  w?.terminate(); wait.forEach((f) => f(null)); wait.clear(); put({ on: 'boot', lang: l }); mark(tries() + 1); w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
  up = new Promise<boolean>((ok) => {
    w!.onmessage = ({ data: m }) => { if (m.k === 'ready') { mark(0); put({ on: 'ready' }); nap(); ok(true) } else if (m.k === 'fail') { mark(0); put({ on: 'fail' }); ok(false) } else { const f = wait.get(m.id); wait.delete(m.id); if (m.speed) put({ speed: m.speed }); f?.(m.k === 'pcm' ? { a: m.a, sr: m.sr } : null); nap() } }
    w!.onerror = () => { put({ on: 'fail' }); ok(false) }; w!.postMessage({ k: 'load', cache: CACHE, key: key(l), base: local(l), voice: M[l].voice })
  }); void up.then(() => { up = null }); return up
}
/** Rien à dire depuis deux minutes : la voix se rendort et rend sa mémoire. */
let zz = 0; const nap = () => { clearTimeout(zz); zz = window.setTimeout(() => { if (wait.size || st.on !== 'ready') return; w?.terminate(); w = null; put({ on: 'asleep' }) }, 120000) }
/** Au démarrage : on regarde seulement si la voix est là. Elle se réveille quand on en a besoin. */
export async function wake(l: Lang) { if (w && st.lang !== l) { w.terminate(); w = null } if (await installed(l)) put({ on: tries() >= 2 ? 'fail' : 'asleep', lang: l }); else if (st.lang !== l) put({ on: 'off', lang: null }) }
export const warm = (l: Lang) => { if (st.on === 'asleep' && st.lang === l) void boot(l) }
export const usable = (l: Lang) => st.lang === l && (st.on === 'ready' || st.on === 'boot' || st.on === 'asleep')
export const speak = (text: string, seed = 1) => new Promise<Pcm | null>((ok) => { if (st.on === 'asleep' && st.lang) void boot(st.lang); if (!w || (st.on !== 'ready' && st.on !== 'boot')) { ok(null); return } const id = ++n; wait.set(id, ok); w.postMessage({ k: 'say', id, text, seed }) })
export const hush = () => { w?.postMessage({ k: 'drop' }) }
