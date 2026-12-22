// Ce qui coince, gravé sur des galets posés dans l'herbe aux pieds de Pom.
import { base, nb, tap, useSortie } from './kit'
const DEC = [[-3, 0, -1.6], [5, 5, 1.4], [6, -1, 1.2], [-4, 4, -1.1], [-6, 1, 0.8], [3, 6, -1.5], [4, 0, -0.7], [-3, 5, 1.6]]
export function Galets<K extends string>({ items, on, onPick, label }: { items: { k: K; label: string }[]; on: K | null; onPick: (k: K) => void; label: string }) {
  const ref = useSortie<HTMLDivElement>('sombre'); return <div ref={ref} role="group" aria-label={label} className="grid grid-cols-2 gap-x-1.5 px-3" style={{ gridAutoRows: 'clamp(54px, 8.9cqh, 76px)' }}>{items.map((x, i) => { const [dx, dy, r] = DEC[i % 8], me = on === x.k; return (
    <button key={x.k} type="button" aria-pressed={me} onClick={tap(() => onPick(x.k), 'medium')} className="press relative" style={{ animation: `rise .6s ${0.5 + i * 0.045}s var(--out) backwards`, transition: 'transform .3s var(--spring)', zIndex: me ? 2 : 1 }}>
      <span className="absolute inset-0 block" style={{ transform: `translate(${dx}px,${dy}px) rotate(${r}deg) scale(${me ? 1.06 : 1})`, transition: 'transform .4s var(--spring)' }}>
        <span aria-hidden className="absolute inset-x-[7%] top-[34%] bottom-[-10%] rounded-[50%] blur-[9px]" style={{ background: me ? 'rgba(255,196,77,.95)' : 'rgba(18,34,14,.5)' }} />
        <img src={`${base}art/galet${i % 8}.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full max-w-none" style={{ objectFit: 'fill', filter: on && !me ? 'brightness(.86) saturate(.85)' : me ? 'brightness(1.05)' : undefined, transition: 'filter .35s' }} />
        <span className="absolute inset-x-[11%] inset-y-0 grid place-items-center pb-[3%] text-center text-[min(.9375rem,3.75cqw)] leading-[1.12] font-extrabold tracking-[-.012em] text-balance text-[#33264a]" style={{ textShadow: on && !me ? 'none' : '0 1px 0 rgba(255,255,255,.75)', opacity: on && !me ? 0.8 : 1, transition: 'opacity .3s' }}>{nb(x.label)}</span>
      </span>
    </button>) })}</div>
}
