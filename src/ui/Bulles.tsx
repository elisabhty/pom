// Des vœux dans des bulles, autour de la tête de Pom. On en touche une, elle éclate, et le vœu s'écrit dans le ciel.
import { useState, type ReactNode } from 'react'
import { buzz } from '../lib/native'
import { pop } from '../lib/sfx'
import { base, tap, useSortie } from './kit'
import { reduced } from './Pom'
import { useSpot } from './World'
const ANGLE = [122, 58, 164, 16, 208, -28]
/** Taille d'une bulle selon la place : jamais trop petite pour un doigt. */
export const grain = (w: number, h: number) => Math.round(Math.max(76, Math.min(w * 0.252, h * 0.148, 116)))
export function Bulles<K extends string>({ items, onPick, label }: { items: { k: K; label: string; art: ReactNode }[]; onPick: (k: K) => void; label: string }) {
  const p = useSpot(); const app = document.querySelector<HTMLElement>('.app'); const w = app?.clientWidth ?? 393, h = app?.clientHeight ?? 852, z = grain(w, h); const cy = p.feet - p.tall * 0.645, R = p.tall * 0.36, rx = Math.min(w / 2 - z / 2 - 8, R + z * 0.62), ry = R + z * 0.5; const [hit, setHit] = useState<K | null>(null)
  const pick = (k: K) => { if (hit) return; setHit(k); buzz('medium'); pop(620 + Math.random() * 120); setTimeout(() => onPick(k), reduced() ? 0 : 330) }
  const ref = useSortie<HTMLDivElement>(); return <div ref={ref} data-fixe={hit ? '' : undefined} role="group" aria-label={label} className="absolute inset-0">{items.map((x, i) => { const a = (ANGLE[i % 6] * Math.PI) / 180, X = p.x + Math.cos(a) * rx, Y = cy - Math.sin(a) * ry, me = hit === x.k; return (
    <button key={x.k} type="button" onClick={tap(() => pick(x.k), 'tap')} className="absolute" style={{ left: X - z / 2, top: Y - z / 2, width: z, height: z, animation: `pop .7s ${0.25 + i * 0.075}s var(--spring) backwards`, transition: 'opacity .35s, transform .5s var(--out)', ...(hit && !me ? { opacity: 0, transform: `translate(${Math.cos(a) * 40}px,${-Math.sin(a) * 40}px)`, animation: 'none' } : {}) }}>
      <span className="press flotte block h-full w-full" style={{ animationDelay: `${-i * 1.3}s`, animationDuration: `${4.6 + (i % 3) * 0.9}s` }}>
        <span aria-hidden className="absolute inset-[3%] rounded-full" style={{ background: 'radial-gradient(circle at 50% 82%,var(--bulle),transparent 60%)', ...(me ? { opacity: 0 } : {}) }} />
        <span className="absolute inset-0 grid place-items-center pb-[17%]" style={me ? { animation: 'fade .3s reverse both' } : undefined}><span className="block w-[50%] drop-shadow-[0_6px_7px_rgba(50,30,90,.28)]">{x.art}</span></span>
        <img src={`${base}art/bulle.webp`} alt="" draggable={false} className="absolute inset-[-3%] h-[106%] w-[106%] max-w-none" style={me ? { animation: 'eclate .3s ease-out both' } : undefined} />
        <span className="absolute inset-x-0 bottom-[15%] text-center text-[.84375rem] leading-none font-extrabold tracking-[-.01em]" style={me ? { opacity: 0 } : undefined}>{x.label}</span>
      </span>
    </button>) })}</div>
}
