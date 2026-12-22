// L'aigrette du ciel : une boule de pissenlit en trois dimensions, une graine par preuve. On la fait tourner du doigt.
import { useEffect, useRef } from 'react'
import type { Proof } from '../brain/types'
import { reduced } from './Pom'
type P = [number, number, number]
/** Points répartis sur une sphère ; l'ordre de remplissage saute d'un côté à l'autre pour rester équilibré. */
function sphere(n: number): P[] { const g = Math.PI * (3 - Math.sqrt(5)); return Array.from({ length: n }, (_, i) => { const y = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - y * y), a = i * g; return [Math.cos(a) * r, y, Math.sin(a) * r] as P }) }
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const order = (n: number) => { let k = Math.round(n * 0.618); while (gcd(k, n) !== 1) k++; const s = Math.floor(n * 0.42); return Array.from({ length: n }, (_, i) => (s + i * k) % n) }
const COL: Record<Proof['kind'], [string, string]> = { note: ['255,255,255', '255,240,214'], sign: ['255,226,128', '255,214,110'], step: ['255,255,255', '255,240,214'], arrived: ['255,196,70', '255,196,70'], fear: ['214,200,255', '206,190,255'], start: ['255,236,190', '255,222,160'] }
const DOTS = sphere(70)
const cache = new Map<string, HTMLCanvasElement>()
/** Une touffe vue de face, dessinée une fois en grand puis recopiée : filaments fins, barbules, bord léger. */
function tuft(rgb: string, night: boolean) {
  const key = rgb + night; const c0 = cache.get(key); if (c0) return c0; const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!; g.translate(S / 2, S / 2)
  const h = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.49); h.addColorStop(0, `rgba(${rgb},.62)`); h.addColorStop(0.22, `rgba(${rgb},.26)`); h.addColorStop(0.72, `rgba(${rgb},${night ? 0.13 : 0.17})`); h.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = h; g.beginPath(); g.arc(0, 0, S * 0.49, 0, 7); g.fill()
  let seed = 5; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }; g.lineCap = 'round'; const N = 92
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + (R() - 0.5) * 0.07, l = S * (0.385 + R() * 0.085), bend = (R() - 0.5) * 0.16, ex = Math.cos(a) * l, ey = Math.sin(a) * l
    const q = g.createLinearGradient(0, 0, ex, ey); q.addColorStop(0, `rgba(${rgb},.98)`); q.addColorStop(0.55, `rgba(${rgb},.72)`); q.addColorStop(1, `rgba(${rgb},.3)`); g.strokeStyle = q; g.lineWidth = 1.9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + bend) * l * 0.6, Math.sin(a + bend) * l * 0.6, ex, ey); g.stroke()
    g.lineWidth = 1; for (let k = 0; k < 6; k++) { const u = 0.46 + k * 0.095, x = Math.cos(a + bend * (1 - u)) * l * u, y = Math.sin(a + bend * (1 - u)) * l * u, d = 8 + u * 9; g.strokeStyle = `rgba(${rgb},${0.42 - u * 0.2})`; for (const w of [-0.62, 0.62]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + w) * d, y + Math.sin(a + w) * d); g.stroke() } }
  }
  const o = g.createRadialGradient(0, 0, 0, 0, 0, 20); o.addColorStop(0, 'rgba(255,255,255,1)'); o.addColorStop(0.4, 'rgba(255,252,240,.9)'); o.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = o; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); cache.set(key, c); return c
}
/** Elle flotte entre le titre (« roof ») et l'action (« floor »), aussi grande que la place le permet. */
export function Aigrette({ list, size, night, live, mark, burst, onPick, label, roof, floor }: { list: Proof[]; size: number; night: boolean; live: boolean; mark: string | null; burst: number; onPick: (p: Proof | null) => void; label: string; roof: number; floor: number }) {
  const cv = useRef<HTMLCanvasElement>(null); const q = useRef({ list, size, night, live, mark, burst: 0, onPick, roof, floor }); if (floor) { q.current.roof = roof; q.current.floor = floor } q.current.list = list; q.current.size = size; q.current.night = night; q.current.live = live; q.current.onPick = onPick
  if (q.current.mark !== mark) q.current.mark = mark
  const S = useRef({ ry: 0.4, rx: -0.18, vy: 0.0022, vx: 0, drag: null as null | { x: number; y: number; t: number; m: number }, born: new Map<string, number>(), t0: 0, bt: 0, last: 0, R: 0, cy: 0 })
  useEffect(() => { if (burst) S.current.bt = performance.now() }, [burst])
  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!; let raf = 0, dead = false, pts = sphere(size), ord = order(size); const still = reduced(); const s = S.current; list.forEach((p) => s.born.set(p.id, -1))
    const draw = (now: number) => {
      raf = 0; if (dead) return; const o = q.current; const W = c.clientWidth, H = c.clientHeight, d = Math.min(2.5, devicePixelRatio || 1); if (!W) { raf = requestAnimationFrame(draw); return } if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d) }
      if (pts.length !== o.size) { pts = sphere(o.size); ord = order(o.size) }
      const dt = Math.min(50, now - s.last || 16); s.last = now; if (!s.drag) { s.ry += s.vy * dt * 0.06 * (still ? 0 : 1); s.rx += s.vx * dt * 0.06; s.vx *= 0.94; s.vy += (0.004 - s.vy) * 0.02; s.rx += (-0.16 - s.rx) * 0.004 * (dt / 16) }
      const room = o.floor ? o.floor - o.roof : H * 0.62, tR = Math.max(56, Math.min(W * 0.36, room / 2.42)), tY = o.floor ? o.roof + tR * 1.2 + Math.min(26, Math.max(0, room - tR * 2.42) * 0.3) : H * 0.4; const ea = s.R ? 1 - Math.exp(-dt / 260) : 1; s.R += (tR - s.R) * ea; s.cy += (tY - s.cy) * ea; const cx = W / 2, cy = s.cy, R = s.R, cyR = Math.cos(s.ry), syR = Math.sin(s.ry), cxR = Math.cos(s.rx), sxR = Math.sin(s.rx); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); const ink = o.night ? '255,244,224' : '255,255,255'
      // la tige descend jusqu'à la prairie
      const [s1, s2, s3] = o.night ? ['#54705a', '#7f9a78', '#3d5650'] : ['#6b9a48', '#a5c877', '#4f7d38'], lw = Math.max(5, W * 0.02); g.lineCap = 'round'; for (const [col, dx, k] of [[s3, 0.9, 1], [s1, 0, 0.82], [s2, -1.1, 0.26]] as const) { g.strokeStyle = col; g.lineWidth = lw * k; g.beginPath(); g.moveTo(cx + dx, cy + R * 0.1); g.bezierCurveTo(cx + 4 + dx, cy + R * 1.2, cx - W * 0.05 + dx, cy + R * 1.8, cx - W * 0.02 + dx, H + 8); g.stroke() }
      const bt = s.bt ? (now - s.bt) / 1000 : -1; if (bt > 3.4) s.bt = 0
      const all = pts.map(([x, y, z], i) => { const x1 = x * cyR + z * syR, z1 = -x * syR + z * cyR, y1 = y * cxR - z1 * sxR, z2 = y * sxR + z1 * cxR; return { i, x: x1, y: y1, z: z2 } }); const by: (Proof | undefined)[] = []; o.list.forEach((p, k) => { by[ord[k]] = p })
      const ts = Math.max(0.3, Math.min(0.62, 2.2 / Math.sqrt(o.size))) * R
      const paint = (front: boolean) => { for (const p of all.filter((v) => v.z >= 0 === front).sort((a, b) => a.z - b.z)) {
        const pr = 1 + p.z * 0.14, px = cx + p.x * R * pr, py = cy + p.y * R * pr, al = 0.5 + 0.5 * ((p.z + 1) / 2), e = by[p.i]
        const ax = cx + p.x * R * 0.12, ay = cy + p.y * R * 0.12
        if (!e) { if (bt < 0) { g.strokeStyle = `rgba(${ink},${0.16 * al})`; g.lineWidth = 1; g.beginPath(); g.moveTo(ax, ay); g.lineTo(px, py); g.stroke(); g.strokeStyle = `rgba(${ink},${0.5 * al})`; g.lineWidth = 1.4; g.beginPath(); g.arc(px, py, 3.4 * pr, 0, 7); g.stroke() } continue }
        let b = s.born.get(e.id); if (b === undefined) { b = now + 500; s.born.set(e.id, b) } const k = b < 0 ? 1 : Math.max(0, Math.min(1, (now - b) / 900)), pop = b < 0 ? 1 : k === 0 ? 0 : 1 - Math.pow(1 - k, 3) * Math.cos(k * 7); let X = px, Y = py, A = al, T = ts * pr * pop
        if (bt >= 0) { const dl = ((p.i * 37) % 23) / 23 * 0.7, u = Math.max(0, bt - dl); X += p.x * 40 * u + Math.sin(u * 2.4 + p.i) * 16 * u - 26 * u * u; Y += -58 * u * u + p.y * 30 * u; A *= Math.max(0, 1 - u / 2.3) }
        const hot = e.id === o.mark, col = COL[e.kind][o.night ? 1 : 0]
        if (bt < 0) { const q = g.createLinearGradient(ax, ay, X, Y); q.addColorStop(0, `rgba(${o.night ? '206,178,128' : '150,112,66'},${0.75 * A})`); q.addColorStop(0.4, `rgba(${col},${0.55 * A})`); q.addColorStop(1, `rgba(${col},${0.85 * A})`); g.strokeStyle = q; g.lineWidth = 1.5 * pr; g.beginPath(); g.moveTo(ax, ay); g.lineTo(X, Y); g.stroke(); g.strokeStyle = `rgba(${o.night ? '150,116,74' : '116,78,42'},${A})`; g.lineWidth = 3.4 * pr; g.beginPath(); g.moveTo(cx + p.x * R * 0.15, cy + p.y * R * 0.15); g.lineTo(cx + p.x * R * 0.25, cy + p.y * R * 0.25); g.stroke() }
        if (hot) { const w = 0.5 + 0.5 * Math.sin(now / 260), z = g.createRadialGradient(X, Y, 0, X, Y, T * 1.25); z.addColorStop(0, `rgba(255,206,80,${0.85 - w * 0.25})`); z.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = z; g.beginPath(); g.arc(X, Y, T * 1.25, 0, 7); g.fill() }
        // chaque touffe regarde vers l'extérieur : au bord de la boule, on la voit presque par la tranche
        const face = bt >= 0 ? 0.8 : 0.38 + 0.62 * Math.abs(p.z); g.save(); g.translate(X, Y); g.rotate(Math.atan2(p.y, p.x)); g.scale(face, 1); g.globalAlpha = A; g.drawImage(tuft(hot ? '255,232,160' : col, o.night), -T, -T, T * 2, T * 2); g.restore()
      } }
      paint(false); const cr = R * 0.135, co = g.createRadialGradient(cx - cr * 0.35, cy - cr * 0.4, cr * 0.1, cx, cy, cr); co.addColorStop(0, o.night ? '#cdb98a' : '#efe0b0'); co.addColorStop(0.55, o.night ? '#94815a' : '#c0a468'); co.addColorStop(1, o.night ? '#544a38' : '#7e6638'); g.fillStyle = co; g.beginPath(); g.arc(cx, cy, cr, 0, 7); g.fill(); g.fillStyle = 'rgba(84,62,26,.42)'; for (const p of DOTS) { const x1 = p[0] * cyR + p[2] * syR, z1 = -p[0] * syR + p[2] * cyR, y1 = p[1] * cxR - z1 * sxR, z2 = p[1] * sxR + z1 * cxR; if (z2 > 0.15) { g.beginPath(); g.arc(cx + x1 * cr * 0.93, cy + y1 * cr * 0.93, cr * 0.07 * z2, 0, 7); g.fill() } } paint(true)
      if (o.live || s.bt) raf = requestAnimationFrame(draw); else setTimeout(() => { if (!dead && !raf) raf = requestAnimationFrame(draw) }, 240)
    }
    raf = requestAnimationFrame(draw)
    const hitAt = (e: PointerEvent) => { const b = c.getBoundingClientRect(), k = c.clientWidth / b.width, X = (e.clientX - b.left) * k, Y = (e.clientY - b.top) * k, W = c.clientWidth, cx = W / 2, cy = s.cy, R = s.R; let best: Proof | null = null, bd = 1e9; const o = q.current; o.list.forEach((p, n) => { const [x, y, z] = pts[ord[n]] ?? [0, 0, -1]; const x1 = x * Math.cos(s.ry) + z * Math.sin(s.ry), z1 = -x * Math.sin(s.ry) + z * Math.cos(s.ry), y1 = y * Math.cos(s.rx) - z1 * Math.sin(s.rx), z2 = y * Math.sin(s.rx) + z1 * Math.cos(s.rx); const pr = 1 + z2 * 0.14, dd = Math.hypot(cx + x1 * R * pr - X, cy + y1 * R * pr - Y) - z2 * 14; if (dd < bd) { bd = dd; best = p } }); return bd < 34 ? best : null }
    const dn = (e: PointerEvent) => { s.drag = { x: e.clientX, y: e.clientY, t: performance.now(), m: 0 }; c.setPointerCapture?.(e.pointerId) }
    const mv = (e: PointerEvent) => { const a = s.drag; if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; a.x = e.clientX; a.y = e.clientY; a.m += Math.abs(dx) + Math.abs(dy); const k = 2.6 / c.clientWidth; s.ry += dx * k; s.rx = Math.max(-1.1, Math.min(1.1, s.rx - dy * k * 0.7)); s.vy = dx * k * 0.9; s.vx = -dy * k * 0.4 }
    const up = (e: PointerEvent) => { const a = s.drag; s.drag = null; if (a && a.m < 8) q.current.onPick(hitAt(e)) }
    c.addEventListener('pointerdown', dn); c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', () => { s.drag = null })
    return () => { dead = true; cancelAnimationFrame(raf) }
  }, []) // eslint-disable-line
  return <><i aria-hidden className="absolute left-[48%] -translate-x-1/2" style={{ top: 'calc(100% - 3px)', height: '90%', width: 'max(5px, 2%)', background: night ? 'linear-gradient(90deg,#7f9a78,#54705a 45%,#3d5650)' : 'linear-gradient(90deg,#a5c877,#6b9a48 45%,#4f7d38)' }} /><canvas ref={cv} role="img" aria-label={label} className="block h-full w-full" style={{ touchAction: 'pan-y' }} /></>
}
