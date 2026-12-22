// La prairie, Pom, les vœux et le ciel : un seul lieu, très haut. On monte vers les preuves, on descend vers les vœux.
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react'
import type { Proof, Wish } from '../brain/types'
import { stageOf } from '../lib/growth.js'
import { base } from './kit'
import { load, Pom, reduced, type PomHandle } from './Pom'
import { Seeds, type SeedsHandle } from './Seeds'
import { Aigrette } from './Aigrette'
import { fit, useStage, type View } from './stage'
import { useBords } from './bord'
import teintes from './teintes.json'
import apercus from './apercus.json'
import type { Part } from './Scene'
export type WorldHandle = { burst: (n: number, power: number) => void; wish: () => void; poke: () => void; head: () => { x: number; y: number; r: number } }
type Cam = { y: number; z: number; o: string }
const CAM: Record<View, Cam> = { pom: { y: 0, z: 1, o: '50% 62%' }, terre: { y: -0.05, z: 1.26, o: '50% 70%' }, ciel: { y: 0.59, z: 1, o: '50% 62%' }, aigrette: { y: 0.59, z: 1, o: '50% 62%' }, bet: { y: -0.02, z: 1.06, o: '50% 65.5%' }, listen: { y: 0.16, z: 1.04, o: '50% 62%' }, blow: { y: 0.06, z: 1.08, o: '50% 62%' }, after: { y: 0.14, z: 1.02, o: '50% 62%' }, night: { y: 0.4, z: 1.02, o: '50% 62%' }, away: { y: 0.4, z: 1.02, o: '50% 62%' } }
// Pom : centre en x, pieds en y (fractions de l'écran), taille (1 = sur l'accueil)
const POM: Record<View, [number, number, number]> = { pom: [0.5, 0.655, 1], terre: [0.13, 0.5, 0.3], ciel: [0.5, 1.2, 1], aigrette: [0.5, 1.2, 1], bet: [0.5, 0.64, 1], listen: [0.5, 0.835, 0.96], blow: [0.5, 0.79, 1.12], after: [0.5, 0.62, 0.9], night: [0.5, 1.5, 0.9], away: [0.5, 1.5, 0.9] }
const NEAR: [number, number, number][] = [[0.875, 0.652, 0.12], [0.115, 0.635, 0.1], [0.965, 0.612, 0.07], [0.04, 0.602, 0.06], [0.75, 0.6, 0.05], [0.25, 0.598, 0.045]]
const FIT = new Set<View>(['pom', 'bet', 'blow', 'after'])
/** La lumière derrière la tête de Pom, et l'ombre au pied de l'écran, selon l'heure. */
const HALO: Record<Part, [string, number]> = { morning: ['255,238,204', 0.95], day: ['255,252,238', 0.8], evening: ['255,206,150', 0.62], night: ['186,196,255', 0.32] }
const PIED: Record<Part, string> = { morning: '#3f5627', day: '#3e5a28', evening: '#3d3420', night: '#0c1524' }
/** Où se tient Pom, en pixels : pour poser un objet dans ses mains. */
export function useSpot() { const app = document.querySelector<HTMLElement>('.app'); const w = app?.clientWidth ?? 393, h = app?.clientHeight ?? 852; const [floor, roof] = useStage((s) => s.fits.flow); return { x: w / 2, ...fit(w, h, floor || h * 0.7, roof) } }
export function useBox<T extends HTMLElement>() { const r = useRef<T>(null); const [b, set] = useState({ w: 393, h: 852 }); useLayoutEffect(() => { const e = r.current!; const f = () => set({ w: e.clientWidth || 393, h: e.clientHeight || 852 }); f(); const o = new ResizeObserver(f); o.observe(e); return () => o.disconnect() }, []); return [r, b] as const }
/** Rien ne se montre à moitié : on attend le paysage de l'heure, Pom et la police des titres. */
export const eveil = (part: Part) => Promise.race([Promise.all([new Promise<void>((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(); i.src = `${base}art/monde-${part}.webp` }), load(), document.fonts?.load('380 40px "Newsreader Variable"'), document.fonts?.load('italic 380 40px "Newsreader Variable"')]), new Promise((ok) => setTimeout(ok, 8000))]).catch(() => {})
/** Un paysage : son aperçu flou d'abord, puis l'image, qui se précise par-dessus. */
function Vue({ part }: { part: Part }) { const [la, setLa] = useState(0); useEffect(() => { if (la !== 1) return; const i = setTimeout(() => setLa(2), 900); return () => clearTimeout(i) }, [la]); return <>{la < 2 && <i aria-hidden className="absolute inset-0 blur-[9px]" style={{ background: `url(${apercus[part]}) 0 0/100% 100%` }} />}<img src={`${base}art/monde-${part}.webp`} alt="" draggable={false} ref={(e) => { if (e?.complete && e.naturalWidth) setLa((x) => x || 1) }} onLoad={() => setLa((x) => x || 1)} className="absolute inset-0 h-full w-full max-w-none" style={{ opacity: la ? 1 : 0, transition: 'opacity .7s ease' }} /></> }
export function World({ calme, pret, part, wishes, proofs, size, onPom, onPlant, onPick, label, ref }: { /** une feuille est ouverte devant */ calme?: boolean; pret: boolean; part: Part; wishes: Wish[]; proofs: Proof[]; size: number; onPom: () => void; onPlant: (i: number) => void; onPick: (p: Proof | null) => void; label: string; ref?: Ref<WorldHandle> }) {
  const [box, { w, h }] = useBox<HTMLDivElement>(); const st = useStage((s) => s); const pom = useRef<PomHandle>(null), seeds = useRef<SeedsHandle>(null)
  useImperativeHandle(ref, () => ({ burst: (n, p) => { const b = pom.current?.box(); if (b) seeds.current?.burst(b, n, p) }, wish: () => { const b = pom.current?.box(); if (b) seeds.current?.wish(b) }, poke: () => pom.current?.poke(), head: () => { const b = pom.current?.box(), a = box.current!.getBoundingClientRect(); return b ? { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height * 0.38, r: b.width * 0.3 } : { x: w / 2, y: h * 0.5, r: 90 } } }))
  const night = st.night || part === 'night', P = Math.max(h, (w * 1280) / 720), k = P / 1280, hill = (h - P) / 2 + 838 * k, pw = Math.min(w * 1.12, h * 0.64), nom = Math.min(w * 0.88, h * 0.45); let cam = CAM[st.view], [px, py, ps] = POM[st.view]; ps *= nom / pw
  // quand un écran a une action en bas, Pom se tient juste au-dessus et prend la place qui reste sous le titre
  const [floor, roof] = st.fits[st.view === 'pom' || st.view === 'terre' || st.view === 'ciel' ? st.view : 'flow']; let hid = false; const sky = st.view === 'ciel' || st.view === 'aigrette'
  if (FIT.has(st.view) && floor) { const { feet, tall, hid: x } = fit(w, h, floor, roof); hid = x; py = feet / h; ps = tall / 0.815 / pw; cam = { y: Math.max(-0.24, (Math.min(feet, floor - 15) - hill) / h), z: 1, o: `50% ${hill}px` } }
  const ground = st.view === 'terre' && floor ? floor - 4 : h * 0.6; if (st.view === 'terre') { cam = { y: Math.max(-0.24, (ground - 34 - hill) / h), z: 1.16, o: `50% ${hill}px` }; py = (ground - 30) / h } const show = st.night ? 'night' : part; const mv = reduced() ? 'opacity .3s' : 'transform 1.25s cubic-bezier(.5,.02,.1,1), opacity .7s ease'
  // Pom sort de l'herbe une fois, quand tout est là
  const [naissance, setN] = useState(true); useEffect(() => { if (!pret) return; const a = setTimeout(() => { pom.current?.poke(); const b = pom.current?.box(); if (b && !reduced()) seeds.current?.burst(b, 6, 1.2) }, 420), i = setTimeout(() => setN(false), 1300); return () => { clearTimeout(a); clearTimeout(i) } }, [pret])
  const [seen, setSeen] = useState<Part[]>([show]); useEffect(() => { setSeen((s) => (s.includes(show) ? s : [...s, show])) }, [show])
  const near = st.view === 'terre'; const live = st.view === 'pom' || near; const [hc, ho] = HALO[show]; const up = sky || st.view === 'night' || st.view === 'away'
  // les deux bords de l'écran, pour que la barre d'état et celle de Safari prolongent le décor
  const oy = cam.o.endsWith('px') ? hill : (parseFloat(cam.o.split(' ')[1]) / 100) * h; const at = (y: number) => { const c = teintes[show], f = (oy + (y - cam.y * h - oy) / cam.z - ((h - P) / 2 - 760 * k)) / (2040 * k); return c[Math.max(0, Math.min(c.length - 1, Math.floor(f * c.length)))] }
  const pied = up ? at(h - 2) : PIED[show], dim = (c: string, q: number) => (st.dim ? `color-mix(in srgb, #14103a ${Math.round(st.dim * q * 100)}%, ${c})` : c); // en plein jour, le haut du ciel fonce un peu quand on y écrit en blanc
  const azur = sky && (show === 'morning' || show === 'day') ? 1 : 0; const haut = azur ? `color-mix(in srgb, #2b47b8 44%, ${at(2)})` : at(2), [bh, bb] = useBords(dim(haut, 0.95), dim(pied, 0.78))
  return (
    <><div ref={box} inert={calme} className="absolute inset-0 isolate overflow-hidden" style={{ backgroundImage: `linear-gradient(${haut},${pied})` }}>
      <div aria-hidden className="absolute inset-0 will-change-transform" style={{ transform: `translate3d(0,${cam.y * h}px,0) scale(${cam.z})`, transformOrigin: cam.o, transition: mv }}>
        {seen.map((x) => <div key={x} className="absolute" style={{ width: 720 * k, height: 2040 * k, left: (w - 720 * k) / 2, top: (h - P) / 2 - 760 * k, opacity: x === show ? 1 : 0, transition: 'opacity 1.4s ease' }}><Vue part={x} /><div className="absolute inset-x-0 top-[calc(100%-1px)] h-[17%] -scale-y-100" style={{ background: `url(${base}art/monde-${x}.webp) bottom / 100% auto no-repeat` }} /></div>)}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%]" style={{ background: `linear-gradient(180deg,transparent,${PIED[show]} 96%)`, opacity: up ? 0 : 1, transition: 'opacity .8s ease' }} />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[46%]" style={{ background: 'linear-gradient(180deg,rgba(43,71,184,.44),rgba(43,71,184,.3) 42%,rgba(43,71,184,0))', opacity: azur, transition: 'opacity .9s ease' }} />
      <div aria-hidden={!sky} inert={st.view !== 'ciel'} className="absolute inset-0" style={{ transform: `translate3d(0,${sky ? 0 : -h * 0.86}px,0)`, opacity: sky ? 1 : 0, transition: reduced() ? mv : `transform 1.25s cubic-bezier(.5,.02,.1,1), opacity ${sky ? '.5s .34s' : '.35s'} ease` }}><Aigrette list={proofs} size={size} night={night} live={sky} roof={sky && floor ? roof : 0} floor={sky ? floor : 0} mark={st.mark} burst={st.burst} onPick={onPick} /></div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[14%]" style={{ background: `linear-gradient(180deg,transparent,${at(h - 2)} 94%)`, opacity: up ? 1 : 0, transition: 'opacity .8s ease' }} />
      {wishes.slice(0, 6).map((x, i) => {
        const d = i - st.focus; const [nx, ny, nh] = NEAR[i]; const X = near ? 0.5 + d * 0.46 : nx, Y = near ? (ground - Math.min(2, Math.abs(d)) * 15) / h : ny + cam.y, big = Math.min(h * 0.4, ground - roof - 8), H = near ? (d === 0 ? big : big * 0.5) : nh * h, g = 0.4 * h; const n = x.arrived ? 4 : stageOf(x.days)
        return <button key={x.id} type="button" tabIndex={near ? 0 : -1} aria-hidden={!near} aria-label={x.text} onClick={() => onPlant(i)} className="absolute origin-bottom" style={{ left: 0, top: 0, width: g * 0.578, height: g, transform: `translate3d(${X * w - (g * 0.578) / 2}px,${Y * h - g}px,0) scale(${H / g})`, transition: mv, opacity: live && Math.abs(d) < 4 ? 1 : 0, pointerEvents: near ? 'auto' : 'none', zIndex: near ? 10 - Math.abs(d) : 1 }}><span aria-hidden className="absolute bottom-[-1.5%] left-1/2 h-[6%] w-[74%] -translate-x-1/2 rounded-full bg-[#1c3a1c]/40 blur-[5px]" /><img src={`${base}art/plant${n}.webp`} alt="" draggable={false} className="sway h-full w-full object-contain object-bottom" style={{ animationDelay: `${-i * 0.7}s`, filter: night ? 'brightness(.74) saturate(.85) hue-rotate(8deg)' : part === 'evening' ? 'brightness(.88) sepia(.14)' : undefined }} /></button>
      })}
      <div aria-hidden className="pointer-events-none absolute rounded-full" style={{ zIndex: 11, left: 0, top: 0, width: pw, height: pw, transform: `translate3d(${px * w - pw / 2}px,${py * h - pw * 0.905}px,0) scale(${ps})`, transformOrigin: '50% 90.5%', transition: mv, opacity: up || near || hid || !pret ? 0 : 1 }}><span className="absolute rounded-full" style={{ left: '-18%', top: '-30%', width: '136%', height: '136%', background: `radial-gradient(closest-side,rgba(${hc},${ho}),rgba(${hc},${ho * 0.42}) 42%,rgba(${hc},${ho * 0.1}) 70%,transparent)` }} /></div>
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ zIndex: 11, background: 'linear-gradient(180deg,rgba(20,16,58,.95),rgba(20,16,58,.78))', opacity: st.dim, transition: 'opacity .9s ease' }} />
      <div aria-hidden className="pointer-events-none absolute rounded-full" style={{ zIndex: 11, left: px * w - nom * 0.95, top: py * h - nom * 1.42, width: nom * 1.9, height: nom * 1.9, background: 'radial-gradient(closest-side,rgba(255,214,140,.5),rgba(255,190,120,.16) 52%,transparent)', opacity: st.dim > 0 && st.view === 'listen' ? 1 : 0, transition: 'opacity 1.2s ease' }} />
      <button type="button" aria-label={label} tabIndex={st.view === 'pom' ? 0 : -1} aria-hidden={st.view !== 'pom'} onClick={onPom} className="absolute rounded-full" style={{ left: 0, top: 0, width: pw, height: pw, transform: `translate3d(${px * w - pw / 2}px,${py * h - pw * 0.905}px,0) scale(${pret ? ps : ps * 0.7})`, transformOrigin: '50% 90.5%', transition: naissance ? 'transform 1.1s cubic-bezier(.3,1.45,.45,1), opacity .5s ease' : mv, opacity: up || hid || !pret ? 0 : 1, pointerEvents: st.view === 'pom' ? 'auto' : 'none', zIndex: 12 }}>
        <Pom ref={pom} mood={st.mood} puff={st.puff} gone={st.gone} wind={st.wind} breath={st.breath} night={night} follow={st.follow} zoom={ps} shadow className="w-full" />
      </button>
      <div className="pointer-events-none absolute inset-0" style={{ zIndex: 15 }}><Seeds ref={seeds} cam={cam.y * h} ambient={st.dim > 0.5 ? 0.12 : 0.28} /></div>
    </div>
      <i aria-hidden className="bord pointer-events-none fixed inset-x-0 top-0 h-3" style={{ zIndex: 60, background: bh, maskImage: 'linear-gradient(#000,transparent)', WebkitMaskImage: 'linear-gradient(#000,transparent)', transition: 'background-color .9s ease' }} />
      <i aria-hidden className="bord pointer-events-none fixed inset-x-0 bottom-0 h-3" style={{ zIndex: 60, background: bb, maskImage: 'linear-gradient(transparent,#000)', WebkitMaskImage: 'linear-gradient(transparent,#000)', transition: 'background-color .9s ease' }} /></>
  )
}
