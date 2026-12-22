import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import type { Ask } from '../brain/brain'
import type { WorldHandle } from './World'
import { DICT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { buzz } from '../lib/native'
import { pop } from '../lib/sfx'
import type { Sign, Theme } from '../story/types'
import { X } from './Icons'

export const base = import.meta.env.BASE_URL
export const useT = () => DICT[useStore((s) => s.lang)]
export const useLocale = () => (useStore((s) => s.lang) === 'fr' ? 'fr-FR' : 'en-US')
export type Tab = 'terre' | 'pom' | 'ciel'
export type Over = { k: 'wish'; id: string } | { k: 'newWish' } | { k: 'arrived'; id: string } | { k: 'proof'; q?: string } | { k: 'read'; id: string } | { k: 'book' } | { k: 'fear'; text?: string } | { k: 'cloud'; id: string } | { k: 'ask'; ask: Ask; then?: boolean } | { k: 'pick'; what: 'sign' | 'step' } | { k: 'you' } | { k: 'pom' } | { k: 'settings' } | { k: 'plus' } | { k: 'share'; what: 'wish' | 'lock'; id?: string } | { k: 'record' }
export type Flow = { k: 'minute' } | { k: 'night'; again?: boolean } | { k: 'doubt' } | { k: 'ring' } | { k: 'seen' } | { k: 'did' } | { k: 'plant'; text: string; theme: Theme }
type Nav = { open: (o: Over) => void; swap: (o: Over) => void; close: () => void; tab: (t: Tab) => void; flow: (f: Flow | null) => void; toast: (msg: string, undo?: () => void) => void; world: RefObject<WorldHandle | null> }
export const NavCtx = createContext<Nav>(null!)
export const useNav = () => useContext(NavCtx)
/** Un toucher : petite vibration, petit son si demandé, puis l'action. */
export const tap = (f: () => void, h: Parameters<typeof buzz>[0] = 'tap', snd = false) => () => { buzz(h); if (snd) pop(); f() }

export function Btn({ children, onClick, kind = 'sun', disabled, className = '', label }: { children: ReactNode; onClick: () => void; kind?: 'sun' | 'soft' | 'plain' | 'glass'; disabled?: boolean; className?: string; label?: string }) {
  return <button type="button" disabled={disabled} aria-label={label} onClick={tap(onClick, 'light')} className={`btn btn-${kind} press ${className}`}>{children}</button>
}
export function Round({ children, onClick, label, glass, className = '', size = 44, style }: { children: ReactNode; onClick: () => void; label: string; glass?: boolean; className?: string; size?: number; style?: CSSProperties }) {
  return <button type="button" aria-label={label} onClick={tap(onClick)} style={{ width: size, height: size, ...style }} className={`press grid shrink-0 place-items-center rounded-full ${glass ? 'glass' : 'bg-fill'} ${className}`}>{children}</button>
}
/** Le focus va au titre quand l'écran s'ouvre, puis revient au bouton d'origine. */
export function useFocusTitle<T extends HTMLElement>(dep?: unknown) {
  const r = useRef<T>(null); const from = useRef<Element | null>(null)
  useEffect(() => { from.current = document.activeElement; return () => { (from.current as HTMLElement | null)?.focus?.({ preventScroll: true }) } }, [])
  useEffect(() => { r.current?.focus({ preventScroll: true }) }, [dep]); return r
}
/** Feuille iOS : poignée, glisser pour fermer, bouton Fermer, contenu qui défile, bas d'écran fixe. */
export function Sheet({ title, onClose, children, foot, tall, hideTitle, sub }: { title: string; onClose: () => void; children: ReactNode; foot?: ReactNode; tall?: boolean; hideTitle?: boolean; sub?: string }) {
  const id = useId(); const h = useFocusTitle<HTMLHeadingElement>(); const box = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null); const [y, setY] = useState(0); const [out, setOut] = useState(false); const t = useT(); const d = useRef<{ y: number; t: number; on: boolean } | null>(null)
  const leave = () => { if (out) return; setOut(true); setTimeout(onClose, 260) }
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') leave() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) })
  const start = (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest('button,input,textarea,a,[data-nodrag]')) return; if (body.current?.contains(e.target as Node) && body.current.scrollTop > 0) return; d.current = { y: e.clientY, t: performance.now(), on: !body.current?.contains(e.target as Node) } }
  const move = (e: React.PointerEvent) => { const s = d.current; if (!s) return; const dy = e.clientY - s.y; if (!s.on) { if (dy > 10 && (body.current?.scrollTop ?? 0) <= 0) { s.on = true; s.y = e.clientY } else if (dy < -4) d.current = null; return } setY(Math.max(0, dy)); if (dy > 4) (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId) }
  const end = () => { const s = d.current; d.current = null; if (!s) return; const v = y / Math.max(1, performance.now() - s.t); if (y > 130 || (y > 40 && v > 0.55)) { buzz('light'); leave() } else setY(0) }
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end" role="dialog" aria-modal="true" aria-labelledby={id}>
      <div className="fade absolute inset-0 bg-[#120d2a]/45" style={{ opacity: out ? 0 : Math.max(0.2, 1 - y / 500), transition: 'opacity .26s' }} onClick={leave} aria-hidden />
      <div ref={box} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} className="relative flex flex-col overflow-hidden rounded-t-[34px] bg-ground" style={{ maxHeight: 'calc(100% - var(--st) - 12px)', height: tall ? 'calc(100% - var(--st) - 12px)' : undefined, transform: out ? 'translateY(105%)' : `translateY(${y}px)`, transition: d.current?.on ? 'none' : 'transform .3s var(--out)', animation: 'sheet .42s var(--out)', marginBottom: 'var(--kb)' }}>
        <div className="shrink-0 px-5 pt-2.5 pb-1" style={{ touchAction: 'none' }}>
          <div aria-hidden className="mx-auto mb-2 h-[5px] w-9 rounded-full bg-ink/20" />
          <div className="flex min-h-11 items-start gap-3"><div className="min-w-0 flex-1 pt-1.5"><h2 ref={h} id={id} tabIndex={-1} className={hideTitle ? 'sr-only' : 'h2'}>{title}</h2>{sub && !hideTitle && <p className="mt-1 text-[.9375rem] leading-snug text-ink2">{sub}</p>}</div><Round label={t.close} onClick={leave} size={38} className="mt-0.5 text-ink2"><X size={19} /></Round></div>
        </div>
        <div ref={body} className="scroll min-h-0 flex-1 px-5 pt-2" style={{ paddingBottom: foot ? 12 : 'calc(var(--sb) + 24px)' }}>{children}</div>
        {foot && <div className="shrink-0 px-5 pt-2" style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 6px)' }}>{foot}</div>}
      </div>
    </div>
  )
}
export function Switch({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={tap(() => set(!on), 'light')} className="relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200" style={{ background: on ? '#4f9e57' : 'color-mix(in srgb, var(--ink) 18%, transparent)' }}><span className="absolute top-[2px] left-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-md transition-transform duration-200" style={{ transform: on ? 'translateX(20px)' : 'none' }} /></button>
}
/** Hauteur du clavier : les feuilles se calent au-dessus. */
export function useKeyboard() {
  useLayoutEffect(() => { const v = window.visualViewport; if (!v) return; const f = () => document.documentElement.style.setProperty('--kb', `${Math.max(0, window.innerHeight - v.height - v.offsetTop)}px`); v.addEventListener('resize', f); v.addEventListener('scroll', f); return () => { v.removeEventListener('resize', f); v.removeEventListener('scroll', f) } }, [])
}
export const TINT: Record<Theme, [string, string]> = { work: ['#f7dcbc', '#eebd8d'], love: ['#ffdcd5', '#ffb3a6'], money: ['#fff0bd', '#ffd668'], self: ['#def0d6', '#a9d3a0'], home: ['#fbead0', '#f0c890'], travel: ['#dbe8ff', '#a6c4f8'] }
export const ThemeIcon = ({ th, size = 48, className = '' }: { th: Theme; size?: number; className?: string }) => <img src={`${base}art/th-${th}.webp`} alt="" width={size} height={size} draggable={false} className={className} />
export const SignIcon = ({ k, size = 64, className = '' }: { k: Sign; size?: number; className?: string }) => <img src={`${base}art/s-${k}.webp`} alt="" width={size} height={size} draggable={false} className={className} />
export const Art = ({ k, className = '' }: { k: string; className?: string }) => <img src={`${base}art/e-${k}.webp`} alt="" draggable={false} className={className} />
export const Pose = ({ n, className = '', alt = '' }: { n: 'calm' | 'wave' | 'joy'; className?: string; alt?: string }) => <img src={`${base}pom/${n}.webp`} alt={alt} draggable={false} className={className} />
export const Plant = ({ stage, className = '' }: { stage: number; className?: string }) => <img src={`${base}art/plant${stage}.webp`} alt="" draggable={false} className={className} />

/** Un choix à toucher, une ligne ou plusieurs. */
export function Chip({ on, children, onClick, className = '' }: { on?: boolean; children: ReactNode; onClick: () => void; className?: string }) { return <button type="button" aria-pressed={on} onClick={tap(onClick, 'light')} className={`press min-h-11 rounded-full px-4 py-2 text-left text-[1rem] leading-tight font-bold ${className}`} style={{ background: on ? '#ffc531' : 'var(--card)', color: on ? '#3a2300' : 'var(--ink)', boxShadow: on ? 'none' : 'var(--shadow)' }}>{children}</button> }
/** Les dates en toutes lettres, avec l'article en français : « le 3 décembre ». */
export const useDate = () => { const loc = useLocale(), fr = loc === 'fr-FR'; return (k: string, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) => { const [y, m, d] = k.split('-').map(Number); const x = new Date(y, m - 1, d).toLocaleDateString(loc, o); return fr ? `le ${x}` : `on ${x}` } }
/** « garde-le » ne se coupe pas au trait d'union. */
/** 60 % en français, 60% en anglais. */
export const usePct = () => { const l = useLocale(); return (n: number) => new Intl.NumberFormat(l, { style: 'percent' }).format(n / 100) }
export const nb = (s: string) => s.replace(/-(?=(le|la|les|toi|moi|nous|vous|ce|tu|il|elle|là|ci|un)\b)/g, '\u2011').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
