import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref, type RefObject } from 'react'
import type { Ask } from '../brain/brain'
import type { WorldHandle } from './World'
import { DICT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { buzz } from '../lib/native'
import { pop } from '../lib/sfx'
import type { Hear, Sign, Theme } from '../story/types'
import type { Topic } from '../story/topics'
import { X } from './Icons'
import { useBord } from './bord'
import { reduced } from './Pom'

export const base = import.meta.env.BASE_URL
export const useT = () => DICT[useStore((s) => s.lang)]
export const useLocale = () => (useStore((s) => s.lang) === 'fr' ? 'fr-FR' : 'en-US')
export type Tab = 'terre' | 'pom' | 'ciel'
export type Over = { k: 'wish'; id: string } | { k: 'arrived'; id: string } | { k: 'proof'; q?: string } | { k: 'read'; id: string } | { k: 'book' } | { k: 'fear'; text?: string } | { k: 'cloud'; id: string } | { k: 'ask'; ask: Ask; then?: boolean } | { k: 'pick'; what: 'sign' | 'step' } | { k: 'you' } | { k: 'pom' } | { k: 'settings' } | { k: 'pebble' } | { k: 'wipe' } | { k: 'plus' } | { k: 'share'; what: 'wish' | 'lock' | 'seen'; id?: string } | { k: 'record' } | { k: 'topic'; id: string } | { k: 'when' } | { k: 'clin' } | { k: 'soir' } | { k: 'legal'; what: 'privacy' | 'terms' } | { k: 'help' }
export type Flow = { k: 'wish' } | { k: 'minute'; short?: boolean } | { k: 'night'; again?: boolean; only?: boolean } | { k: 'doubt' } | { k: 'ring' } | { k: 'seen' } | { k: 'did' } | { k: 'plant'; text: string; theme: Theme; topic?: Topic | null }
type Nav = { open: (o: Over) => void; swap: (o: Over) => void; close: () => void; tab: (t: Tab) => void; flow: (f: Flow | null) => void; toast: (msg: string, undo?: () => void, label?: string, haut?: boolean) => void; world: RefObject<WorldHandle | null> }
export const NavCtx = createContext<Nav>(null!)
export const useNav = () => useContext(NavCtx)
/** Vrai quand la feuille est en train de s'en aller : elle redescend avant de disparaître, même fermée par un choix. */
export const Sort = createContext(false)
let fini = false
/** La feuille a déjà joué sa sortie : on peut l'enlever tout de suite. */
export const dejaParti = () => fini
export const ferme = (f: () => void) => { fini = true; f(); fini = false }
/** Un toucher : petite vibration, petit son si demandé, puis l'action. */
export const tap = (f: () => void, h: Parameters<typeof buzz>[0] = 'tap', snd = false) => () => { buzz(h); if (snd) pop(); f() }

export function Btn({ children, onClick, kind = 'sun', disabled, className = '', label, style }: { children: ReactNode; onClick: () => void; kind?: 'sun' | 'soft' | 'plain' | 'glass'; disabled?: boolean; className?: string; label?: string; style?: CSSProperties }) {
  return <button type="button" disabled={disabled} aria-label={label} style={style} onClick={tap(onClick, 'light')} className={`btn ${kind === 'glass' ? 'glass nacre' : `btn-${kind}`} press ${className}`}>{children}</button>
}
export function Round({ children, onClick, label, glass, className = '', size = 46, style }: { children: ReactNode; onClick: () => void; label: string; glass?: boolean; className?: string; size?: number; style?: CSSProperties }) {
  return <button type="button" aria-label={label} onClick={tap(onClick)} style={{ width: size, height: size, ...style }} className={`press grid shrink-0 place-items-center rounded-full ${glass ? 'glass' : 'bg-fill'} ${className}`}>{children}</button>
}
/** Ce qui s'en va ne disparaît pas d'un coup : une copie s'élève (ou s'enfonce) et se dissout pendant que la suite arrive. */
let parti = -999
/** Un parcours s'ouvre par-dessus l'accueil : ses mots laissent d'abord partir ceux d'avant. */
export const depart = () => { parti = performance.now() }
const vivants = new Set<HTMLElement>(); let lot: Map<HTMLElement, DOMRect> | null = null
export function useSortie<T extends HTMLElement>(how: 'monte' | 'sombre' = 'monte') {
  const r = useRef<T>(null); useLayoutEffect(() => { const e = r.current; if (!e) return; if (performance.now() - parti < 90) e.style.setProperty('--apres', '.17s'); vivants.add(e); return () => { vivants.delete(e) } }, []) // la suite laisse partir ce qui était là
  useLayoutEffect(() => { const e = r.current; return () => {
    // le premier qui part mesure tout le monde, avant que la page ne se resserre
    if (!lot) { lot = new Map([...vivants].map((x) => [x, x.getBoundingClientRect()])); queueMicrotask(() => { lot = null }) }
    const app = document.querySelector<HTMLElement>('.app'); if (!e?.isConnected || !app || reduced() || document.hidden || e.closest('[data-fixe]')) return; const a = app.getBoundingClientRect(), b = lot.get(e) ?? e.getBoundingClientRect(), s = getComputedStyle(e); if (!b.width || b.bottom < a.top || b.top > a.bottom) return; let o = 1; for (let n: HTMLElement | null = e; n && n !== app; n = n.parentElement) { const c = getComputedStyle(n); if (c.visibility === 'hidden') return; o *= Number(c.opacity) } if (o < 0.15) return
    const c = e.cloneNode(true) as HTMLElement; c.setAttribute('aria-hidden', 'true'); c.removeAttribute('tabindex'); c.inert = true; [c, ...c.querySelectorAll<HTMLElement>('*')].forEach((x) => { x.style.animation = 'none' })
    Object.assign(c.style, { position: 'absolute', left: `${b.left - a.left}px`, top: `${b.top - a.top}px`, width: `${b.width}px`, maxWidth: 'none', margin: '0', color: s.color, textAlign: s.textAlign, textShadow: s.textShadow, pointerEvents: 'none', zIndex: '35', opacity: String(o), animation: `${how} .26s cubic-bezier(.3,.3,.5,1) forwards` }); app.append(c); parti = performance.now(); setTimeout(() => c.remove(), 280)
  } }, []); return r
}
/** Un morceau d'écran qui s'enfonce dans l'herbe quand il n'a plus lieu d'être. */
export const Fuite = ({ children, className }: { children: ReactNode; className?: string }) => <div ref={useSortie<HTMLDivElement>('sombre')} className={className}>{children}</div>
/** Le sous-titre d'un écran : il arrive juste après la phrase, et repart avec elle. */
export const Sous = ({ children, className = '', delay = 0.3 }: { children: ReactNode; className?: string; delay?: number }) => <p ref={useSortie<HTMLParagraphElement>()} className={`rise ${className}`} style={{ animationDelay: `calc(${delay}s + var(--apres, 0s))` }}>{children}</p>
/** Une phrase qui se dit : les mots arrivent l'un après l'autre. « mine » : les mots de la personne, en italique. */
export function Say({ text, className = 'h1', delay = 0, step = 0.045, tag: T = 'h1', mine, ref }: { text: string; className?: string; delay?: number; step?: number; tag?: 'h1' | 'p' | 'h2'; mine?: boolean; ref?: Ref<HTMLHeadingElement> }) {
  // deux phrases courtes : une par ligne ; une longue : un corps plus petit
  const x = nb(text), ph = x.split(/(?<=[.!?…]) +/), l = ph.length > 1 && ph.length < 4 && ph.every((p) => p.length < 27) ? ph : [x]; let n = 0; const long = x.length > 44
  const own = useSortie<HTMLHeadingElement>(); return <T ref={(e: HTMLHeadingElement | null) => { own.current = e; if (typeof ref === 'function') ref(e); else if (ref) (ref as RefObject<HTMLHeadingElement | null>).current = e }} tabIndex={T === 'p' ? undefined : -1} aria-label={T === 'p' ? undefined : text} className={`${className} ${mine ? 'mots' : ''}`} style={long ? { fontSize: 'clamp(1.6rem,7.3cqw,2.1rem)', lineHeight: 1.12 } : undefined}>{T === 'p' && <span className="sr-only">{text}</span>}{l.map((q, j) => <span key={j} aria-hidden className={l.length > 1 ? 'block' : undefined}>{q.split(' ').map((y, i, a) => <span key={i}><span className="mot" style={{ animationDelay: `calc(${(delay + n++ * step).toFixed(3)}s + var(--apres, 0s))` }}>{y}</span>{i < a.length - 1 ? ' ' : ''}</span>)}</span>)}</T>
}
/** Le bas d'un écran : une action, posée sur l'herbe. */
let bas = { y: 0, t: -999 }
export function Foot({ children, className = '', style, ref }: { children: ReactNode; className?: string; style?: CSSProperties; ref?: Ref<HTMLDivElement> }) {
  // d'un écran à l'autre, le bouton glisse à sa nouvelle place au lieu d'y sauter
  const r = useRef<HTMLDivElement>(null); const top = (e: HTMLElement) => { let y = 0; for (let n: HTMLElement | null = e; n && !n.classList.contains('app'); n = n.offsetParent as HTMLElement | null) y += n.offsetTop; return y }
  useLayoutEffect(() => { const b = r.current?.querySelector<HTMLElement>(':scope > .btn, :scope > div:not(.glass) > .btn'); const y = b ? top(b) : 0; if (b && bas.y && performance.now() - bas.t < 90 && Math.abs(y - bas.y) > 2 && Math.abs(y - bas.y) < 90 && !reduced()) b.animate([{ translate: `0 ${bas.y - y}px` }, { translate: '0 0' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' }); bas.y = y; return () => { bas.t = performance.now() } })
  return <div ref={(e) => { r.current = e; if (typeof ref === 'function') ref(e); else if (ref) (ref as RefObject<HTMLDivElement | null>).current = e }} className={`absolute inset-x-0 bottom-0 px-6 ${className}`} style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 12px)', ...style }}>{children}</div>
}
/** La capsule posée au-dessus de la barre : l'objet du moment, une ligne, un geste. */
export function Capsule({ art, t, s, onClick, children, label, nacre, className = '' }: { className?: string; nacre?: boolean; art?: ReactNode; t: ReactNode; s?: ReactNode; onClick?: () => void; children?: ReactNode; label?: string }) {
  const c = <>{art && <span className="grid h-[54px] w-[54px] shrink-0 place-items-center">{art}</span>}<span className="min-w-0 flex-1"><span className="block text-[1.0625rem] leading-[1.22] font-extrabold tracking-[-.014em] text-balance">{t}</span>{s && <span className="mt-0.5 block text-[.9375rem] leading-[1.25] opacity-80">{s}</span>}</span></>
  return <div className={`glass ${nacre ? 'nacre' : ''} ${className} flex items-center gap-2 rounded-[36px] p-2.5 ${art ? '' : 'pl-6'}`}>{onClick ? <button type="button" aria-label={label} onClick={tap(onClick, 'light')} className="press flex min-h-[54px] min-w-0 flex-1 items-center gap-3 text-left">{c}</button> : <div className="flex min-h-[54px] min-w-0 flex-1 items-center gap-3">{c}</div>}{children}</div>
}
/** Le bouton rond et plein d'une capsule. « dup » : la capsule entière fait déjà la même chose, VoiceOver n'en lit qu'un. */
export const Go = ({ children, onClick, label, quiet, dup }: { children: ReactNode; onClick: () => void; label: string; quiet?: boolean; dup?: boolean }) => <button type="button" aria-label={label} aria-hidden={dup || undefined} tabIndex={dup ? -1 : undefined} onClick={tap(onClick, 'light')} className={`press grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full ${quiet ? 'bg-ink/8' : 'btn-sun'}`}>{children}</button>
/** Le focus va au titre quand l'écran s'ouvre, puis revient au bouton d'origine. */
export function useFocusTitle<T extends HTMLElement>(dep?: unknown) {
  const r = useRef<T>(null); const from = useRef<Element | null>(null)
  useEffect(() => { from.current = document.activeElement; return () => { (from.current as HTMLElement | null)?.focus?.({ preventScroll: true }) } }, [])
  useEffect(() => { r.current?.focus({ preventScroll: true }) }, [dep]); return r
}
/** Ce qui défile se fond, en haut comme en bas, au lieu d'être coupé net. Rien à défiler : aucun masque, et le verre garde son flou. */
export function useFondu(r: RefObject<HTMLElement | null>) {
  useEffect(() => { const b = r.current; if (!b) return; const f = () => { b.classList.toggle('fondu', b.scrollHeight > b.clientHeight + 1); b.style.setProperty('--h', String(Math.min(1, b.scrollTop / 24))); b.style.setProperty('--b', String(Math.min(1, Math.max(0, b.scrollHeight - b.clientHeight - b.scrollTop) / 24))) }; f(); b.addEventListener('scroll', f, { passive: true }); const o = new ResizeObserver(f); o.observe(b); [...b.children].forEach((c) => o.observe(c)); return () => { b.removeEventListener('scroll', f); o.disconnect() } }, []) // eslint-disable-line
}
/** Feuille iOS : elle flotte au-dessus du décor ; grande, elle va d'un bord à l'autre. Poignée, glisser pour fermer, bas d'écran fixe. */
export function Sheet({ title, onClose, children, foot, tall, hideTitle, sub, act }: { title: string; onClose: () => void; children: ReactNode; foot?: ReactNode; tall?: boolean; hideTitle?: boolean; sub?: string; act?: ReactNode }) {
  const id = useId(); const h = useFocusTitle<HTMLHeadingElement>(); const box = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null); const [y, setY] = useState(0); const [out, setOut] = useState(false); const t = useT(); const d = useRef<{ y: number; t: number; on: boolean } | null>(null)
  useBord({ voile: out ? 0 : 0.42, bas: tall && !out ? 'var(--washend)' : undefined })
  const leave = () => { if (out) return; setOut(true); setTimeout(() => ferme(onClose), 300) }; useFondu(body); const va = useContext(Sort); useEffect(() => { if (va) setOut(true) }, [va])
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') leave() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) })
  const start = (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest('button,input,textarea,a,[data-nodrag]')) return; if (body.current?.contains(e.target as Node) && body.current.scrollTop > 0) return; d.current = { y: e.clientY, t: performance.now(), on: !body.current?.contains(e.target as Node) } }
  const move = (e: React.PointerEvent) => { const s = d.current; if (!s) return; const dy = e.clientY - s.y; if (!s.on) { if (dy > 10 && (body.current?.scrollTop ?? 0) <= 0) { s.on = true; s.y = e.clientY } else if (dy < -4) d.current = null; return } setY(Math.max(0, dy)); if (dy > 4) (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId) }
  const end = () => { const s = d.current; d.current = null; if (!s) return; const v = y / Math.max(1, performance.now() - s.t); if (y > 130 || (y > 40 && v > 0.55)) { buzz('light'); leave() } else setY(0) }
  return (
    <div className="dedans absolute inset-0 z-40 flex flex-col justify-end text-ink" role="dialog" aria-modal="true" aria-labelledby={id}>
      <div className="fade absolute inset-0 bg-[#120d2a]/42" style={{ opacity: out ? 0 : Math.max(0.2, 1 - y / 500), transition: 'opacity .3s' }} onClick={leave} aria-hidden />
      <div ref={box} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} className={`relative flex flex-col overflow-hidden ${tall ? 'rounded-t-[42px]' : 'mx-2 rounded-[42px]'}`} style={{ background: 'var(--wash)', maxHeight: `calc(100% - var(--st) - ${tall ? 14 : 34}px)`, height: tall ? 'calc(100% - var(--st) - 14px)' : undefined, transform: out ? 'translateY(108%)' : `translateY(${y}px)`, transition: d.current?.on ? 'none' : 'transform .36s var(--out)', animation: 'sheet .55s var(--out)', marginBottom: tall ? 'var(--kb)' : 'calc(max(var(--sb) - 12px, 8px) + var(--kb))', boxShadow: '0 -20px 60px -20px rgba(20,10,60,.4), inset 0 1px 0 var(--rim)' }}>
        <div className={`px-6 pt-2.5 pb-1 ${hideTitle ? 'pointer-events-none absolute inset-x-0 top-0 z-10' : 'shrink-0'}`} style={{ touchAction: 'none' }}>
          <div aria-hidden className="mx-auto mb-3 h-[5px] w-9 rounded-full bg-ink/18" />
          <div className="flex min-h-11 items-start gap-3"><div className="min-w-0 flex-1 pt-1"><h2 ref={h} id={id} tabIndex={-1} className={hideTitle ? 'sr-only' : 'h2'}>{nb(title)}</h2>{sub && !hideTitle && <p className="mt-2 text-[1rem] leading-[1.36] text-ink2">{nb(sub)}</p>}</div>{act}<Round label={t.close} onClick={leave} size={act ? 44 : 38} glass={hideTitle} className="pointer-events-auto -mr-1.5 text-ink2"><X size={17} /></Round></div>
        </div>
        <div ref={body} className={`scroll min-h-0 flex-1 px-6 ${hideTitle ? 'pt-10' : 'pt-3'}`} style={{ paddingBottom: foot ? 14 : 'calc(max(var(--sb), 8px) + 22px)', '--fh': hideTitle ? '70px' : '26px' } as CSSProperties}>{children}</div>
        {foot && <div className="shrink-0 px-6 pt-2" style={{ paddingBottom: tall ? 'calc(max(var(--sb), 14px) + 8px)' : 20 }}>{foot}</div>}
      </div>
    </div>
  )
}
export function Switch({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={tap(() => set(!on), 'light')} className="relative h-[28px] w-[62px] shrink-0 rounded-full transition-colors duration-300" style={{ background: on ? '#5aa364' : 'color-mix(in srgb, var(--ink) 15%, transparent)' }}><span className="absolute top-[2px] left-[2px] h-[24px] w-[38px] rounded-full bg-white transition-transform duration-300" style={{ transform: on ? 'translateX(20px)' : 'none', transitionTimingFunction: 'var(--spring)', boxShadow: '0 1px 4px rgba(20,10,50,.25)' }} /></button>
}
/** Hauteur du clavier : les feuilles se calent au-dessus. */
export function useKeyboard() {
  useLayoutEffect(() => { const v = window.visualViewport; if (!v) return; const f = () => document.documentElement.style.setProperty('--kb', `${Math.max(0, window.innerHeight - v.height - v.offsetTop)}px`); v.addEventListener('resize', f); v.addEventListener('scroll', f); return () => { v.removeEventListener('resize', f); v.removeEventListener('scroll', f) } }, [])
}
export const ThemeIcon = ({ th, size = 48, className = '' }: { th: Theme; size?: number; className?: string }) => <img src={`${base}art/th-${th}.webp`} alt="" width={size} height={size} draggable={false} className={className} />
const SUJET: Record<Topic, string> = { job: 'th-work', launch: 'th-shop', build: 'th-build', clients: 'e-stools', guide: 'th-meet', sell: 'e-tag', study: 'th-study', write: 'th-write', create: 'th-create', sound: 's-song', tell: 's-song', film: 'th-studio', audience: 'th-audience', earn: 'th-earn', save: 'th-money', meet: 'th-meet', couple: 'th-love', family: 'th-family', baby: 's-star', health: 's-warm', grief: 'th-light', buy: 'th-home', move: 's-truck', sport: 'th-sport', speak: 'th-speak', habit: 'th-days', peace: 'th-peace', trip: 'th-travel' }
/** L'objet d'un vœu : celui de son sujet, sinon celui de son thème. Un vœu fragile a un objet doux, jamais une étiquette. */
/** « x » : le vœu lui-même ; un studio ou une agence n'a pas de vitrine. */
export const TopicIcon = ({ k, th, x, size = 48, className = '' }: { k?: Topic | null; th: Theme; x?: string; size?: number; className?: string }) => <img src={`${base}art/${k === 'launch' && x && /studio|agence|agency|freelance|indépendant|cabinet|design|conseil|consult/i.test(x) ? 'th-studio' : k ? SUJET[k] : `th-${th}`}.webp`} alt="" width={size} height={size} draggable={false} className={`object-contain ${className}`} />
export const SignIcon = ({ k, size = 64, className = '' }: { k: Sign | Hear; size?: number; className?: string }) => <img src={`${base}art/s-${k}.webp`} alt="" width={size} height={size} draggable={false} className={className} />
export const Art = ({ k, className = '' }: { k: string; className?: string }) => <img src={`${base}art/e-${k}.webp`} alt="" draggable={false} className={className} />
export const Pose = ({ n, className = '', alt = '' }: { n: 'calm' | 'wave' | 'joy'; className?: string; alt?: string }) => <img src={`${base}pom/${n}.webp`} alt={alt} draggable={false} className={className} />
/** La plante en grand, cadrée sur ce qu'on en voit : une jeune pousse remplit la place autant qu'une fleur. */
export const Plant = ({ stage: g, h }: { stage: number; h: string }) => <span aria-hidden className="relative flex items-end justify-center" style={{ height: h }}><img src={`${base}art/plant${g}.webp`} alt="" draggable={false} className="pointer-events-none max-w-none" style={{ height: `calc(${h} / ${[0.39, 0.32, 0.6, 0.84, 1][g]})` }} /></span>

/** Un champ dans une feuille : ses mots, en grand et en italique. Le curseur s'y place sans faire bouger la page. */
/** Le champ grandit avec ce qu'on y écrit : rien ne passe derrière un bord. */
export function usePousse(r: RefObject<HTMLTextAreaElement | null>, v: string) { useLayoutEffect(() => { const e = r.current; if (!e) return; e.style.height = 'auto'; e.style.height = `${e.scrollHeight}px` }, [v]) } // eslint-disable-line
export function Champ({ value, onChange, placeholder, label, rows = 3, max = 160, auto, onEnter, big = true }: { value: string; onChange: (s: string) => void; placeholder: string; label: string; rows?: number; max?: number; auto?: boolean; onEnter?: () => void; big?: boolean }) {
  const r = useRef<HTMLTextAreaElement>(null); useLayoutEffect(() => { if (auto) r.current?.focus({ preventScroll: true }) }, []) // eslint-disable-line
  usePousse(r, value); return <textarea ref={r} rows={rows} value={value} onChange={(e) => onChange(e.target.value.replace(/\n/g, ' ').slice(0, max))} placeholder={placeholder} aria-label={label} enterKeyHint="done" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (onEnter) onEnter(); else e.currentTarget.blur() } }} className={`champ mots block w-full ${big ? 'text-[1.625rem] leading-[1.16]' : 'text-[1.3125rem] leading-[1.22]'}`} />
}
/** Un choix à toucher. Choisi, il s'allume. */
export const LIT = { background: 'linear-gradient(180deg,#fff,#fff5df)', color: '#261a3b', boxShadow: '0 0 0 1.5px #ffbf47, 0 10px 26px -10px rgba(255,176,46,.8)' }
export function Chip({ on, children, onClick, glass, className = '', delay }: { on?: boolean; children: ReactNode; onClick: () => void; glass?: boolean; className?: string; delay?: number }) { return <button type="button" aria-pressed={on} onClick={tap(onClick, 'light')} className={`press min-h-[46px] rounded-full px-[1.15rem] py-2 text-left text-[1rem] leading-tight font-semibold ${glass && !on ? 'glass' : ''} ${className}`} style={{ ...(on ? LIT : glass ? {} : { background: 'var(--card)', color: 'var(--ink)', boxShadow: 'var(--shadow)' }), animationDelay: delay == null ? undefined : `${delay}s` }}>{children}</button> }
/** Les dates en toutes lettres, avec l'article en français : « le 3 décembre ». */
export const useDate = () => { const loc = useLocale(), fr = loc === 'fr-FR'; return (k: string, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) => { const [y, m, d] = k.split('-').map(Number); const x = new Date(y, m - 1, d).toLocaleDateString(loc, o); return fr ? `le ${x}` : `on ${x}` } }
/** « garde-le » ne se coupe pas au trait d'union. */
/** 60 % en français, 60% en anglais. */
export const usePct = () => { const l = useLocale(); return (n: number) => new Intl.NumberFormat(l, { style: 'percent' }).format(n / 100) }
/** Le facteur de Texte plus grand, posé par App. */
export const taille = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dt')) || 1
export const nb = (s: string) => s.replace(/-(?=(le|la|les|toi|moi|nous|vous|ce|tu|il|elle|là|ci|un)\b)/g, '\u2011').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
