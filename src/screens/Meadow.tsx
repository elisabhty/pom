import { canPlant, useStore, type Wish } from '../lib/store'
import { nextStage, stageOf } from '../lib/growth.js'
import { Seeds } from '../ui/Seeds'
import { Scene, type Part } from '../ui/Scene'
import { Btn, Plant, Pose, Round, tap, useLocale, useNav, useT } from '../ui/kit'
import { Chev, Plus } from '../ui/Icons'
// Places dans la prairie : x %, y % (le pied de la plante), taille %. Du fond vers l'avant.
const SPOT = [[51, 91, 32], [20, 84, 25], [82, 85, 26], [36, 72, 18], [67, 73, 18], [9, 71, 15], [91, 71, 15], [24, 99, 34], [77, 99, 34]]
export const useOpenNew = () => { const nav = useNav(); const ok = useStore(canPlant); return () => nav.open(ok ? { k: 'newWish' } : { k: 'plus' }) }
export function Meadow({ part }: { part: Part }) {
  const t = useT(), nav = useNav(), loc = useLocale(); const wishes = useStore((s) => s.wishes), main = useStore((s) => s.main); const add = useOpenNew(); const live = wishes.filter((w) => !w.arrived), came = wishes.filter((w) => w.arrived); const shown = [...live, ...came].slice(0, 9); const light = part === 'night' || part === 'evening'
  const row = (w: Wish) => { const nx = nextStage(w.days); return <li key={w.id}><button type="button" onClick={tap(() => nav.open({ k: 'wish', id: w.id }), 'light')} className="press card flex w-full items-center gap-3.5 p-3 pr-3 text-left"><span aria-hidden className="grid h-16 w-16 shrink-0 place-items-end justify-center overflow-hidden rounded-[18px] bg-leafsoft pb-1"><Plant chip stage={w.arrived ? 4 : stageOf(w.days)} className="h-[56px] w-[56px]" /></span><span className="min-w-0 flex-1"><span className="story line-clamp-2 block text-[1.125rem] leading-[1.2]">{w.text}</span><span className="mt-1 block text-[.875rem] font-bold text-ink2">{w.arrived ? t.meadow.on(fmt(w.arrived, loc)) : `${t.stage[stageOf(w.days)]}${nx ? `, ${t.meadow.next(nx.left, t.stage[nx.stage]).toLowerCase()}` : ''}`}</span>{w.id === main && !w.arrived && live.length > 1 && <span className="mt-1.5 inline-block rounded-full bg-[#ffe7a8] px-2.5 py-0.5 text-[.8125rem] font-extrabold text-[#5a3900]">{t.meadow.main}</span>}</span><Chev size={20} className="shrink-0 text-ink3" /></button></li> }
  return (
    <div className="absolute inset-0">
      <div className="scroll absolute inset-0" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 96px)' }}>
        <div className="relative" style={{ height: 'min(56vh, 480px)' }}>
          <Scene part={part} className="absolute inset-x-0 -top-44 -bottom-3" y={96} />
          <header className={`relative z-[120] flex items-center justify-between px-5 ${light ? 'text-white' : 'text-[#2b1d3f]'}`} style={{ paddingTop: 'calc(var(--st) + 12px)' }}><h1 className="h1">{t.meadow.title}</h1><Round glass label={t.meadow.add} onClick={add} className="text-ink"><Plus size={24} /></Round></header>
          <div className="absolute inset-0">
            {shown.length === 0 && <Pose n="wave" className="absolute bottom-[4%] left-1/2 h-[62%] -translate-x-1/2" />}
            {shown.map((w, i) => { const [x, y, z] = SPOT[i]; return <button key={w.id} type="button" onClick={tap(() => nav.open({ k: 'wish', id: w.id }), 'light', true)} aria-label={`${w.text} ${w.arrived ? t.meadow.came : t.stage[stageOf(w.days)]}`} className="press absolute flex items-end justify-center" style={{ left: `${x}%`, bottom: `${100 - y}%`, height: `${z * 1.5}%`, transform: 'translateX(-50%)', zIndex: Math.round(y), minWidth: 44 }}><span aria-hidden className="absolute bottom-[1%] left-1/2 h-[7%] w-[70%] -translate-x-1/2 rounded-full bg-[#20401f]/35 blur-[5px]" /><img src={`${import.meta.env.BASE_URL}art/plant${w.arrived ? 4 : stageOf(w.days)}.webp`} alt="" draggable={false} className="sway h-full max-w-none" style={{ animationDelay: `${-i * 0.7}s`, filter: part === 'night' ? 'brightness(.78) saturate(.85) hue-rotate(8deg)' : undefined }} /></button> })}
          </div>
          <div className="pointer-events-none absolute inset-0"><Seeds ambient={0.3} /></div>
        </div>
        <div className="relative -mt-5 rounded-t-[34px] bg-ground px-4 pt-6">
          {wishes.length === 0 ? <div className="px-4 pt-1 text-center"><h2 className="h2">{t.meadow.empty}</h2><p className="mt-2 text-[1.0625rem] leading-snug text-ink2">{t.meadow.emptySub}</p><Btn className="mt-5" onClick={add}>{t.meadow.add}</Btn></div> : <>
            {live.length > 0 && <><h2 className="h3 px-1.5">{t.meadow.growing}</h2><ul className="mt-3 flex flex-col gap-2.5">{live.map(row)}</ul></>}
            <Btn kind="soft" className="mt-3" onClick={add}><Plus size={20} />{t.meadow.add}</Btn>
            {came.length > 0 && <><h2 className="h3 mt-7 px-1.5">{t.meadow.came}</h2><ul className="mt-3 flex flex-col gap-2.5">{came.map(row)}</ul></>}
          </>}
        </div>
      </div>
    </div>
  )
}
export const fmt = (d: string, loc: string, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) => { const [y, m, k] = d.split('-').map(Number); return new Date(y, m - 1, k).toLocaleDateString(loc, o) }

