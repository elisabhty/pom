// Un seul décor, un seul Pom, pour toute l'appli. Les écrans déplacent la caméra, ils ne changent pas d'endroit.
import { useLayoutEffect, useSyncExternalStore, type RefObject } from 'react'
import type { Mood } from './Pom'
/** « ciel » : l'onglet des preuves ; « aigrette » : la même vue au milieu d'un parcours. */
export type View = 'pom' | 'terre' | 'ciel' | 'aigrette' | 'bet' | 'listen' | 'blow' | 'after' | 'night' | 'away'
/** Quatre places gardées en mémoire : l'accueil, les vœux, les preuves, et le parcours en cours. */
export type Zone = 'pom' | 'terre' | 'ciel' | 'flow'
export const setFit = (z: Zone, floor: number, roof: number) => { const a = s.fits[z]; if (a[0] !== floor || a[1] !== roof) stage({ fits: { ...s.fits, [z]: [floor, roof] } }) }
export type Stage = { view: View; mood: Mood; puff: number; gone: number; wind: number; breath: number | null; dim: number; night: boolean; focus: number; mark: string | null; follow: boolean; burst: number; fits: Record<Zone, readonly [floor: number, roof: number]>; tip: number }
const base: Stage = { view: 'pom', mood: 'calm', puff: 0.7, gone: 0, wind: 0, breath: null, dim: 0, night: false, focus: 0, mark: null, follow: true, burst: 0, fits: { pom: [0, 0], terre: [0, 0], ciel: [0, 0], flow: [0, 0] }, tip: 130 }
let s = base; const subs = new Set<() => void>()
export const stage = (p: Partial<Stage>) => { let ch = false; for (const k in p) if (p[k as keyof Stage] !== s[k as keyof Stage]) ch = true; if (!ch) return; s = { ...s, ...p }; subs.forEach((f) => f()) }
export const stageNow = () => s
export const useStage = <T,>(f: (s: Stage) => T): T => useSyncExternalStore((g) => { subs.add(g); return () => { subs.delete(g) } }, () => f(s), () => f(s))
/** Place de Pom : debout au-dessus de la carte, la tête sous le titre. Quand il n'y a plus la place, il passe la tête derrière la carte ; quand il n'y a plus rien, il s'efface. */
export const fit = (w: number, h: number, floor: number, roof: number) => { const feet = floor - 18, room = feet - roof - 8; if (room < Math.max(104, h * 0.15)) { const tall = Math.min(h * 0.3, Math.max(84, (floor - roof - 4) / 0.64)); return { feet: floor - (floor - roof - 4) + tall, tall, hid: floor - roof < 72 } } return { feet, tall: Math.min(h * 0.49, room, w * 0.9), hid: false } }
/** Un écran avec un titre en haut et une carte en bas : Pom prend la place qui reste entre les deux. */
export function useFit(card: RefObject<HTMLElement | null>, head: RefObject<HTMLElement | null>, dep?: unknown, zone: Zone = 'flow') {
  useLayoutEffect(() => { const c = card.current, h = head.current; const app = document.querySelector('.app'); if (!c || !h || !app) return; const f = () => setFit(zone, top(c, app), top(h, app) + h.offsetHeight + 4); f(); const o = new ResizeObserver(f); o.observe(c); o.observe(h); o.observe(app); const k = () => requestAnimationFrame(f); window.visualViewport?.addEventListener('resize', k); return () => { o.disconnect(); window.visualViewport?.removeEventListener('resize', k) } }, [dep]) // eslint-disable-line
}
/** Position sans tenir compte des animations d'entrée. */
function top(e: HTMLElement, app: Element) { let y = 0, n: HTMLElement | null = e; while (n && n !== app) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null } return y }
