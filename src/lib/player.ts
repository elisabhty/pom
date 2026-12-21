// Lecteur des moments : des voix enregistrées, un silence ou la voix de la personne au milieu, une musique dessous.
import data from '../data/moments.json'
import type { Lang, Theme } from '../data/content'
import { get } from './store'
import { readTime } from './story'
export type Line = { at: number; text: string; kind: 'pom' | 'you' }
type Seg = { src: string | null; at: number; dur: number; kind: 'voice' | 'own' | 'gap' }
type Rec = { dur: number; lines: [number, string][] }
const D = data as unknown as Record<Lang, Record<string, Rec>>
const base = import.meta.env.BASE_URL
const GAP = 1.4
export type Track = { segs: Seg[]; lines: Line[]; dur: number; own: { at: number; dur: number; has: boolean } | null; breath: [number, number][] }

export function momentTrack(lang: Lang, th: Theme, wish: string, own: { url: string; dur: number } | null): Track {
  const segs: Seg[] = []; const lines: Line[] = []; let t = 0; let o: Track['own'] = null
  const voice = (k: string) => { const r = D[lang][k]; segs.push({ src: `${base}audio/voice/${lang}-${k}.mp3`, at: t, dur: r.dur, kind: 'voice' }); r.lines.forEach(([a, x]) => lines.push({ at: t + a, text: x, kind: 'pom' })); t += r.dur }
  const gap = (d: number) => { segs.push({ src: null, at: t, dur: d, kind: 'gap' }); t += d }
  voice('intro'); gap(GAP); voice(th); gap(GAP)
  if (wish) { voice('turn'); gap(0.5); const d = own ? own.dur + 0.3 : Math.max(5, readTime(wish)); lines.push({ at: t, text: wish, kind: 'you' }); o = { at: t, dur: d, has: !!own }; segs.push({ src: own?.url ?? null, at: t, dur: d, kind: 'own' }); t += d; gap(GAP) }
  voice('outro'); gap(1.2)
  const i = D[lang].intro.lines.map(([a]) => a)
  return { segs, lines, dur: t, own: o, breath: [[i[1], i[2]], [i[2], i[3]], [i[3], i[4]], [i[4], i[5]]] }
}
export const momentDur = (lang: Lang, th: Theme) => D[lang].intro.dur + D[lang][th].dur + D[lang].outro.dur + D[lang].turn.dur + 6 + GAP * 3 + 1.7
export function storyTrack(lines: string[], audio?: string, marks?: number[], dur?: number): Track {
  if (audio && marks && dur) return { segs: [{ src: audio, at: 0, dur, kind: 'voice' }], lines: lines.map((x, i) => ({ at: marks[i] ?? 0, text: x, kind: 'pom' })), dur: dur + 1, own: null, breath: [] }
  let t = 1; const L = lines.map((x) => { const l: Line = { at: t, text: x, kind: 'pom' }; t += readTime(x); return l }); return { segs: [{ src: null, at: 0, dur: t + 1, kind: 'gap' }], lines: L, dur: t + 1, own: null, breath: [] }
}

export class Player {
  t = 0; playing = false; ended = false
  private v = new Audio(); private m = new Audio(`${base}audio/ambiance.mp3`); private seg = -1; private last = 0; private raf = 0
  constructor(public track: Track, private tick: (p: Player) => void) { this.m.loop = true; this.m.preload = 'auto'; this.v.preload = 'auto' }
  private find(t: number) { const s = this.track.segs; for (let i = s.length - 1; i >= 0; i--) if (t >= s[i].at - 0.001) return i; return 0 }
  private enter(i: number, off: number) {
    this.seg = i; const s = this.track.segs[i]; this.v.pause()
    if (s.src && off < s.dur - 0.05) { if (this.v.getAttribute('src') !== s.src) this.v.src = s.src; const go = () => { try { this.v.currentTime = Math.max(0, off) } catch { /* pas encore prêt */ } }; if (this.v.readyState >= 1) go(); else this.v.addEventListener('loadedmetadata', go, { once: true }); if (this.playing) void this.v.play().catch(() => {}) }
  }
  private loop = () => {
    if (!this.playing) return
    const now = performance.now(); const dt = Math.min(1.5, (now - this.last) / 1000); this.last = now; const s = this.track.segs[this.seg]
    // la voix sert d'horloge quand elle parle ; le temps qui passe sert d'horloge dans les silences
    if (s?.src && !this.v.ended && !this.v.paused && this.v.readyState >= 2 && !this.v.seeking) this.t = Math.max(s.at, Math.min(s.at + s.dur, s.at + this.v.currentTime)); else if (!s?.src || this.v.ended || this.v.error) this.t += dt
    if (this.t >= this.track.dur) { this.t = this.track.dur; this.playing = false; this.ended = true; this.v.pause(); this.tick(this); return }
    const i = this.find(this.t); if (i !== this.seg) this.enter(i, this.t - this.track.segs[i].at)
    this.tick(this); this.raf = window.setTimeout(this.loop, 66) // minuterie : continue quand l'écran est verrouillé
  }
  play() { if (this.playing) return; if (this.ended) { this.t = 0; this.ended = false; this.seg = -1 } this.playing = true; this.last = performance.now(); const i = this.find(this.t); this.enter(i, this.t - this.track.segs[i].at); if (get().music) void this.m.play().catch(() => {}); this.loop(); this.tick(this) }
  pause() { this.playing = false; clearTimeout(this.raf); this.v.pause(); this.m.pause(); this.tick(this) }
  seek(t: number) { this.t = Math.max(0, Math.min(this.track.dur - 0.2, t)); this.ended = false; const i = this.find(this.t); this.enter(i, this.t - this.track.segs[i].at); this.tick(this) }
  music(on: boolean) { if (on && this.playing) void this.m.play().catch(() => {}); else this.m.pause() }
  stop() { this.playing = false; clearTimeout(this.raf); this.v.pause(); this.m.pause(); this.v.removeAttribute('src'); this.m.removeAttribute('src') }
}
