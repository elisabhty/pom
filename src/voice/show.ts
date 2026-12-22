// Joue une écoute, ligne par ligne : la voix enregistrée, la voix du téléphone pour ses mots à elle, sa propre voix, et les silences.
// Le silence de chaque phrase est dans le son lui-même : c'est le lecteur qui fait avancer, même téléphone verrouillé.
import type { Lang } from '../story/types'
import type { Line } from '../story/compose'
import { readTime } from '../story/compose'
import { decode, master, quiet, wordTimes, type Clip } from './master'
import { speak, usable } from './voice'
import { loadVoice } from '../lib/db'
import { awake } from '../lib/native'
import { session } from '../lib/session'
import { get } from '../lib/store'
const base = import.meta.env.BASE_URL
const man: Partial<Record<Lang, Promise<Record<string, number>>>> = {}
export const manifest = (l: Lang) => (man[l] ??= fetch(`${base}audio/v/${l}.json`).then((r) => (r.ok ? (r.json() as Promise<Record<string, number>>) : {})).catch(() => ({})) as Promise<Record<string, number>>)
// Deux lecteurs pour toute l'appli : l'iPhone n'autorise le son que sur un lecteur déjà lancé par un toucher.
let V: HTMLAudioElement | null = null, A: HTMLAudioElement | null = null; const SILENT = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA=='
const els = () => { V ??= new Audio(); if (!A) { A = new Audio(); A.loop = true } return { v: V, a: A } }
export function unlock() { const { v, a } = els(); session('playback'); for (const x of [v, a]) if (!x.src) { x.src = SILENT; void x.play().catch(() => {}) } }
export type Amb = 'nuit' | 'mer' | 'pluie' | 'foret' | 'ville' | 'feu' | null
export function ambience(k: Amb | 'off') { const { a } = els(); if (k === 'off') { a.pause(); return } const u = `${base}audio/${k ? 'amb-' + k : 'ambiance'}.mp3`; if (a.getAttribute('src') !== u) { a.src = u; a.loop = true } void a.play().catch(() => {}) }
export type Opts = { lang: Lang; own?: string | null; call?: string[]; amb?: Amb; music?: boolean; seed?: number; title?: string; slow?: number }
const DEV = import.meta.env.DEV ? (window as unknown as { __show?: unknown; __log?: unknown[] }) : null
export class Show {
  i = -1; t = 0; state: 'play' | 'pause' | 'wait' | 'end' = 'pause'; clip: Clip | null = null; words: number[] = []; gap = false; lines: Line[]; o: Opts
  private c = new Map<number, Promise<Clip | null>>(); private urls: string[] = []; private tm = 0; private run = 0; private est: number[]; private subs = new Set<() => void>(); private rev = 0; private dead = false
  /** Horloge de secours, quand le navigateur refuse de lire le son. */
  private soft = 0
  constructor(lines: Line[], o: Opts) { this.lines = lines; this.o = o; this.est = lines.map((l) => (l.id ? readTime(l.text) * 1.1 : readTime(l.text)) + this.rest(l)); if (DEV) DEV.__show = this; void manifest(o.lang).then((m) => lines.forEach((l, k) => { if (l.id && m[l.id]) this.est[k] = m[l.id] + this.rest(l) })) }
  sub = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f) } }
  snap = () => this.rev
  private hit() { this.rev++; this.subs.forEach((f) => f()) }
  /** Les silences suivent le rythme choisi ; une respiration n'est jamais pressée. */
  private rest = (l: Line) => { const p = get().pace, k = p === 'lent' ? 1.5 : p === 'vif' ? 0.6 : 1; return l.pause * (this.o.slow ?? 1) * (l.kind === 'in' || l.kind === 'out' ? Math.max(1, k) : k) }
  /** Prépare tout de suite ce qui peut l'être : les enregistrements d'un coup, les phrases à fabriquer dans l'ordre. */
  prepare() { this.lines.forEach((_, k) => void this.get(k)) }
  private get(k: number): Promise<Clip | null> {
    let p = this.c.get(k); if (p) return p; const l = this.lines[k], tail = this.rest(l)
    p = (async () => { try {
      if (this.o.call) { const b = await loadVoice(this.o.call[k]); return b ? await this.keep(master(await decode(await b.arrayBuffer()), { phone: k === 0, wet: 0.2, tail })) : null }
      if (l.kind === 'you' && this.o.own) { const b = await loadVoice(this.o.own); if (b) return await this.keep(master(await decode(await b.arrayBuffer()), { wet: 0.2, tail })) }
      if (l.id) { const m = await manifest(this.o.lang); if (m[l.id]) { const r = await fetch(`${base}audio/v/${this.o.lang}/${l.id}.mp3`); if (r.ok) return await this.keep(master(await decode(await r.arrayBuffer()), { tail })) } if (l.name && !usable(this.o.lang)) return null }
      if (!usable(this.o.lang)) return null; const r = await speak(l.text, this.o.seed ?? 1); return r ? await this.keep(master(r.a, { tail })) : null
    } catch { return null } })(); this.c.set(k, p); return p
  }
  private async keep(p: Clip | Promise<Clip>) { const c = await p; if (this.dead) URL.revokeObjectURL(c.url); else this.urls.push(c.url); return c }
  play() { if (this.state === 'play' || this.state === 'end' || this.dead) return; unlock(); awake(true); if (this.o.music !== false) ambience(this.o.amb ?? null); if (this.i < 0) { this.state = 'wait'; void this.go(0); return } if (!this.clip) { this.state = 'wait'; this.hit(); return } this.start(); this.hit() }
  pause() { if (this.state !== 'play' && this.state !== 'wait') return; this.state = 'pause'; this.halt(); els().a.pause(); awake(false); this.hit() }
  /** Aller droit à une ligne (« Aller à l'histoire »). */
  jump(k: number) { if (this.dead || this.state === 'end') return; if (this.state === 'pause') this.state = 'wait'; void this.go(k) }
  private halt() { clearTimeout(this.tm); els().v.pause() }
  private async go(k: number) {
    const run = ++this.run; this.halt(); if (k >= this.lines.length) { this.state = 'end'; this.i = this.lines.length; this.gap = false; awake(false); this.hit(); return }
    this.i = k; this.t = 0; this.gap = false; this.clip = null; this.words = []; if (this.state !== 'pause') this.state = 'wait'; this.hit(); if (k + 1 < this.lines.length) void this.get(k + 1); const l = this.lines[k]
    // une phrase qui tarde à être fabriquée ne bloque jamais l'écoute : au bout de quelques secondes, on la lit à l'écran
    let c = await Promise.race([this.get(k), new Promise<null>((ok) => setTimeout(() => ok(null), 14000))]); if (run !== this.run || this.dead) return
    if (!c) { if (l.name) { void this.go(k + 1); return } c = await this.keep(quiet(readTime(l.text) * (l.kind === 'you' ? 1.5 : 1), this.rest(l))); if (run !== this.run || this.dead) return }
    if (DEV) (DEV.__log ??= []).push({ i: k, at: performance.now(), url: c.url, dur: c.dur, text: l.text, kind: l.kind, id: l.id, pause: this.rest(l), mute: c.mute })
    const n = l.text.split(/\s+/).filter(Boolean).length; this.clip = c; this.words = c.mute ? Array.from({ length: n }, (_, q) => (q / n) * c!.dur * 0.8) : wordTimes(l.text, c); els().v.src = c.url; if ((this.state as string) === 'pause') { this.hit(); return } this.start(); this.hit()
  }
  private start() {
    const { v } = els(), run = this.run; this.state = 'play'; this.soft = 0; v.onended = () => { if (run === this.run && this.state === 'play') void this.go(this.i + 1) }
    void v.play().catch(() => { if (run === this.run && this.state === 'play') this.soft = performance.now() - this.t * 1000 })
    const f = () => { if (this.state !== 'play' || run !== this.run) return; const c = this.clip!; this.t = this.soft ? (performance.now() - this.soft) / 1000 : v.currentTime; this.gap = this.t >= c.dur; if ((this.soft && this.t >= c.all) || v.ended) { void this.go(this.i + 1); return } this.hit(); this.tm = window.setTimeout(f, 40) }; clearTimeout(this.tm); this.tm = window.setTimeout(f, 40)
  }
  get total() { return this.est.reduce((a, b) => a + b, 0) }
  get done() { return this.est.slice(0, Math.max(0, this.i)).reduce((a, b) => a + b, 0) + (this.state === 'end' ? 0 : Math.min(this.t, this.est[this.i] ?? 0)) }
  get progress() { return this.state === 'end' ? 1 : Math.min(1, this.done / this.total) }
  /** Où en est la respiration, de 0 (vide) à 1 (plein) : la phrase et son silence comptent ensemble. */
  get breath(): number | null { const l = this.lines[this.i]; if (!l || (l.kind !== 'in' && l.kind !== 'out')) return null; const k = Math.max(0, Math.min(1, this.clip ? this.t / this.clip.all : 0)), e = k * k * (3 - 2 * k); return l.kind === 'in' ? e : 1 - e }
  stop(music = true) { this.dead = true; this.run++; this.halt(); if (music) ambience('off'); awake(false); this.urls.forEach((u) => URL.revokeObjectURL(u)); this.subs.clear() }
}
