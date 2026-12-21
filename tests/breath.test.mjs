import test from 'node:test'; import assert from 'node:assert/strict'
import { breathLevel, features } from '../src/lib/breath.js'
const sr = 48000, n = 2048; let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1 }
const noise = (a, lp) => { const x = new Float32Array(n); let y = 0; for (let i = 0; i < n; i++) { y += lp * (rnd() - y); x[i] = y } let e = 0; for (const v of x) e += v * v; const g = a / Math.sqrt(e / n); return x.map((v) => v * g) }
const voice = (a, f0) => { const x = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let h = 1; h < 14; h++) s += Math.sin((2 * Math.PI * f0 * h * i) / sr + h) / h; x[i] = s * a } return x }
const lvl = (x, floor = 0.004) => breathLevel(features(x, sr), floor)
test('un souffle est reconnu, fort ou doux', () => { for (const lp of [0.03, 0.1, 0.4]) { assert.ok(lvl(noise(0.12, lp)) > 0.5, `fort ${lp}`); assert.ok(lvl(noise(0.035, lp)) > 0.2, `doux ${lp}`) } })
test('une voix ne compte pas', () => { for (const f of [110, 180, 220, 300]) assert.equal(lvl(voice(0.12, f)), 0, `${f} Hz`) })
test('le silence et le bruit de fond ne comptent pas', () => { assert.equal(lvl(new Float32Array(n)), 0); assert.equal(lvl(noise(0.008, 0.2)), 0); assert.equal(lvl(noise(0.03, 0.2), 0.02), 0) })
