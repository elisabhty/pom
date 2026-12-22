// Écrit une écoute sur le téléphone, à partir de la banque de phrases et des mots de la personne.
import type { Bank, Feel, Lang, Lever, Mood, Obst, Script, Sign, Theme } from './types.ts'
import { LEVERS, MOODS, OBSTS, SIGNS, THEMES, FEELS } from './types.ts'
import { fr } from './fr.ts'
import { en } from './en.ts'
import { alone, at, cap, clean, flip, sentence } from './words.ts'
export const BANK: Record<Lang, Bank> = { fr, en }
/** pom : la voix de Pom ; in, out : respiration ; note : un papier écrit par la personne ; you : son vœu */
export type Line = { text: string; id: string | null; kind: 'pom' | 'in' | 'out' | 'note' | 'you'; pause: number; name?: boolean }
export type Ctx = {
  lang: Lang; name: string; mood: Mood; lever: Lever; date: Date; seed: number; theme: Theme; feel: Feel | null; wish: string; obst: Obst | null; obstText?: string
  place?: string; who?: string; detail?: string; proofs: { text: string; ago: number; wd: number }[]; count: number
  step: { text: string; own?: boolean } | null; sign: { key?: Sign; text?: string } | null; season?: boolean; back?: boolean; said: Record<string, number>; voice?: boolean; own?: boolean
}
/** Identifiant d'une phrase : le nom de son enregistrement. */
export function sid(s: string) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36) }
export const rand = (seed: number) => { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const RX = /^((?:[?!]\w+\s+)*)(<in>|<out>|note:)?(.*?)(?:\s+\/(\d+(?:\.\d+)?))?$/su
export function parse(s: string) { const m = s.match(RX)!; const c = m[1].trim(); return { cond: c ? c.split(/\s+/) : [], kind: (m[2] === '<in>' ? 'in' : m[2] === '<out>' ? 'out' : m[2] ? 'note' : 'pom') as Line['kind'], text: m[3], pause: m[4] ? Number(m[4]) : 1.05 } }
const POOL = /^<(scene|habit|obst|answer|feel|step|t|ab|day|wish)>$/
const pdays = (b: Bank) => [b.pday.d0, b.pday.d1, b.pday.d2, ...b.wd.map((w) => cap(b.pday.wd.replace('<wd>', w))), b.pday.few, b.pday.weeks]
/** Toutes les phrases fixes, avec chaque version des mots en liste finie : ce sont elles qu'on enregistre une fois pour toutes. */
export function statics(l: Lang): { id: string; text: string }[] {
  const b = BANK[l]; const out = new Map<string, string>(); const add = (t: string) => out.set(sid(t), t)
  const take = (s: string) => { const { text } = parse(s); if (!text || text.includes('{') || POOL.test(text)) return; if (text.includes('<wd>')) b.wd.forEach((w) => add(text.replace('<wd>', w))); else if (text.includes('<pday>')) pdays(b).forEach((w) => add(text.replace('<pday>', w))); else if (text.includes('<count>')) b.count.forEach(([, w]) => add(text.replace('<count>', w))); else add(text) }
  const scr = (x: Script[]) => x.forEach((s) => s.lines.forEach(take))
  MOODS.forEach((m) => b.arrive[m].flat().forEach(take)); b.breathe.flat().forEach(take); Object.values(b.fresh).forEach(take); LEVERS.forEach((v) => scr(b.levers[v]))
  THEMES.forEach((t) => { b.scene[t].forEach(take); b.habit[t].forEach(take); b.wishes[t].forEach(take); b.steps[t].flat().forEach((s) => add(b.step.replace('<step>', s))) })
  FEELS.forEach((f) => take(b.feel[f])); OBSTS.forEach((o) => { take(b.obst[o].name); take(b.obst[o].answer); take(b.obst[o].day) }); take(b.obstAny.answer); take(b.obstAny.day)
  b.wishIntro.forEach(take); take(b.wishAloud); SIGNS.forEach((s) => add(b.sign.replace('<sign>', b.signs[s]))); b.link.forEach(take); b.close.forEach(take); b.first.forEach(take)
  const n = b.night; n.intro.forEach(take); n.wind.flat().forEach(take); take(n.none); n.eps.forEach((e) => { [e.recap, ...(e.a ?? []), ...(e.b ?? []), ...e.lines, ...(e.after ?? []), ...Object.values(e.t ?? {})].forEach((x) => x && take(x)) }); scr(n.free)
  take(b.doubt.open); Object.values(b.doubt.say).forEach(take); b.doubt.breathe.forEach(take)
  return [...out].map(([id, text]) => ({ id, text }))
}
const isStep = (c: Ctx) => !!c.step
class Writer {
  R: () => number; b: Bank; out: Line[] = []; used: string[] = []; slots: Record<string, string>; c: Ctx; t: Theme; ab: string[]; tl?: Record<Theme, string>
  constructor(c: Ctx, t: Theme = c.theme, ab: string[] = [], tl?: Record<Theme, string>) {
    this.c = c; this.t = t; this.ab = ab; this.tl = tl; this.R = rand(c.seed); this.b = BANK[c.lang]; const who = c.who && !alone(c.who) ? flip(clean(c.who), c.lang) : ''; const p = c.proofs
    this.slots = { place: c.place ? at(c.place, c.lang) : '', who, Who: cap(who), detail: c.detail ? flip(clean(c.detail), c.lang) : '', proof: p[0] ? sentence(p[0].text) : '', proof2: p[1] ? sentence(p[1].text) : '', wish: sentence(c.wish), obst: c.obst || c.obstText ? '1' : '', count: b0(this.b, c.count), step: c.step ? clean(c.step.text) : '', season: c.season ? '1' : '' }
  }
  /** La moins entendue d'abord ; à égalité, au hasard du jour. */
  fresh<T>(list: T[], key: (x: T) => string): T { const s = this.c.said; return list.map((x) => ({ x, k: s[key(x)] ?? -1, r: this.R() })).sort((a, z) => a.k - z.k || a.r - z.r)[0].x }
  say(text: string, kind: Line['kind'] = 'pom', pause = 1.05) { const live = /\{|\}/.test(text) || kind === 'note' || kind === 'you'; this.out.push({ text, id: live ? null : sid(text), kind, pause }) }
  has(k: string) { return !!this.slots[k] }
  line(raw: string) {
    const { cond, kind, text, pause } = parse(raw); if (cond.some((x) => (x[0] === '?') !== this.has(x.slice(1)))) return; const c = this.c, b = this.b
    const pool = text.match(POOL)?.[1]
    if (pool) {
      if (pool === 'scene' || pool === 'habit') { const x = this.fresh(b[pool][this.t], sid); this.used.push(sid(x)); this.say(x) }
      else if (pool === 'obst') { if (c.obstText) this.out.push({ text: sentence(flip(c.obstText, c.lang)), id: null, kind: 'pom', pause: 1.4 }); else if (c.obst) this.say(b.obst[c.obst].name, 'pom', 1.4) }
      else if (pool === 'answer') this.say(c.obst ? b.obst[c.obst].answer : b.obstAny.answer, 'pom', 1.5)
      else if (pool === 'day') this.say(c.obst ? b.obst[c.obst].day : b.obstAny.day, 'pom', 1.3)
      else if (pool === 'feel') { if (c.feel) this.say(b.feel[c.feel], 'pom', 1.6) }
      else if (pool === 'step') this.step()
      else if (pool === 'wish') this.wish(false)
      else if (pool === 't') { if (this.tl) this.line(this.tl[this.t]) }
      else if (pool === 'ab') this.ab.forEach((x) => this.line(x))
      return
    }
    if (kind === 'note') { const k = text.includes('proof2') ? 'proof2' : 'proof'; if (this.has(k)) this.out.push({ text: this.slots[k], id: null, kind: 'note', pause }); else this.out.push({ text: b.night.none, id: sid(b.night.none), kind: 'note', pause }); return }
    if (text.includes('{')) { this.out.push({ text: text.replace(/\{(\w+)\}/g, (_, k) => this.slots[k] ?? ''), id: null, kind, pause }); return }
    const w = b.wd[c.date.getDay()]; const p = c.proofs[0]
    const x = text.replace('<wd>', w).replace('<count>', this.slots.count).replace('<pday>', p ? pday(b, p.ago, p.wd) : '')
    this.out.push({ text: x, id: sid(x), kind, pause })
  }
  lines(a: string[]) { a.forEach((x) => this.line(x)) }
  name(pause = 0.7) { const n = clean(this.c.name); if (n) this.out.push({ text: n + '.', id: nameId(n), kind: 'pom', pause, name: true }) }
  step() { const s = this.c.step; if (!s) return; if (s.own) this.out.push({ text: this.b.stepOwn.replace('{step}', clean(s.text)), id: null, kind: 'pom', pause: 1.7 }); else this.say(this.b.step.replace('<step>', s.text), 'pom', 1.7) }
  /** Le vœu : avec sa propre voix si elle l'a enregistrée, sinon lu, sinon à dire tout haut. */
  wish(intro = true) { const w = this.slots.wish; if (!w) return; const c = this.c; const fixed = this.b.wishes[c.theme].includes(w) || THEMES.some((t) => this.b.wishes[t].includes(w)); if (intro) { if (c.own || c.voice || fixed) this.line(this.fresh(this.b.wishIntro, sid)); else this.line(this.b.wishAloud) } this.out.push({ text: w, id: fixed ? sid(w) : null, kind: 'you', pause: 2.2 }) }
}
const b0 = (b: Bank, n: number) => b.count.find(([k]) => n > k)?.[1] ?? ''
export const pday = (b: Bank, ago: number, wd: number) => (ago <= 0 ? b.pday.d0 : ago === 1 ? b.pday.d1 : ago === 2 ? b.pday.d2 : ago < 7 ? cap(b.pday.wd.replace('<wd>', b.wd[wd])) : ago < 21 ? b.pday.few : b.pday.weeks)
/** Les prénoms courants sont enregistrés : Pom peut appeler la personne dès la première minute. */
export const nameKey = (n: string) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '')
export const nameId = (n: string) => 'n-' + nameKey(n)
export type Piece = { lines: Line[]; script: string; used: string[] }
/** L'écoute du matin. */
export function minute(c: Ctx): Piece {
  const w = new Writer(c); const b = w.b; const d = c.date; w.name()
  const f = c.back ? b.fresh.back : d.getMonth() === 0 && d.getDate() <= 3 ? b.fresh.jan : d.getDate() === 1 ? b.fresh.first : d.getMonth() === 11 && d.getDate() >= 20 && d.getDate() % 3 === 1 ? b.fresh.dec : d.getDay() === 1 ? b.fresh.mon : null
  if (f) w.line(f)
  const a = w.fresh(b.arrive[c.mood], (x) => sid(parse(x[0]).text)); w.lines(a); w.used.push(sid(parse(a[0]).text))
  if (c.lever !== 'body') { const r = w.fresh(b.breathe, (x) => sid(x[0])); w.lines(r); w.used.push(sid(r[0])) }
  const ok = b.levers[c.lever].filter((s) => (s.need ?? []).every((k) => w.has(k)) && (!s.lines.includes('<step>') || isStep(c)) && (s.id !== 'l4' || c.season)); const s = c.season && c.lever === 'letter' ? b.levers.letter.find((x) => x.id === 'l4')! : w.fresh(ok, (x) => x.id); w.lines(s.lines); w.used.push(s.id)
  w.wish(); plan(w, s.lines.includes('<step>')); const z = w.fresh(b.close, sid); w.line(z); w.used.push(sid(z)); return { lines: w.out, script: s.id, used: w.used }
}
function plan(w: Writer, told: boolean) { const { sign, step } = w.c, b = w.b; if (sign) { if (sign.key) w.line(b.sign.replace('<sign>', b.signs[sign.key])); else if (sign.text) w.out.push({ text: b.sign.replace('<sign>', clean(sign.text)), id: null, kind: 'pom', pause: 1 }); if (step) w.line(b.link[told ? 1 : 0]) } if (step && !told) w.step() }
/** La toute première écoute : courte, et déjà à elle. */
export function first(c: Ctx): Piece { const w = new Writer(c); w.name(); w.lines(w.b.first.flatMap((x) => (x === '<wish>' ? [] : [x])).slice(0, 6)); w.wish(); w.lines(w.b.first.slice(7)); return { lines: w.out, script: 'first', used: w.used } }
/** L'épisode du soir. « prev » : le choix fait à la fin de l'épisode d'avant. */
export function episode(c: Ctx, n: number, prev: 0 | 1): Piece & { title: string; obj: string; choice?: [string, string] } {
  const b = BANK[c.lang]; const e = b.night.eps[n]; const w = new Writer(c, c.theme, e ? ((prev ? e.b : e.a) ?? []) : [], e?.t); const i = w.fresh(b.night.intro, sid); w.line(i); w.used.push(sid(i))
  if (e) { if (e.recap) w.line(e.recap); w.lines(e.lines); return { lines: w.out, script: 's' + n, used: w.used, title: e.title, obj: e.obj, choice: e.choice } }
  const s = w.fresh(b.night.free, (x) => x.id); w.lines(s.lines); w.used.push(s.id); return { lines: w.out, script: s.id, used: w.used, title: '', obj: ['box', 'bench', 'stools', 'gate', 'letter'][Number(s.id[1]) - 1] }
}
/** Après le choix : une phrase, puis on glisse vers le sommeil. */
export function windDown(c: Ctx, n: number, choice: 0 | 1 | null): Line[] { const w = new Writer(c); const e = w.b.night.eps[n]; if (choice != null && e?.after) w.line(e.after[choice]); w.lines(w.b.night.wind[Math.floor(w.R() * w.b.night.wind.length)]); return w.out }
export function facts(c: Ctx, list: string[]): Line[] { return list.map((t) => ({ text: sentence(t), id: null, kind: 'note' as const, pause: 1.4 })) }
export const fixed = (text: string, pause = 1.05, kind: Line['kind'] = 'pom'): Line => ({ text, id: sid(text), kind, pause })
export const breathing = (l: Lang): Line[] => BANK[l].doubt.breathe.map((x) => { const p = parse(x); return { text: p.text, id: sid(p.text), kind: p.kind, pause: p.pause } })
export const readTime = (t: string) => 1.1 + t.length * 0.058
