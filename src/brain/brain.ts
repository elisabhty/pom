// Ce que Pom apprend, calculé sur le téléphone avec les journées de la personne. Fonctions pures, testées dans tests/brain.test.mjs
import type { Day, Fear, Proof, State, StepSel, SignSel, Wish } from './types.ts'
import type { Arme, Hear, Lang, Lever, Mood, Sign, Size, Theme } from '../story/types.ts'
import { HEARS, LEVERS, MOODS, SIGNS } from '../story/types.ts'
import { softOf, TOPIC_BY_THEME, topicOf, TOPICS, type Topic } from '../story/topics.ts'
import { BANK, rand } from '../story/compose.ts'
import { sombre } from '../story/words.ts'
import { addDays } from '../lib/growth.js'
export type Slot = 'morning' | 'day' | 'evening'
export const slotOf = (h: number): Slot => (h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 18 ? 'day' : 'evening')
const wdOf = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).getDay() }
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
const PRIOR: Record<Mood, number> = { flat: 1.2, tense: 1.5, calm: 1.5, lively: 0.9 }
type Obs = { m: Mood; f: string[] }
const feats = (k: string, h: number, prev?: Day) => [`j${wdOf(k)}`, `h${slotOf(h)}`, `v${prev?.mood ?? '-'}`, `p${prev?.done ? 1 : 0}`]
/** Le pari : l'humeur la plus probable, d'après le jour, l'heure, l'humeur d'hier et le pas d'hier (Bayes naïf lissé). */
export function bet(days: Record<string, Day>, today: string, hour: number): { mood: Mood; p: number; n: number } {
  const obs: Obs[] = Object.keys(days).filter((k) => k < today && days[k].mood).map((k) => ({ m: days[k].mood!, f: feats(k, new Date(days[k].at ?? 0).getHours(), days[addDays(k, -1)]) }))
  const f = feats(today, hour, days[addDays(today, -1)]); const s = MOODS.map((m) => { const own = obs.filter((o) => o.m === m); let v = Math.log(own.length + PRIOR[m]); f.forEach((x) => { v += 0.8 * Math.log((own.filter((o) => o.f.includes(x)).length + 0.9) / (own.length + 0.9 * 4)) }); return v })
  const mx = Math.max(...s), e = s.map((v) => Math.exp(v - mx)), t = e.reduce((a, b) => a + b, 0); const i = s.indexOf(mx); return { mood: MOODS[i], p: e[i] / t, n: obs.length }
}
export const betScore = (days: Record<string, Day>) => { const l = Object.keys(days).sort().filter((k) => days[k].bet && days[k].mood); const top = MOODS.map((m) => ({ m, c: l.filter((k) => days[k].mood === m).length })).sort((a, b) => b.c - a.c)[0]; return { n: l.length, hit: l.filter((k) => days[k].bet === days[k].mood).length, /** ce que donnerait la même réponse tous les jours */ base: top.c, baseM: top.m, last: l.slice(-10).map((k) => days[k].bet === days[k].mood) } }
/** Ce qu'une écoute a déclenché : le pas fait compte le plus, le signe vu un peu, l'écoute finie un peu. */
export const reward = (d: Day) => (d.done ? 0.7 : 0) + (d.seen?.length ? 0.2 : 0) + ((d.heard ?? 0) >= 0.8 ? 0.1 : 0)
export type Arm = { lever: Arme; n: number; done: number }
export const arms = (days: Record<string, Day>, today = '9999'): Arm[] => LEVERS.map((lever) => { const l = Object.keys(days).filter((k) => k < today && days[k].lever === lever && days[k].step).map((k) => days[k]); return { lever, n: l.length, done: l.filter((d) => d.done).length } })
const FIRST: Record<Mood, Arme[]> = { flat: ['body', 'rehearse', 'letter', 'proof', 'future', 'pebble'], tense: ['body', 'pebble', 'proof', 'letter', 'rehearse', 'future'], calm: ['future', 'proof', 'letter', 'pebble', 'rehearse', 'body'], lively: ['rehearse', 'pebble', 'future', 'proof', 'letter', 'body'] }
const beta = (a: number, b: number, R: () => number) => { const g = (k: number): number => { if (k < 1) return g(k + 1) * Math.pow(R() || 1e-9, 1 / k); const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x = 0, v = 0; do { x = Math.sqrt(-2 * Math.log(R() || 1e-9)) * Math.cos(6.283185307 * R()); v = 1 + c * x } while (v <= 0); v = v * v * v; const u = R(); if (Math.log(u || 1e-9) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v } }; const x = g(a), y = g(b); return x / (x + y) }
/** Quelle écoute aujourd'hui ? Pom essaie chaque sorte une fois, puis tire au sort en faveur de ce qui marche (échantillonnage de Thompson). */
export function pickLever(st: State, today: string, mood: Mood): { lever: Lever; tried: boolean } {
  // un vœu qui ne dépend pas que de la personne : on prend soin d'elle, on ne raconte pas la fin
  const soft = softOf(topicFor(mainWish(st), st)); if (soft) { const k = Object.keys(st.days).filter((x) => x < today && st.days[x].lever).length; const real = soft === 'wait' && !st.off.includes('proof') && st.proofs.some((p) => p.kind === 'note' && encourage(p, st.lang) && p.day < today); return { lever: (['care', 'body', real ? 'proof' : 'care'] as Lever[])[k % 3], tried: false } }
  if (st.season.letter === today) return { lever: 'letter', tried: false }
  const off = new Set<Lever>([...(st.off.includes('future') ? (['future', 'letter'] as Lever[]) : []), ...(st.off.includes('proof') ? (['proof'] as Lever[]) : [])]); const past = Object.keys(st.days).filter((k) => k < today && st.days[k].lever).sort(); const lasts = past.slice(-2).map((k) => st.days[k].lever)
  const ok = LEVERS.filter((l) => !off.has(l) && !(lasts.length === 2 && lasts[0] === l && lasts[1] === l)); const seen = new Set(past.map((k) => st.days[k].lever)); const fresh = FIRST[mood].filter((l) => ok.includes(l) && !seen.has(l)); if (fresh.length) return { lever: fresh[0], tried: true }
  const R = rand(hash(today + 'levier')); let best: Lever = ok[0], top = -1
  for (const l of ok) { let a = 1, b = 1; past.forEach((k, i) => { const d = st.days[k]; if (d.lever !== l) return; const w = (d.mood === mood ? 1 : 0.5) * Math.pow(0.985, past.length - i); const r = reward(d); a += w * r; b += w * (1 - r) }); const v = beta(a, b, R); if (v > top) { top = v; best = l } }
  return { lever: best, tried: false }
}
/** Taille du pas : elle grandit quand ça passe, elle rapetisse quand ça coince. */
export function sizeFor(days: Record<string, Day>, today: string, mood: Mood): Size {
  const l = Object.keys(days).filter((k) => k < today && days[k].step).sort().slice(-5).map((k) => days[k]); let s = l.length ? l[l.length - 1].step!.size : 0; const rate = l.length ? l.filter((d) => d.done).length / l.length : 0.5
  const last = l.slice(-2); if (last.length === 2 && last.every((d) => !d.done)) s = 0; else if (l.length >= 3 && rate >= 0.7 && last.every((d) => d.done)) s = Math.min(2, s + 1) as Size; if (mood === 'flat') s = 0; if (mood === 'tense') s = Math.min(1, s) as Size; if (mood === 'lively' && !(last.length === 2 && last.every((d) => !d.done))) s = Math.max(1, s) as Size; return s as Size
}
/** Le sujet du vœu : celui qu'elle a confirmé, sinon celui qu'on lit dans ses mots. */
export const topicFor = (w: Pick<Wish, 'text' | 'theme' | 'topic'> | null, st: Pick<State, 'lang' | 'obstText'>): Topic | null => (!w ? null : w.topic !== undefined ? w.topic : (topicOf(w.text, st.lang, st.obstText) ?? TOPIC_BY_THEME[w.theme]))
/** Un vœu où il s'agit d'arrêter de vérifier : ni signe à guetter, ni pas qui vérifie. */
export const checking = (w: Pick<Wish, 'text'> | null) => !!w && /(vérifi|\btocs?\b|\bcheck|\bocd\b)/i.test(w.text)
export const stepsOf = (l: Lang, theme: Theme, topic?: Topic | null) => (topic ? TOPICS[topic][l].steps : BANK[l].steps[theme])
/** Son propre pas reste d'un jour à l'autre. Celui qu'elle a choisi et pas encore fait aussi. */
export function keptStep(st: State, today: string): StepSel | null { const w = mainWish(st); const k = Object.keys(st.days).filter((x) => x < today && st.days[x].step).sort().at(-1); const d = k ? st.days[k] : null, s = d?.step; return s && (!s.wish || s.wish === w?.id) && (s.own || (s.picked && !d!.done)) ? s : null }
export function pickStep(st: State, today: string, mood: Mood, theme: Theme, skip = 0, topic?: Topic | null): StepSel {
  const kept = skip ? null : keptStep(st, today); if (kept) return kept
  const size = sizeFor(st.days, today, mood); const pool = stepsOf(st.lang, theme, topic); const used = new Map<string, string>(); Object.keys(st.days).sort().forEach((k) => { const t = st.days[k].step?.text; if (t && k < today) used.set(t, k) }); const R = rand(hash(today + theme + 'pas'))
  const all = ([size, size > 0 ? size - 1 : 1, 2 - (size === 2 ? 2 : 0)] as Size[]).flatMap((z, q) => pool[z].map((text) => ({ text, size: z, q, u: used.get(text) ?? '', r: R() }))).filter((x, i, a) => a.findIndex((y) => y.text === x.text) === i).sort((a, b) => a.q - b.q || (a.u < b.u ? -1 : a.u > b.u ? 1 : 0) || a.r - b.r); const x = all[skip % all.length]; return { text: x.text, size: x.size }
}
/** L'heure miroir n'est jamais proposée d'office : elle reste dans la liste, pour qui y tient. */
/** Le tout premier jour, un clin d'œil qui n'oblige pas à voir. */
export function pickSign(st: State, today: string, skip = 0): SignSel {
  const last = new Map<Sign | Hear, string>(); Object.keys(st.days).sort().forEach((k) => { const s = st.days[k].sign?.key; if (s && k < today) last.set(s, k) }); const R = rand(hash(today + 'signe')); const l = [...(st.hear || !last.size ? [] : SIGNS.filter((x) => x !== 'watch')), ...HEARS].map((key) => ({ key, u: last.get(key) ?? '', r: R() })).sort((a, b) => (a.u < b.u ? -1 : a.u > b.u ? 1 : a.r - b.r)); return { key: l[skip % l.length].key }
}
export const mainWish = (st: State): Wish | null => st.wishes.find((w) => w.id === st.main && !w.arrived) ?? st.wishes.find((w) => !w.arrived) ?? null
/** Ce qu'on peut ressortir pour encourager : jamais des mots durs, jamais une journée de peine. Tout reste au carnet. */
export const encourage = (p: Proof, l: Lang) => !p.hard && !(p.kind === 'note' && sombre(p.text, l))
/** Les preuves à relire : les moins relues d'abord, les plus récentes ensuite. */
export function pickProofs(st: State, today: string, n = 2): Proof[] { const real = st.proofs.filter((p) => p.day < today && p.kind !== 'sign' && p.kind !== 'start' && encourage(p, st.lang)); return [...real].sort((a, b) => (st.said['pr-' + a.id] ?? -1) - (st.said['pr-' + b.id] ?? -1) || b.at - a.at).slice(0, n) }
/** Une question par jour, pas plus : c'est comme ça que les histoires deviennent précises sans questionnaire. */
export type Ask = 'place' | 'who' | 'detail' | 'feel' | 'photo' | 'call' | 'voice'
export function nextAsk(st: State): Ask | null { const w = mainWish(st); if (!w) return null; const soft = softOf(topicFor(w, st)); const l: [Ask, boolean][] = soft ? (soft === 'wait' ? [['who', !w.who]] : []) : [['place', !w.place], ['who', !w.who], ['detail', !w.detail], ['voice', !w.voice], ['feel', !w.feel], ['call', !st.call && st.plus], ['photo', !w.photo]]; return l.find(([k, need]) => need && !st.asked.includes(k + ':' + w.id))?.[0] ?? null }
/** L'aigrette du ciel : chaque preuve est une graine. Pleine, elle s'envole et une plus grande commence. */
export const TIERS = [12, 24, 40, 60, 80, 100]
export function puff(st: State) { /* des mots durs gardés au carnet ne sont pas des graines */ const vraies = st.proofs.filter((p) => !p.hard); let left = vraies.length; for (let i = 0; i < st.puffs; i++) left -= TIERS[Math.min(i, TIERS.length - 1)]; const size = TIERS[Math.min(st.puffs, TIERS.length - 1)]; const filled = Math.max(0, Math.min(size, left)); return { size, filled, level: st.puffs + 1, over: Math.max(0, left - size), list: [...vraies].sort((a, b) => a.at - b.at).slice(vraies.length - Math.max(0, left)).slice(0, size) } }
export const fearStats = (f: Fear[]) => { const c = f.filter((x) => x.result); const came = c.filter((x) => x.result === 'yes').length; return { n: c.length, came, soft: c.filter((x) => x.result === 'soft').length, guess: c.length ? Math.round(c.reduce((a, x) => a + x.p, 0) / c.length) : 0, real: c.length ? Math.round((came / c.length) * 100) : 0, open: f.filter((x) => !x.result) } }
export const dueFears = (f: Fear[], today: string) => f.filter((x) => !x.result && x.due <= today)
export const sizes = (days: Record<string, Day>) => ([0, 1, 2] as Size[]).map((s) => { const l = Object.values(days).filter((d) => d.step?.size === s); return { size: s, n: l.length, done: l.filter((d) => d.done).length } })
export const week = (days: Record<string, Day>) => Array.from({ length: 7 }, (_, i) => { const wd = (i + 1) % 7; const l = Object.keys(days).filter((k) => days[k].mood && wdOf(k) === wd).map((k) => days[k].mood!); const top = MOODS.map((m) => [m, l.filter((x) => x === m).length] as const).sort((a, b) => b[1] - a[1])[0]; return { wd, n: l.length, mood: top[1] ? top[0] : null } })
export const signStats = (days: Record<string, Day>) => { const l = Object.values(days).filter((d) => d.sign); return { days: l.length, seen: l.reduce((a, d) => a + (d.seen?.length ?? 0), 0), with: l.filter((d) => d.seen?.length).length } }
/** L'heure où les pas se font vraiment. */
export function bestHour(days: Record<string, Day>): number | null { const h = Object.values(days).filter((d) => d.done).map((d) => new Date(d.done!).getHours()); if (h.length < 4) return null; let best = 0, at = 0; for (let i = 5; i < 23; i++) { const c = h.filter((x) => Math.abs(x - i) <= 1).length; if (c > best) { best = c; at = i } } return best / h.length >= 0.4 ? at : null }
const STOP: Record<Lang, Set<string>> = { fr: new Set('avec dans pour plus mais tout tous toute cette comme elle nous vous leur sans sous être avoir était fait faire même très bien juste encore quand cela alors depuis entre après avant chez aussi deux trois fois jour aujourd hier petit petite signe vu une des les mon mes ton tes son ses que qui est pas sur par jai suis ma ai au aux un le la de du en et je il on ce se ne ça sa ta me te'.split(' ')), en: new Set('with that this from have been were they them then than what when just very about into some more over also only your mine much many today yesterday sign saw small step for the and was but not you she his her out got did had one two are all can'.split(' ')) }
export function topWords(p: Proof[], l: Lang, n = 5): { w: string; n: number }[] { const c = new Map<string, number>(); p.filter((x) => (x.kind === 'note' && !x.hard) || x.kind === 'arrived').forEach((x) => new Set(x.text.toLowerCase().replace(/[’']/g, ' ').match(/\p{L}{3,}/gu) ?? []).forEach((w) => { if (!STOP[l].has(w)) c.set(w, (c.get(w) ?? 0) + 1) })); return [...c].filter(([, k]) => k >= 2).sort((a, b) => b[1] - a[1]).slice(0, n).map(([w, k]) => ({ w, n: k })) }
/** Sommes-nous assez sûrs pour le dire ? Sinon on dit combien il manque. */
export const NEED = { lever: 7, week: 7, fear: 3, bet: 3, size: 6 }
export function topLever(days: Record<string, Day>): { best: Arm; rest: Arm[] } | null { const a = arms(days).filter((x) => x.n > 0); if (a.reduce((s, x) => s + x.n, 0) < NEED.lever) return null; const r = (x: Arm) => (x.done + 0.5) / (x.n + 1); const s = [...a].sort((x, y) => r(y) - r(x) || y.n - x.n); return s[0].n >= 2 ? { best: s[0], rest: s.slice(1) } : null }
