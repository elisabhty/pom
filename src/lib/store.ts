import { useSyncExternalStore } from 'react'
import type { Bias, Day, Fear, Proof, State, Wish } from '../brain/types'
import type { Feel, Lang, Theme } from '../story/types'
import { mainWish as main, puff, TIERS } from '../brain/brain'
import { addDays, dayKey, streakOf } from './growth.js'
import { hour, now, stamp } from './clock'
import type { Topic } from '../story/topics'
export type { Bias, Day, Fear, Proof, State, Wish }
const KEY = 'pom.v2'
const guess = (): Lang => ((typeof navigator !== 'undefined' ? navigator.language : 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en')
export const initial = (): State => ({
  v: 2, onboarded: false, lang: guess(), name: '', obst: null, wishes: [], main: null, days: {}, proofs: [], fears: [], said: {}, season: { n: 0, picks: [] }, call: null, asked: [], off: [], puffs: 0,
  remind: { on: false, h: 8, m: 0 }, sound: true, haptics: true, music: true, captions: true, plus: false,
})
/** L'ancienne version de Pom : on garde les vœux, le journal et les réglages. */
function migrate(o: Record<string, unknown>): Partial<State> {
  type W = { id: string; text: string; theme: Theme; created: string; days: string[]; arrived?: string; note?: string; voice?: number }; type E = { id: string; day: string; at: number; text: string; kind: 'sign' | 'step' | 'arrived' }
  const feel = (o.feel as Feel[] | undefined)?.[0]; const ws = ((o.wishes as W[]) ?? []).map((w) => ({ ...w, feel })); const ps = ((o.entries as E[]) ?? []).map((e) => ({ id: e.id, day: e.day, at: e.at, text: e.text, kind: e.kind === 'sign' ? 'note' : e.kind }) as Proof)
  return { onboarded: !!o.onboarded, lang: (o.lang as Lang) ?? guess(), name: (o.name as string) ?? '', wishes: ws, main: (o.main as string) ?? null, proofs: ps, remind: (o.remind as State['remind']) ?? { on: false, h: 8, m: 0 }, sound: o.sound !== false, haptics: o.haptics !== false, music: o.music !== false, captions: o.captions !== false, plus: !!o.plus }
}
let s: State = initial()
try { const raw = localStorage.getItem(KEY); if (raw) s = { ...s, ...JSON.parse(raw) }; else { const old = localStorage.getItem('pom.v1'); if (old) s = { ...s, ...migrate(JSON.parse(old)) } } } catch { /* stockage indisponible : on reste en mémoire */ }
const subs = new Set<() => void>(); const after = new Set<(s: State) => void>()
export const get = () => s
export const onChange = (f: (s: State) => void) => { after.add(f); return () => { after.delete(f) } }
export function set(p: Partial<State> | ((s: State) => Partial<State>)) {
  s = { ...s, ...(typeof p === 'function' ? p(s) : p) }
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* idem */ }
  subs.forEach((f) => f()); after.forEach((f) => f(s))
}
export const wipe = () => { try { localStorage.removeItem(KEY); localStorage.removeItem('pom.v1') } catch { /* rien */ } const l = s.lang; s = { ...initial(), lang: l }; subs.forEach((f) => f()); after.forEach((f) => f(s)) }
export const useStore = <T,>(sel: (s: State) => T): T => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => sel(s), () => sel(s))
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
/** Une journée va de 4 h à 4 h : un épisode écouté à minuit et demi compte pour la soirée. Décalée d'autant pour qui commence sa journée plus tard. */
export const today = () => dayKey(new Date(now().getTime() - (4 + (s.shift ?? 0)) * 36e5))
/** L'heure de sa journée à elle : 7 h au réveil, même quand le réveil sonne à 18 h. */
export const myHour = () => (hour() - (s.shift ?? 0) + 24) % 24
const EMPTY: Day = {}
export const dayOf = (st: State, k = today()): Day => st.days[k] ?? EMPTY
export const patchDay = (p: Partial<Day>, k = today()) => set((x) => ({ days: { ...x.days, [k]: { ...(x.days[k] ?? {}), ...p } } }))
export const mainWish = main
export const on = (st: State, b: Bias) => !st.off.includes(b)
export const FREE_WISHES = 1, FREE_EPISODES = 2
export const canPlant = (st: State) => st.plus || st.wishes.filter((w) => !w.arrived).length < FREE_WISHES
export const streak = (st: State) => streakOf(Object.keys(st.days).filter((d) => st.days[d].blown || st.days[d].done || st.days[d].night || st.days[d].eve), today())
/** Le vœu du moment prend un jour de plus. */
export function water() { const w = main(s), d = today(); if (w && !w.days.includes(d)) set({ wishes: s.wishes.map((x) => (x.id === w.id ? { ...x, days: [...x.days, d] } : x)) }) }
export function plant(text: string, theme: Theme, topic?: Topic | null): Wish { const w: Wish = { id: uid(), text: text.trim(), theme, created: today(), days: [today()], ...(topic !== undefined ? { topic } : {}) }; set({ wishes: [w, ...s.wishes], main: w.id }); return w }
export const patchWish = (id: string, p: Partial<Wish>) => set({ wishes: s.wishes.map((w) => (w.id === id ? { ...w, ...p } : w)) })
/** Une preuve de plus : une graine s'allume dans le ciel. */
export function prove(text: string, kind: Proof['kind'], hard?: boolean): Proof { const p: Proof = { id: uid(), day: today(), at: stamp(), text: text.trim(), kind, wish: main(s)?.id, ...(hard ? { hard } : {}) }; set({ proofs: [p, ...s.proofs] }); return p }
export const dropProof = (id: string) => { const all = s.proofs; set({ proofs: all.filter((p) => p.id !== id) }); return () => set({ proofs: all }) }
export const fullPuff = (st: State) => { const p = puff(st); return p.filled >= p.size }
export const blowPuff = () => set({ puffs: s.puffs + 1 })
export { TIERS }
export const hear = (ids: string[]) => { const d = Math.floor(stamp() / 864e5); const said = { ...s.said }; for (const k of Object.keys(said)) if (d - said[k] > 60) delete said[k]; ids.forEach((i) => { said[i] = d }); set({ said }) }
export const ago = (day: string, t = today()) => { const f = (k: string) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5 }; return f(t) - f(day) }
export const lastDays = (n: number) => { const t = today(); return Array.from({ length: n }, (_, i) => addDays(t, i - n + 1)) }
