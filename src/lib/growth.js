// Règles de pousse, de série et de jour. Fonctions pures, testées dans tests/growth.test.mjs
export const STAGE_AT = [0, 2, 3, 7, 21] // jours de soin nécessaires pour chaque stade

/** @param {Date} [d] */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/** @param {string} k @param {number} n */
export const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)) }
/** @param {string[]} days */
export const stageOf = (days) => { const n = new Set(days).size; let s = 0; for (let i = 0; i < STAGE_AT.length; i++) if (n >= STAGE_AT[i]) s = i; return s }
/** @param {string[]} days @returns {{stage:number, left:number} | null} */
export const nextStage = (days) => { const n = new Set(days).size; const s = stageOf(days); return s >= STAGE_AT.length - 1 ? null : { stage: s + 1, left: STAGE_AT[s + 1] - n } }
/** Série de jours : un seul jour manqué par tranche de 7 jours ne la casse pas (rien ne fane).
 *  @param {string[]} done @param {string} today */
export const streakOf = (done, today) => {
  const set = new Set(done); let k = set.has(today) ? today : addDays(today, -1); let n = 0; let grace = 1; let since = 0
  if (!set.has(k)) { if (!set.has(addDays(k, -1))) return 0; grace = 0; k = addDays(k, -1) }
  while (true) {
    if (set.has(k)) { n++; since++; if (since >= 7) { grace = 1; since = 0 } } else if (grace > 0 && set.has(addDays(k, -1))) { grace = 0; since = 0 } else break
    k = addDays(k, -1)
  }
  return n
}
/** Tirage stable par jour. @param {string} seed @param {number} n */
export const pick = (seed, n) => { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) % n }
/** @param {number} h */
export const partOfDay = (h) => (h >= 5 && h < 11 ? 'morning' : h >= 11 && h < 18 ? 'day' : h >= 18 && h < 22 ? 'evening' : 'night')
/** « je veux… » : on propose de l'écrire au présent. @param {string} s */
export const sayWant = (s) => /\b(je (veux|voudrais|souhaite|souhaiterais|aimerais|rêve)|j[’']aimerais|i (want|wish|would like|hope)|i[’']d like)\b/i.test(s)
