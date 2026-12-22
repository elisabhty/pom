// Pose la voix sans l'abîmer : les voyelles sont tenues, les consonnes presque intactes, les silences allongés.
// (WSOLA à vitesse variable.) Le même code sert à la banque enregistrée et aux phrases fabriquées sur le téléphone.
const T = 240 // une tranche = 10 ms à 24 kHz
/** Facteur d'étirement de chaque tranche. */
export function pace(x, { v = 1.42, c = 1.1, p = 1.6 } = {}) {
  const n = Math.floor(x.length / T) + 1, e = new Float32Array(n), q = new Uint8Array(n), f = new Float32Array(n), W = 360, h = new Float32Array(Math.ceil(x.length / 2) + 2 * W); for (let i = 0; i + 1 < x.length; i += 2) h[W + i / 2] = (x[i] + x[i + 1]) / 2
  let mx = 0; const vo = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const a = W + (i * T) / 2 - W / 2; let m = 0, s0 = 0; for (let k = 0; k < W; k++) m += h[a + k] ?? 0; m /= W; for (let k = 0; k < W; k++) { const y = (h[a + k] ?? 0) - m; s0 += y * y } e[i] = Math.sqrt(s0 / W); if (e[i] > mx) mx = e[i]
    if (s0 > 1e-8) for (let l = 30; l < 170; l++) { let r = 0; for (let k = 0; k + l < W; k++) r += (h[a + k] - m) * (h[a + k + l] - m); r = ((r / s0) * W) / (W - l); if (r > vo[i]) vo[i] = r }
  }
  const low = Math.max(0.004, mx * 0.03); for (let i = 0; i < n; ) { if (e[i] >= low) { i++; continue } let j = i; while (j < n && e[j] < low) j++; if (j - i >= 6) q.fill(1, i, j); i = j }
  const cl = (y) => (y < 0 ? 0 : y > 1 ? 1 : y), g = new Float32Array(n); for (let i = 0; i < n; i++) g[i] = c + (v - c) * cl((vo[i] - 0.35) / 0.4) * cl((e[i] / (mx || 1) - 0.04) / 0.1)
  for (let i = 0; i < n; i++) { let s = 0; for (let k = -2; k <= 2; k++) s += g[Math.max(0, Math.min(n - 1, i + k))]; f[i] = q[i] ? p : s / 5 } return f
}
/** @param {Float32Array} x @returns {Float32Array} */
export function slow(x, o) {
  if (x.length < 2400) return x; const N = 720, H = N / 2, D = 170, P = N + D, f = pace(x, o), X = new Float32Array(x.length + 2 * P + N); X.set(x, P); const w = new Float32Array(N); for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)
  let len = 0; for (const y of f) len += y * T; const out = new Float32Array(Math.ceil(len) + 4 * N); let at = 0, to = 0, prev = -1
  while (at < x.length && to + N <= out.length) {
    const c0 = Math.floor(at) + P; let best = 0
    if (prev >= 0) { let top = -Infinity, en = 1e-9; const a = c0 - D; for (let k = 0; k < N; k++) en += X[a + k] * X[a + k]; for (let d = 0; d <= 2 * D; d++) { let s = 0; const r = a + d, t = prev + H; for (let k = 0; k < N; k += 2) s += X[r + k] * X[t + k]; s /= Math.sqrt(en); if (s > top) { top = s; best = d - D } en += X[r + N] * X[r + N] - X[r] * X[r]; if (en < 1e-9) en = 1e-9 } }
    const a = c0 + best; for (let k = 0; k < N; k++) out[to + k] += X[a + k] * w[k]; prev = a; to += H; at += H / f[Math.min(f.length - 1, Math.floor(at / T))]
  }
  return out.subarray(0, Math.min(out.length, to + H))
}
