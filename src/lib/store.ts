import { useSyncExternalStore } from 'react'
import type { Feel, Lang, Theme } from '../data/content'
import { addDays, dayKey, streakOf } from './growth.js'

export type StepId = 'listen' | 'breathe' | 'step'
export type Wish = { id: string; text: string; theme: Theme; created: string; days: string[]; arrived?: string; note?: string; voice?: number }
export type Entry = { id: string; day: string; at: number; text: string; mood?: number; prompt?: string; kind: 'sign' | 'step' | 'arrived' }
export type Story = { id: string; at: number; wish: string; theme: Theme; lines: string[]; audio?: string; marks?: number[]; dur?: number }
export type State = {
  v: 1; onboarded: boolean; lang: Lang; name: string; themes: Theme[]; feel: Feel[]; wishes: Wish[]; main: string | null
  done: Record<string, StepId[]>; extra: Record<string, number>; entries: Entry[]; heard: Record<string, number>; stories: Story[]
  remind: { on: boolean; h: number; m: number }; sound: boolean; haptics: boolean; music: boolean; captions: boolean; plus: boolean
}
const KEY = 'pom.v1'
const guess = (): Lang => ((typeof navigator !== 'undefined' ? navigator.language : 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en')
export const initial = (): State => ({
  v: 1, onboarded: false, lang: guess(), name: '', themes: [], feel: [], wishes: [], main: null, done: {}, extra: {}, entries: [], heard: {}, stories: [],
  remind: { on: false, h: 8, m: 0 }, sound: true, haptics: true, music: true, captions: true, plus: false,
})
let s: State = initial()
try { const raw = localStorage.getItem(KEY); if (raw) s = { ...s, ...JSON.parse(raw) } } catch { /* stockage indisponible : on reste en mémoire */ }
const subs = new Set<() => void>(); const after = new Set<(s: State) => void>()
export const get = () => s
export const onChange = (f: (s: State) => void) => { after.add(f); return () => after.delete(f) }
export function set(p: Partial<State> | ((s: State) => Partial<State>)) {
  s = { ...s, ...(typeof p === 'function' ? p(s) : p) }
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* idem */ }
  subs.forEach((f) => f()); after.forEach((f) => f(s))
}
export const useStore = <T,>(sel: (s: State) => T): T => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => sel(s), () => sel(s))
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

const NONE: StepId[] = []
export const doneOn = (st: State, day = dayKey()) => st.done[day] ?? NONE
export const mainWish = (st: State) => st.wishes.find((w) => w.id === st.main && !w.arrived) ?? st.wishes.find((w) => !w.arrived) ?? null
export const streak = (st: State) => streakOf(Object.keys(st.done).filter((d) => st.done[d].length), dayKey())
export const FREE_WISHES = 1
export const canPlant = (st: State) => st.plus || st.wishes.filter((w) => !w.arrived).length < FREE_WISHES

/** Un geste du rituel est fait : le jour compte, et le vœu du moment pousse. Renvoie true si c'est nouveau. */
export function complete(step: StepId): boolean {
  const day = dayKey(); const cur = doneOn(s, day); if (cur.includes(step)) return false
  const w = mainWish(s)
  set({
    done: { ...s.done, [day]: [...cur, step] },
    wishes: s.wishes.map((x) => (x.id === w?.id && !x.days.includes(day) ? { ...x, days: [...x.days, day] } : x)),
  })
  return true
}
export function plant(text: string, theme: Theme): Wish {
  const w: Wish = { id: uid(), text: text.trim(), theme, created: dayKey(), days: [dayKey()] }
  set({ wishes: [w, ...s.wishes], main: w.id }); return w
}
export const patchWish = (id: string, p: Partial<Wish>) => set({ wishes: s.wishes.map((w) => (w.id === id ? { ...w, ...p } : w)) })
export const addEntry = (e: Omit<Entry, 'id' | 'day' | 'at'>) => { const x: Entry = { ...e, id: uid(), day: dayKey(), at: Date.now() }; set({ entries: [x, ...s.entries] }); return x }
export const lastDays = (n: number) => { const t = dayKey(); return Array.from({ length: n }, (_, i) => addDays(t, i - n + 1)) }
