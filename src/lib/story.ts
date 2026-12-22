// Prépare ce que le conteur doit savoir : le vœu du moment, les preuves, le signe et le pas du jour.
import { get, dayOf, mainWish, today, ago, patchDay, on, type State } from './store'
import { now, stamp } from './clock'
import { bet, hash, pickLever, pickProofs, pickSign, pickStep } from '../brain/brain'
import type { Ctx, Line } from '../story/compose'
import { rand } from '../story/compose'
import type { Mood } from '../story/types'
import { usable } from '../voice/voice'
import { addDays } from './growth.js'
import { ambOf } from '../story/words'
import type { Amb } from '../voice/show'
const wdOf = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).getDay() }
export const voiced = (st: State) => usable(st.lang)
export function context(st: State = get(), extra: Partial<Ctx> = {}): Ctx {
  const t = today(), d = dayOf(st), w = mainWish(st); const pr = pickProofs(st, t).map((p) => ({ text: p.text, ago: ago(p.day), wd: wdOf(p.day) })); const past = Object.keys(st.days).filter((k) => k < t && (st.days[k].blown || st.days[k].night)).sort(); const last = past[past.length - 1]
  return { lang: st.lang, name: st.name, mood: d.mood ?? 'calm', lever: d.lever ?? 'future', date: now(), seed: hash(t + (d.lever ?? '')), theme: w?.theme ?? 'self', feel: w?.feel ?? null, wish: w?.text ?? '', obst: st.obst, obstText: st.obstText, place: w?.place, who: w?.who, detail: w?.detail, proofs: pr, count: st.proofs.length, step: d.step ? { text: d.step.text, own: d.step.own } : null, sign: d.sign ?? null, season: st.season.letter === t, back: !!last && ago(last) >= 4, said: st.said, voice: voiced(st), own: !!w?.voice, ...extra }
}
/** L'humeur est donnée : Pom choisit l'écoute, le signe et le pas. */
export function planDay(m: Mood) {
  const st = get(), t = today(), w = mainWish(st), th = w?.theme ?? 'self', d = dayOf(st); const b = bet(st.days, t, now().getHours()); const l = d.lever && d.mood === m ? { lever: d.lever, tried: !!d.tried } : pickLever(st, t, m)
  patchDay({ mood: m, at: stamp(), ...(on(st, 'bet') && !d.bet ? { bet: b.mood, betP: b.p } : {}), lever: l.lever, tried: l.tried, ...(on(st, 'sign') ? { sign: d.sign ?? pickSign(st, t) } : { sign: undefined }), ...(on(st, 'plan') ? { step: d.step ?? pickStep(st, t, m, th) } : { step: undefined }) }); return b
}
/** Le premier jour, sans humeur ni pari : juste un signe et un pas. */
export function firstPlan() { const st = get(), t = today(); patchDay({ blown: true, ...(on(st, 'sign') ? { sign: pickSign(st, t) } : {}), step: pickStep(st, t, 'calm', mainWish(st)?.theme ?? 'self') }) }
export const usedProofs = (st: State, lines: Line[]) => { const txt = new Set(lines.filter((l) => l.kind === 'note').map((l) => l.text.replace(/[.!?…]+$/, ''))); return st.proofs.filter((p) => txt.has(p.text.replace(/[.!?…]+$/, ''))).map((p) => 'pr-' + p.id) }
/** Le décor sonore : celui du lieu décrit, sinon la musique seule. */
export const ambFor = (st: State): Amb => { const w = mainWish(st); return ambOf(w?.detail, w?.place) }
/** Une ancienne preuve qui revient, un jour sur deux ou trois, jamais annoncée. */
export function surprise(st: State = get()) { const t = today(); if (!on(st, 'surprise') || st.days[t]?.back) return null; const R = rand(hash(t + 'surprise')); if (R() > 0.42) return null; const old = st.proofs.filter((p) => p.day <= addDays(t, -4) && p.kind !== 'start' && p.kind !== 'sign'); return old.length >= 2 ? old[Math.floor(R() * old.length)] : null }
/** Le futur : la même date, un an plus tard. */
export const inAYear = (k = today()) => { const [y, m, d] = k.split('-').map(Number); return `${y + 1}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` }
