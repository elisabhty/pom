// Les graines qui volent : une couche plein écran, dessinée au-dessus de la scène.
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { reduced } from './Pom'
import { fit, stageNow, type Zone } from './stage'
/** Le bas des mots écrits dans le ciel : une graine s'efface avant de passer dessus. Quand on souffle, elles partent des mots eux-mêmes. */
const plafond = (H: number) => { const s = stageNow(), z: Zone = s.view === 'pom' || s.view === 'terre' || s.view === 'ciel' ? s.view : 'flow'; return s.view === 'blow' ? -999 : s.view === 'listen' ? H * 0.5 : /* la nuit, rien ne bouge derrière les mots */ s.view === 'night' ? 1e6 : s.fits[z][1] }
type Seed = { x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; i: number; a: number; life: number; sway: number; star?: boolean }
export type SeedsHandle = { burst: (box: DOMRect, n: number, power: number) => void; wish: (box: DOMRect) => void }
const base = import.meta.env.BASE_URL
/** La même courbe que la caméra (cubic-bezier .5 .02 .1 1) : quand on monte vers le ciel, les graines restent dans le paysage. */
const courbe = (t: number) => { if (t <= 0) return 0; if (t >= 1) return 1; let a = 0, b = 1; for (let i = 0; i < 14; i++) { const u = (a + b) / 2, x = 3 * (1 - u) * (1 - u) * u * 0.5 + 3 * (1 - u) * u * u * 0.1 + u * u * u; if (x < t) a = u; else b = u } const u = (a + b) / 2; return 3 * (1 - u) * (1 - u) * u * 0.02 + 3 * (1 - u) * u * u + u * u * u }
export function Seeds({ ambient = 0, cam = 0, ref }: { ambient?: number; cam?: number; ref?: Ref<SeedsHandle> }) {
  const cv = useRef<HTMLCanvasElement>(null); const L = useRef<Seed[]>([]); const amb = useRef(ambient); amb.current = ambient; const C = useRef({ to: cam, from: cam, at: cam, t: -9 }); if (C.current.to !== cam) C.current = { to: cam, from: C.current.at, at: C.current.at, t: performance.now() / 1000 }
  const rel = (b: DOMRect) => { const c = cv.current!.getBoundingClientRect(); return { x: b.left - c.left, y: b.top - c.top, w: b.width } }
  useImperativeHandle(ref, () => ({
    burst: (b, n, power) => { if (reduced()) return; const o = rel(b); for (let k = 0; k < n && L.current.length < 150; k++) { const a = Math.PI * (0.9 + Math.random() * 1.2), d = Math.sqrt(Math.random()) * 0.32; /* de la houppe, jamais devant le visage */ L.current.push({ x: o.x + o.w * (0.497 + Math.cos(a) * d), y: o.y + o.w * (0.38 + Math.sin(a) * d * 0.85), vx: -(20 + Math.random() * 90) * power + Math.cos(a) * 30, vy: -(30 + Math.random() * 130) * power, r: Math.random() * 0.8 - 0.4, vr: (Math.random() - 0.5) * 1.4, s: (0.09 + Math.random() * 0.06) * o.w, i: (Math.random() * 3) | 0, a: 0, life: 4 + Math.random() * 3, sway: Math.random() * 6 }) } },
    wish: (b) => { if (reduced()) return; const o = rel(b); L.current.push({ x: o.x + o.w * 0.5, y: o.y + o.w * 0.2, vx: 14, vy: -95, r: 0, vr: 0.05, s: o.w * 0.2, i: 0, a: 0, life: 7, sway: 0, star: true }) },
  }))
  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!; const im = [0, 1, 2].map((i) => { const x = new Image(); x.src = `${base}pom/seed${i}.webp`; return x }); let raf = 0, last = performance.now(), dead = false, acc = 0
    if (reduced()) return
    const step = (now: number) => {
      if (dead) return; raf = requestAnimationFrame(step); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (document.hidden) return
      const W = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d) }
      const q = C.current, y0 = q.at; q.at = q.from + (q.to - q.from) * courbe((now / 1000 - q.t) / 1.25); const dy = q.at - y0; if (dy) for (const s of L.current) s.y += dy
      acc += dt * amb.current; if (acc > 1) { acc = 0; L.current.push({ x: W + 20, y: H * (0.36 + Math.random() * 0.3), vx: -16 - Math.random() * 16, vy: -2 - Math.random() * 6, r: Math.random() * 0.6 - 0.3, vr: (Math.random() - 0.5) * 0.3, s: 18 + Math.random() * 18, i: (Math.random() * 3) | 0, a: 0, life: 30, sway: Math.random() * 6 }) }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H)
      L.current = L.current.filter((s) => { s.life -= dt; s.sway += dt; s.vx += (-(s.star ? -6 : 20) - s.vx) * dt * 0.7; s.vy += ((s.star ? -70 : -25) - s.vy) * dt * 0.8; s.x += (s.vx + Math.sin(s.sway * 1.6) * 14) * dt; s.y += (s.vy + Math.cos(s.sway * 1.1) * 8) * dt; s.r += s.vr * dt + Math.cos(s.sway * 1.6) * 0.004; s.a = Math.min(1, s.a + dt * 5) * Math.min(1, s.life / 1.2); return s.life > 0 && s.x > -80 && s.y > -120 && s.y < H + 160 && s.x < W + 90 })
      const top = plafond(H), v = stageNow(), pose = v.view === 'pom' ? v.fits.pom : v.view === 'bet' || v.view === 'after' ? v.fits.flow : null, f = pose && pose[0] ? fit(W, H, pose[0], pose[1]) : null; for (const s of L.current) { const m = im[s.i]; if (!m.complete || !m.naturalWidth) continue; const w = s.s, h = (s.s * m.naturalHeight) / m.naturalWidth; g.save(); /* ni sur les mots, ni sur le visage */ const face = f ? Math.max(0, Math.min(1, (Math.hypot((s.x - W / 2) / (f.tall * 0.2), (s.y - f.feet + f.tall * 0.46) / (f.tall * 0.15)) - 1) * 1.8)) : 1; g.globalAlpha = s.star ? s.a : s.a * face * Math.max(0, Math.min(1, (s.y - top - 8) / 54)); g.translate(s.x, s.y); if (s.star) { const q = g.createRadialGradient(0, 0, 0, 0, 0, w * 1.1); q.addColorStop(0, 'rgba(255,226,140,.75)'); q.addColorStop(1, 'rgba(255,226,140,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, w * 1.1, 0, 7); g.fill() } g.rotate(s.r - 0.45); g.drawImage(m, -w / 2, -h / 2, w, h); g.restore() }
    }
    raf = requestAnimationFrame(step); return () => { dead = true; cancelAnimationFrame(raf) }
  }, [])
  return <canvas ref={cv} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
}
