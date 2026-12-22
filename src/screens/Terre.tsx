// Tes vœux : la même prairie, vue de plus près. On glisse d'une plante à l'autre.
import { useEffect, useRef } from 'react'
import { canPlant, mainWish, useStore } from '../lib/store'
import { nextStage, stageOf, STAGE_AT } from '../lib/growth.js'
import { stage, useFit, useStage } from '../ui/stage'
import { nb, Round, tap, ThemeIcon, useDate, useNav, useT } from '../ui/kit'
import { Chev, Plus } from '../ui/Icons'
import type { Part } from '../ui/Scene'
export function Terre({ part }: { part: Part }) {
  const t = useT(), nav = useNav(), date = useDate(); const st = useStore((s) => s); const list = orderWishes(st.wishes, mainWish(st)?.id); const light = part === 'night' || part === 'evening'; const add = () => nav.open(canPlant(st) ? { k: 'newWish' } : { k: 'plus' }); const box = useRef<HTMLDivElement>(null), foc = useStage((s) => s.focus), lock = useRef(0), low = useRef<HTMLDivElement>(null), head = useRef<HTMLElement>(null); useFit(low, head, list.length, 'terre')
  const on = () => { const b = box.current; if (!b || performance.now() < lock.current) return; const w = b.firstElementChild ? (b.firstElementChild as HTMLElement).offsetWidth + 12 : 1; stage({ focus: Math.max(0, Math.min(list.length - 1, Math.round(b.scrollLeft / w))) }) }
  useEffect(() => { const b = box.current; const c = b?.children[foc] as HTMLElement | undefined; if (b && c) { const x = c.offsetLeft - (b.clientWidth - c.offsetWidth) / 2; if (Math.abs(b.scrollLeft - x) > 40) { lock.current = performance.now() + 500; b.scrollTo({ left: x, behavior: 'smooth' }) } } }, [foc])
  return (
    <div className="pointer-events-none absolute inset-0">
      <header ref={head} className={`absolute inset-x-0 top-0 flex items-center justify-between px-5 ${light ? 'text-white' : 'text-[#2b1d3f]'}`} style={{ paddingTop: 'calc(var(--st) + 10px)' }}><h1 className="text-[1.625rem] leading-tight font-extrabold tracking-tight">{t.terre.t}</h1><Round glass label={t.terre.add} onClick={add} className="pointer-events-auto text-ink"><Plus size={24} /></Round></header>
      <div ref={low} className="absolute inset-x-0 bottom-0" style={{ paddingBottom: 'calc(max(var(--sb), 12px) + 74px)' }}>
        <div ref={box} onScroll={on} className="scrollx pointer-events-auto flex snap-x snap-mandatory gap-3 px-[8%] pb-1">
          {list.map((w) => { const g = w.arrived ? 4 : stageOf(w.days), nx = nextStage(w.days), from = STAGE_AT[g], k = nx ? (w.days.length - from) / (STAGE_AT[nx.stage] - from) : 1; return <button key={w.id} type="button" onClick={tap(() => nav.open({ k: 'wish', id: w.id }), 'light')} className="press flex min-h-[172px] w-[84%] shrink-0 snap-center flex-col rounded-[32px] bg-card p-5 text-left shadow-(--shadow)"><span className="flex items-center gap-1.5 text-[.9375rem] font-extrabold text-ink2"><ThemeIcon th={w.theme} size={24} />{t.theme[w.theme]}{w.id === mainWish(st)?.id && list.length > 1 && <span className="ml-auto rounded-full bg-[#ffe7a8] px-2.5 py-0.5 text-[.8125rem] text-[#5a3900]">{t.terre.main}</span>}</span><span className="story mt-2 line-clamp-3 flex-1 text-[1.5rem] leading-[1.16]">{nb(w.text)}</span><span className="mt-3 flex items-center gap-2 text-[.9375rem] font-bold text-ink2"><span className="flex-1">{w.arrived ? t.terre.came(date(w.arrived)) : `${t.stage[g]}. ${nx ? t.terre.next(nx.left, t.stage[nx.stage]) : t.terre.ripe}`}</span><Chev size={18} className="text-ink3" /></span>{!w.arrived && <span aria-hidden className="mt-2 block h-2 overflow-hidden rounded-full bg-fill"><span className="block h-full rounded-full bg-sun" style={{ width: `${Math.max(6, k * 100)}%` }} /></span>}</button> })}
          <button type="button" onClick={tap(add, 'light')} className="press flex min-h-[172px] w-[60%] shrink-0 snap-center flex-col items-center justify-center gap-2 rounded-[32px] text-[1.0625rem] font-extrabold text-ink" style={{ background: 'var(--glass)', backdropFilter: 'blur(18px)' }}><span className="grid h-12 w-12 place-items-center rounded-full bg-sun text-sunink"><Plus size={26} /></span>{t.terre.add}</button>
        </div>
      </div>
    </div>
  )
}
/** Le vœu du moment d'abord, puis ceux qui poussent, puis ceux qui sont arrivés. */
export const orderWishes = <T extends { id: string; arrived?: string }>(l: T[], main?: string) => [...l].sort((a, b) => (a.id === main ? -1 : b.id === main ? 1 : 0) || (a.arrived ? 1 : 0) - (b.arrived ? 1 : 0))
