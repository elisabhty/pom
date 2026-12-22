// Prépare ce que le conteur doit savoir : le vœu du moment, les preuves, le signe et le pas du jour.
import { get, dayOf, mainWish, today, ago, patchDay, on, myHour, type State } from './store'
import { now, stamp } from './clock'
import { bet, checking, encourage, hash, pickLever, pickProofs, pickSign, pickStep, topicFor } from '../brain/brain'
import type { Ctx, Line } from '../story/compose'
import { near, rand } from '../story/compose'
import { softOf } from '../story/topics'
import type { Mood } from '../story/types'
import { usable } from '../voice/voice'
import { addDays } from './growth.js'
import { ambOf } from '../story/words'
import type { Amb } from '../voice/show'
const wdOf = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).getDay() }
export const voiced = (st: State) => usable(st.lang)
export function context(st: State = get(), extra: Partial<Ctx> = {}): Ctx {
  const t = today(), d = dayOf(st), w = mainWish(st); const pr = pickProofs(st, t).map((p) => ({ text: p.text, ago: ago(p.day), wd: wdOf(p.day) })); const past = Object.keys(st.days).filter((k) => k < t && (st.days[k].blown || st.days[k].night)).sort(); const last = past[past.length - 1]; const topic = topicFor(w, st)
  return { topic, soft: softOf(topic), near: near(w?.text ?? '', st.lang, now()), early: myHour() >= 5 && myHour() < 21, lang: st.lang, name: st.name, mood: d.mood ?? 'calm', lever: d.lever ?? 'future', date: now(), seed: hash(t + (d.lever ?? '')), theme: w?.theme ?? 'self', feel: w?.feel ?? null, wish: w?.text ?? '', obst: st.obst, obstText: st.obstText, place: w?.place, who: w?.who, detail: w?.detail, proofs: pr, count: st.proofs.filter((p) => !p.hard).length, step: d.step ? { text: d.step.text, own: d.step.own } : null, sign: d.sign ?? null, season: st.season.letter === t, back: !!last && ago(last) >= 4, said: st.said, voice: voiced(st), own: !!w?.voice, ...extra }
}
/** Quel soir raconter ? La saison tourne autour d'une clé et d'une serrure : pour quelqu'un qui veut arrêter de vérifier, on passe tout de suite aux soirs sans fil. */
export const soirDe = (st: State, n = st.season.n) => (checking(mainWish(st)) ? n + 7 : n)
/** Pas de signe pour un vœu fragile, ni pour quelqu'un qui veut arrêter de vérifier. */
export const signOk = (st: State) => { const w = mainWish(st); return on(st, 'sign') && !softOf(topicFor(w, st)) && !checking(w) }
/** Le pari est un jeu : on ne joue pas avec un vœu fragile. */
export const joue = (st: State) => on(st, 'bet') && !softOf(topicFor(mainWish(st), st))
/** L'humeur est donnée (ou passée : null) : Pom choisit l'écoute, le pas et le clin d'œil. */
export function planDay(m: Mood | null) {
  const st = get(), t = today(), w = mainWish(st), th = w?.theme ?? 'self', d = dayOf(st), q = m ?? 'calm'; const b = bet(st.days, t, now().getHours()); const l = d.lever && d.mood === (m ?? undefined) ? { lever: d.lever, tried: !!d.tried } : pickLever(st, t, q)
  patchDay({ ...(m ? { mood: m, ...(joue(st) && m !== 'flat' && !d.bet ? { bet: b.mood, betP: b.p } : {}) } : {}), at: stamp(), lever: l.lever, tried: l.tried, sign: signOk(st) ? (d.sign ?? pickSign(st, t)) : undefined, step: on(st, 'plan') ? (d.step ?? pickStep(st, t, q, th, 0, topicFor(w, st))) : undefined }); return b
}
/** Le sujet a changé : le pas du jour suit, sauf si elle l'a écrit, choisi ou déjà fait. Un vœu fragile perd son clin d'œil. */
export function refaire(id: string) { const st = get(), t = today(), w = mainWish(st), d = dayOf(st); if (!w || w.id !== id || !d.step) return; patchDay({ ...(d.done || d.step.own || d.step.picked ? {} : { step: pickStep(st, t, d.mood ?? 'calm', w.theme, 0, topicFor(w, st)) }), ...(signOk(st) ? {} : { sign: undefined }) }) }
/** Le premier jour, sans humeur ni pari : juste un pas et un clin d'œil. */
export function firstPlan(blown = true) { const st = get(), t = today(), w = mainWish(st); patchDay({ ...(blown ? { blown } : {}), ...(signOk(st) ? { sign: pickSign(st, t) } : {}), ...(on(st, 'plan') ? { step: pickStep(st, t, 'calm', w?.theme ?? 'self', 0, topicFor(w, st)) } : {}) }) }
export const usedProofs = (st: State, lines: Line[]) => { const txt = new Set(lines.filter((l) => l.kind === 'note').map((l) => l.text.replace(/[.!?…]+$/, ''))); return st.proofs.filter((p) => txt.has(p.text.replace(/[.!?…]+$/, ''))).map((p) => 'pr-' + p.id) }
/** Le décor sonore : celui du lieu décrit, sinon la musique seule. */
export const ambFor = (st: State): Amb => { const w = mainWish(st); return ambOf(w?.detail, w?.place) }
/** Une ancienne preuve qui revient, un jour sur deux ou trois, jamais annoncée. */
export function surprise(st: State = get()) { const t = today(); if (!on(st, 'surprise') || st.days[t]?.back) return null; const R = rand(hash(t + 'surprise')); if (R() > 0.42) return null; const old = st.proofs.filter((p) => p.day <= addDays(t, -4) && p.kind !== 'start' && p.kind !== 'sign' && encourage(p, st.lang)); return old.length >= 2 ? old[Math.floor(R() * old.length)] : null }
/** Le futur : la même date, un an plus tard. */
export const inAYear = (k = today()) => { const [y, m, d] = k.split('-').map(Number); return `${y + 1}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` }
