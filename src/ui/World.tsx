// La prairie, Pom, les vœux et le ciel : un seul lieu, très haut. On monte vers les preuves, on descend vers les vœux.
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react'
import type { Proof, Wish } from '../brain/types'
import { stageOf } from '../lib/growth.js'
import { base } from './kit'
import { Pom, reduced, type PomHandle } from './Pom'
import { Seeds, type SeedsHandle } from './Seeds'
import { Aigrette } from './Aigrette'
import { fit, useStage, type View } from './stage'
import type { Part } from './Scene'
export type WorldHandle = { burst: (n: number, power: number) => void; wish: () => void; poke: () => void }
type Cam = { y: number; z: number; o: string }
const CAM: Record<View, Cam> = { pom: { y: 0, z: 1, o: '50% 62%' }, terre: { y: -0.05, z: 1.26, o: '50% 70%' }, ciel: { y: 0.45, z: 1, o: '50% 62%' }, bet: { y: -0.02, z: 1.06, o: '50% 65.5%' }, listen: { y: 0.16, z: 1.04, o: '50% 62%' }, blow: { y: 0.06, z: 1.08, o: '50% 62%' }, after: { y: 0.14, z: 1.02, o: '50% 62%' }, night: { y: 0.36, z: 1.02, o: '50% 62%' }, away: { y: 0.36, z: 1.02, o: '50% 62%' } }
// Pom : centre en x, pieds en y (fractions de l'écran), taille (1 = sur l'accueil)
const POM: Record<View, [number, number, number]> = { pom: [0.5, 0.655, 1], terre: [0.13, 0.5, 0.3], ciel: [0.5, 1.12, 1], bet: [0.5, 0.64, 1], listen: [0.5, 0.815, 0.9], blow: [0.5, 0.79, 1.12], after: [0.5, 0.62, 0.9], night: [0.5, 1.5, 0.9], away: [0.5, 1.5, 0.9] }
const NEAR: [number, number, number][] = [[0.855, 0.652, 0.13], [0.13, 0.635, 0.105], [0.965, 0.612, 0.075], [0.045, 0.602, 0.065], [0.75, 0.6, 0.05], [0.25, 0.598, 0.045]]
const FIT = new Set<View>(['pom', 'bet', 'blow', 'after'])
/** Où se tient Pom, en pixels : pour poser un objet dans ses mains. */
export function useSpot() { const app = document.querySelector<HTMLElement>('.app'); const w = app?.clientWidth ?? 393, h = app?.clientHeight ?? 852; const [floor, roof] = useStage((s) => s.fits.flow); return { x: w / 2, ...fit(w, h, floor || h * 0.7, roof) } }
export function useBox<T extends HTMLElement>() { const r = useRef<T>(null); const [b, set] = useState({ w: 393, h: 852 }); useLayoutEffect(() => { const e = r.current!; const f = () => set({ w: e.clientWidth || 393, h: e.clientHeight || 852 }); f(); const o = new ResizeObserver(f); o.observe(e); return () => o.disconnect() }, []); return [r, b] as const }
export function World({ part, wishes, proofs, size, onPom, onPlant, onPick, label, skyLabel, ref }: { part: Part; wishes: Wish[]; proofs: Proof[]; size: number; onPom: () => void; onPlant: (i: number) => void; onPick: (p: Proof | null) => void; label: string; skyLabel: string; ref?: Ref<WorldHandle> }) {
  const [box, { w, h }] = useBox<HTMLDivElement>(); const st = useStage((s) => s); const pom = useRef<PomHandle>(null), seeds = useRef<SeedsHandle>(null)
  useImperativeHandle(ref, () => ({ burst: (n, p) => { const b = pom.current?.box(); if (b) seeds.current?.burst(b, n, p) }, wish: () => { const b = pom.current?.box(); if (b) seeds.current?.wish(b) }, poke: () => pom.current?.poke() }))
  const night = st.night || part === 'night', P = Math.max(h, (w * 1280) / 720), k = P / 1280, hill = (h - P) / 2 + 838 * k, pw = Math.min(w * 0.84, h * 0.43); let cam = CAM[st.view], [px, py, ps] = POM[st.view]
  // quand un écran a une carte, Pom se tient juste au-dessus et prend la place qui reste sous le titre
  const [floor, roof] = st.fits[st.view === 'pom' ? 'pom' : st.view === 'terre' ? 'terre' : 'flow']
  if (FIT.has(st.view) && floor) { const { feet, tall } = fit(w, h, floor, roof); py = feet / h; ps = tall / 0.815 / pw; cam = { y: Math.max(-0.24, (Math.min(feet, floor - 15) - hill) / h), z: 1, o: `50% ${hill}px` } }
  const ground = st.view === 'terre' && floor ? floor - 4 : h * 0.6; if (st.view === 'terre') { cam = { y: Math.max(-0.24, (ground - 34 - hill) / h), z: 1.16, o: `50% ${hill}px` }; py = (ground - 30) / h } const show = st.night ? 'night' : part; const mv = reduced() ? 'opacity .3s' : 'transform 1.15s cubic-bezier(.45,.02,.12,1), opacity .7s ease'
  const [seen, setSeen] = useState<Part[]>([show]); useEffect(() => { setSeen((s) => (s.includes(show) ? s : [...s, show])) }, [show])
  const near = st.view === 'terre'; const live = st.view === 'pom' || near
  return (
    <div ref={box} className="absolute inset-0 isolate overflow-hidden" style={{ background: night ? '#0b0e2c' : '#a9c2f4' }}>
      <div aria-hidden className="absolute inset-0 will-change-transform" style={{ transform: `translate3d(0,${cam.y * h}px,0) scale(${cam.z})`, transformOrigin: cam.o, transition: mv }}>
        {seen.map((x) => <div key={x} className="absolute" style={{ width: 720 * k, height: 2040 * k, left: (w - 720 * k) / 2, top: (h - P) / 2 - 760 * k, opacity: x === show ? 1 : 0, transition: 'opacity 1.4s ease' }}><img src={`${base}art/monde-${x}.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full max-w-none" /><div className="absolute inset-x-0 top-[calc(100%-1px)] h-[17%] -scale-y-100" style={{ background: `url(${base}art/monde-${x}.webp) bottom / 100% auto no-repeat` }} /></div>)}
      </div>
      <div aria-hidden={st.view !== 'ciel'} inert={st.view !== 'ciel'} className="absolute inset-x-0" style={{ top: `${Math.max(9, 15 - (852 - h) / 40)}%`, height: h * 0.86, transform: `translate3d(0,${st.view === 'ciel' ? 0 : -h * 0.78}px,0)`, opacity: st.view === 'ciel' ? 1 : 0, transition: mv }}><Aigrette list={proofs} size={size} night={night} live={st.view === 'ciel'} mark={st.mark} burst={st.burst} onPick={onPick} label={skyLabel} /></div>
      {wishes.slice(0, 6).map((x, i) => {
        const d = i - st.focus; const [nx, ny, nh] = NEAR[i]; const X = near ? 0.52 + d * 0.43 : nx, Y = near ? (ground - Math.min(2, Math.abs(d)) * 15) / h : ny + cam.y, big = Math.min(h * 0.36, ground - roof - 8), H = near ? (d === 0 ? big : big * 0.56) : nh * h, g = 0.34 * h; const n = x.arrived ? 4 : stageOf(x.days)
        return <button key={x.id} type="button" tabIndex={near ? 0 : -1} aria-hidden={!near} aria-label={x.text} onClick={() => onPlant(i)} className="absolute origin-bottom" style={{ left: 0, top: 0, width: g * 0.578, height: g, transform: `translate3d(${X * w - (g * 0.578) / 2}px,${Y * h - g}px,0) scale(${H / g})`, transition: mv, opacity: live && Math.abs(d) < 4 ? 1 : 0, pointerEvents: near ? 'auto' : 'none', zIndex: near ? 10 - Math.abs(d) : 1 }}><span aria-hidden className="absolute bottom-[-1.5%] left-1/2 h-[6%] w-[74%] -translate-x-1/2 rounded-full bg-[#1c3a1c]/40 blur-[5px]" /><img src={`${base}art/plant${n}.webp`} alt="" draggable={false} className="sway h-full w-full object-contain object-bottom" style={{ animationDelay: `${-i * 0.7}s`, filter: night ? 'brightness(.74) saturate(.85) hue-rotate(8deg)' : part === 'evening' ? 'brightness(.88) sepia(.14)' : undefined }} /></button>
      })}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ zIndex: 11, background: 'linear-gradient(180deg,rgba(20,16,58,.95),rgba(20,16,58,.78))', opacity: st.dim, transition: 'opacity .9s ease' }} />
      <div aria-hidden className="pointer-events-none absolute rounded-full" style={{ zIndex: 11, left: px * w - pw * 0.9, top: py * h - pw * 1.35, width: pw * 1.8, height: pw * 1.8, background: 'radial-gradient(closest-side,rgba(255,214,140,.5),rgba(255,190,120,.16) 52%,transparent)', opacity: st.dim > 0 && st.view === 'listen' ? 1 : 0, transition: 'opacity 1.2s ease' }} />
      <button type="button" aria-label={label} tabIndex={st.view === 'pom' ? 0 : -1} aria-hidden={st.view !== 'pom'} onClick={onPom} className="absolute rounded-full" style={{ left: 0, top: 0, width: pw, height: pw, transform: `translate3d(${px * w - pw / 2}px,${py * h - pw * 0.905}px,0) scale(${ps})`, transformOrigin: '50% 90.5%', transition: mv, opacity: st.view === 'ciel' || st.view === 'night' || st.view === 'away' ? 0 : 1, pointerEvents: st.view === 'pom' ? 'auto' : 'none', zIndex: 12 }}>
        <Pom ref={pom} mood={st.mood} puff={st.puff} gone={st.gone} wind={st.wind} breath={st.breath} night={night} follow={st.follow} shadow className="w-full" />
      </button>
      <div className="pointer-events-none absolute inset-0" style={{ zIndex: 15 }}><Seeds ref={seeds} ambient={st.dim > 0.5 ? 0.12 : 0.28} /></div>
    </div>
  )
}
