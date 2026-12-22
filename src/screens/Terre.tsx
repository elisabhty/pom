// Tes vœux : la même prairie, vue de plus près. Un vœu par page, écrit dans le ciel ; on glisse d'une plante à l'autre.
import { useEffect, useRef } from 'react'
import { canPlant, mainWish, patchWish, useStore } from '../lib/store'
import { softOf } from '../story/topics'
import { topicFor } from '../brain/brain'
import { amount, goalOf } from '../story/words'
import { nextStage, stageOf, STAGE_AT } from '../lib/growth.js'
import { stage, useFit, useStage } from '../ui/stage'
import { Art, Btn, Capsule, nb, Round, tap, TopicIcon, useDate, useNav, useT } from '../ui/kit'
import { Chev, Plus } from '../ui/Icons'
import type { Part } from '../ui/Scene'
/** L'avancée d'une plante, en anneau de lumière. */
export const Anneau = ({ k, size = 46 }: { k: number; size?: number }) => <svg aria-hidden width={size} height={size} viewBox="0 0 46 46" className="-rotate-90"><circle cx="23" cy="23" r="19" fill="none" stroke="currentColor" strokeWidth="3.4" opacity=".14" /><circle cx="23" cy="23" r="19" fill="none" stroke="#f5a91c" strokeWidth="3.4" strokeLinecap="round" strokeDasharray={119.4} strokeDashoffset={119.4 * (1 - Math.max(0.04, k))} style={{ transition: 'stroke-dashoffset 1s var(--out)' }} /></svg>
export function Terre({ part }: { part: Part }) {
  const t = useT(), nav = useNav(), date = useDate(); const st = useStore((s) => s); const main = mainWish(st)?.id, list = orderWishes(st.wishes, main); const light = part === 'night' || part === 'evening'; const add = () => (canPlant(st) ? nav.flow({ k: 'wish' }) : nav.open({ k: 'plus' })); const box = useRef<HTMLDivElement>(null), foc = useStage((s) => s.focus), lock = useRef(0), low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); const cur = list[Math.min(foc, list.length - 1)]; useFit(low, head, `${list.length}${foc}`, 'terre')
  const on = () => { const b = box.current; if (!b || performance.now() < lock.current) return; stage({ focus: Math.max(0, Math.min(list.length - 1, Math.round(b.scrollLeft / b.clientWidth))) }) }
  useEffect(() => { const b = box.current; if (b) { const x = foc * b.clientWidth; if (Math.abs(b.scrollLeft - x) > 40) { lock.current = performance.now() + 500; b.scrollTo({ left: x, behavior: 'smooth' }) } } }, [foc])
  /* un vœu fragile n'a ni étape, ni compte à rebours */ const soft = cur && !cur.arrived ? softOf(topicFor(cur, st)) : undefined
  const g = cur ? (cur.arrived ? 4 : stageOf(cur.days)) : 0, nx = cur ? nextStage(cur.days) : null, k = cur && nx ? (cur.days.length - STAGE_AT[g]) / (STAGE_AT[nx.stage] - STAGE_AT[g]) : 1
  return (
    <div className={`${light ? 'nuit' : 'jour'} pointer-events-none absolute inset-0`}>
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5" style={{ paddingTop: 'calc(var(--st) + 10px)' }}><span className="w-[46px]" /><h1 className={soft === 'loss' && list.length === 1 ? 'sr-only' : 'vu text-[1.0625rem] font-extrabold'}>{soft === 'loss' && list.length === 1 ? t.terre.doux.loss[0] : t.terre.t}</h1><Round glass label={t.terre.add} onClick={add} className="pointer-events-auto"><Plus size={22} /></Round></header>
      <div ref={head} aria-hidden className="invisible absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 70px)' }}>{cur && <p className="mots text-[clamp(1.8rem,8.6cqw,2.5rem)] leading-[1.1]">{nb(cur.text)}</p>}</div>
      <div ref={box} onScroll={on} className="vu scrollx pointer-events-auto absolute inset-0 flex snap-x snap-mandatory">
        {list.map((w) => <button key={w.id} type="button" onClick={tap(() => nav.open({ k: 'wish', id: w.id }), 'light')} className="halo flex h-full w-full shrink-0 snap-center flex-col items-center px-7 text-center" style={{ paddingTop: 'calc(var(--st) + 70px)' }}><span className="mots block text-[clamp(1.8rem,8.6cqw,2.5rem)] leading-[1.1]">{nb(w.text)}</span></button>)}
        {!list.length && <div className="halo w-full shrink-0 px-7 text-center" style={{ paddingTop: 'calc(var(--st) + 70px)' }}><p className="dire">{t.home.noWish}</p></div>}
      </div>
      <div ref={low} className="pointer-events-auto absolute inset-x-0 bottom-0 px-5" style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 72px)' }}>
        {list.length > 1 && <div aria-hidden className="vu mb-3 flex justify-center gap-2">{list.map((w, i) => <span key={w.id} className="h-1.5 rounded-full transition-all duration-500" style={{ width: i === foc ? 20 : 6, background: '#fffaf0', opacity: i === foc ? 1 : 0.5 }} />)}</div>}
        {cur && !cur.arrived && !cur.goal && goalOf(cur.text) && <button type="button" onClick={tap(() => { patchWish(cur.id, { goal: { ...goalOf(cur.text)!, at: 0, on: true } }); nav.open({ k: 'wish', id: cur.id }) }, 'light')} className="vu glass nacre press mx-auto mb-3 flex min-h-[48px] items-center gap-2 rounded-full py-1 pr-5 pl-2 text-[1rem] font-semibold"><Art k="jar" className="h-9 w-9 object-contain" />{t.wish.goal(amount(goalOf(cur.text)!.n, goalOf(cur.text)!.unit, st.lang))}</button>}
        {cur ? <Capsule nacre key={cur.id} label={`${t.terre.open}. ${cur.text}`} onClick={() => nav.open({ k: 'wish', id: cur.id })} art={soft ? <TopicIcon k={topicFor(cur, st)} th={cur.theme} size={46} /> : <Anneau k={cur.arrived ? 1 : cur.goal?.on ? Math.min(1, cur.goal.at / cur.goal.n) : k} />} t={<>{soft ? t.terre.doux[soft][0] : t.stage[g]}{cur.id === main && list.length > 1 && <span className="ml-2 rounded-full bg-[#ffe3a0] px-2 py-0.5 align-[2px] text-[.75rem] font-semibold text-[#5a3900]">{t.terre.main}</span>}</>} s={soft ? t.terre.doux[soft][1] : cur.arrived ? t.terre.came(date(cur.arrived)) : cur.goal?.on ? t.wish.of(amount(cur.goal.at, cur.goal.unit, st.lang), amount(cur.goal.n, cur.goal.unit, st.lang)) : nx ? t.terre.next(nx.left, nx.stage) : t.terre.ripe}><Chev size={18} className="mr-2 opacity-50" /></Capsule> : <Btn onClick={add}>{t.home.write}</Btn>}
      </div>
    </div>
  )
}
/** Le vœu du moment d'abord, puis ceux qui poussent, puis ceux qui sont arrivés. */
export const orderWishes = <T extends { id: string; arrived?: string }>(l: T[], main?: string) => [...l].sort((a, b) => (a.id === main ? -1 : b.id === main ? 1 : 0) || (a.arrived ? 1 : 0) - (b.arrived ? 1 : 0))
