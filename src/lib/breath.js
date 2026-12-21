// Reconnaître un souffle dans le micro, sans rien enregistrer. Fonction pure, testée dans tests/breath.test.mjs
// Un souffle : fort, soutenu, sans hauteur (du bruit). Une voix : périodique, donc très autocorrélée.
/** @param {Float32Array} x une trame (≈ 40 ms) @param {number} sr fréquence d'échantillonnage */
export function features(x, sr) {
  const n = x.length; let e = 0
  for (let i = 0; i < n; i++) e += x[i] * x[i]
  const rms = Math.sqrt(e / n)
  // préaccentuation : on retire le grondement grave du vent, il reste sa partie bruitée
  const y = new Float32Array(n); let ey = 0
  for (let i = 1; i < n; i++) { y[i] = x[i] - 0.95 * x[i - 1]; ey += y[i] * y[i] }
  let best = 0; const lo = Math.floor(sr / 420), hi = Math.min(Math.floor(sr / 85), n >> 1)
  if (ey > 1e-9) for (let l = lo; l <= hi; l += 1) {
    let s = 0, a = 0, b = 0
    for (let i = l; i < n; i += 2) { s += y[i] * y[i - l]; a += y[i] * y[i]; b += y[i - l] * y[i - l] }
    const r = s / Math.sqrt(a * b + 1e-12); if (r > best) best = r
  }
  return { rms, pitch: best }
}
/** Force du souffle, de 0 à 1. @param {{rms:number,pitch:number}} f @param {number} floor bruit de fond */
export function breathLevel(f, floor) {
  const over = f.rms - Math.max(0.012, floor * 2.2)
  if (over <= 0 || f.pitch > 0.58) return 0
  return Math.min(1, 0.25 + over / 0.11)
}
