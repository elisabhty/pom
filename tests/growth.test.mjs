import test from 'node:test'; import assert from 'node:assert/strict'
import { addDays, dayKey, nextStage, partOfDay, pick, sayWant, stageOf, streakOf } from '../src/lib/growth.js'
const run = (from, n) => Array.from({ length: n }, (_, i) => addDays(from, i))
test('la plante change de stade aux bons jours', () => {
  const at = (n) => stageOf(run('2026-12-01', n)); assert.deepEqual([0, 1, 2, 3, 4, 6, 7, 20, 21, 40].map(at), [0, 0, 1, 2, 2, 2, 3, 3, 4, 4])
  assert.deepEqual(nextStage(run('2026-12-01', 1)), { stage: 1, left: 1 }); assert.equal(nextStage(run('2026-12-01', 21)), null)
  assert.equal(stageOf(['2026-12-01', '2026-12-01']), 0)
})
test('la série compte les jours, et pardonne un oubli', () => {
  const t = '2026-12-22'
  assert.equal(streakOf([], t), 0); assert.equal(streakOf([t], t), 1); assert.equal(streakOf(run('2026-12-18', 5), t), 5)
  assert.equal(streakOf(run('2026-12-18', 4), t), 4) // pas encore fait aujourd'hui
  assert.equal(streakOf(['2026-12-19', '2026-12-20', t], t), 3) // un trou pardonné
  assert.equal(streakOf(['2026-12-17', '2026-12-19', '2026-12-20', t], t), 3) // pas deux trous rapprochés
  assert.equal(streakOf(['2026-12-18', '2026-12-19'], t), 0)
})
test('les jours passent bien les mois et l’heure d’été', () => { assert.equal(addDays('2026-12-31', 1), '2027-01-01'); assert.equal(addDays('2026-03-28', 2), '2026-03-30'); assert.equal(addDays('2026-10-26', -2), '2026-10-24'); assert.match(dayKey(), /^\d{4}-\d\d-\d\d$/) })
test('tirage stable et réparti', () => { assert.equal(pick('a', 7), pick('a', 7)); const s = new Set(run('2026-01-01', 60).map((d) => pick(d, 10))); assert.ok(s.size >= 9) })
test('moments de la journée', () => assert.deepEqual([4, 5, 11, 18, 22].map(partOfDay), ['night', 'morning', 'day', 'evening', 'night']))
test('repère « je veux »', () => { for (const s of ['Je veux un appart', 'J’aimerais voyager', "j'aimerais", 'I want a dog', 'I’d like more time']) assert.ok(sayWant(s), s); for (const s of ['J’habite à Lisbonne', 'I live by the sea', 'Je travaille à mon compte']) assert.ok(!sayWant(s), s) })
