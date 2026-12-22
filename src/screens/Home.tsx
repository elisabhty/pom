// L'accueil : une phrase dans le ciel, Pom, et une seule chose à faire, celle du moment.
import { useMemo, useRef, useState } from 'react'
import { dayOf, FREE_EPISODES, mainWish, on, today, useStore } from '../lib/store'
import { dueFears, hash } from '../brain/brain'
import { BANK } from '../story/compose'
import { unlock } from '../voice/show'
import { clean } from '../story/words'
import { Art, base, Btn, Capsule, Go, nb, Round, Say, SignIcon, tap, useNav, useT } from '../ui/kit'
import { Check, Eye, Person, Play } from '../ui/Icons'
import { stageNow, useFit, useStage } from '../ui/stage'
import type { Part } from '../ui/Scene'
import { Pas } from '../flows/Welcome'
export type Phase = 'none' | 'minute' | 'sign' | 'wait' | 'night' | 'done'
export const phaseOf = (st: Parameters<typeof dayOf>[0], part: Part): Phase => { const d = dayOf(st); if (!mainWish(st)) return 'none'; if (part === 'evening' || part === 'night') return d.night ? 'done' : 'night'; if (d.night && d.blown) return 'done'; if (!d.blown) return 'minute'; if ((d.sign || d.step) && !(d.step ? d.done : d.seen?.length)) return 'sign'; return 'wait' }
export function Home({ part, tickle }: { part: Part; tickle: number }) {
  const t = useT(), nav = useNav(); const st = useStore((s) => s); const d = dayOf(st), light = part === 'night' || part === 'evening', ph = phaseOf(st, part); const n = st.season.n, ep = BANK[st.lang].night.eps[n]; const due = dueFears(st.fears, today())[0]
  const first = !Object.values(st.days).some((x) => x.bet); const say = useMemo(() => { const S = t.home.say; const l = ph === 'minute' ? (on(st, 'bet') ? (first ? S.bet0 : S.bet) : S.plain) : ph === 'sign' ? (d.seen?.length ? S.seen : S.sign) : ph === 'night' ? S.night : ph === 'wait' ? S.wait : ph === 'done' ? S.done : S.plain; return l[hash(today() + ph) % l.length] }, [ph, t, st, first, d.seen?.length]); const tk = useRef(tickle); const [poke, setPoke] = useState(0); if (tk.current !== tickle) { tk.current = tickle; setPoke(tickle) }
  const night = () => { unlock(); if (n >= FREE_EPISODES && !st.plus) nav.open({ k: 'plus' }); else nav.flow({ k: 'night' }) }; const minute = () => { unlock(); nav.flow({ k: 'minute' }) }
  const line = ph === 'none' ? t.home.noWish : poke ? t.home.say.tap[poke % t.home.say.tap.length] : due && ph !== 'night' ? t.home.due : say; const card = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(card, head, line + ph, 'pom')
  const lit = [!!d.blown, !!(d.done || (!d.step && d.seen?.length)), !!d.night], art = 'h-full w-full object-contain drop-shadow-[0_6px_8px_rgba(40,24,80,.28)]'; const epT = nb(ep ? t.home.ep(n + 1, ep.title) : t.home.epFree)
  return (
    <div className={`${light ? 'nuit' : 'jour'} pointer-events-none absolute inset-0`}>
      <header className="absolute inset-x-0 top-0 flex items-center justify-between px-5" style={{ paddingTop: 'calc(var(--st) + 10px)' }}><span className="w-[46px]" /><Jour lit={lit} names={t.home.steps} /><Round glass label={t.nav.toi} onClick={() => nav.open({ k: 'you' })} className="pointer-events-auto"><Person size={21} /></Round></header>
      <div ref={head} className="vu halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 68px)' }} aria-live="polite"><p className="text-[1.0625rem] font-medium opacity-75">{t.home.hi[part]}{st.name ? `, ${st.name}` : ''}</p><Say key={line} text={line} className="dire mx-auto mt-1 max-w-[21rem]" delay={0.1} /></div>
      {due && ph !== 'none' && <Nuage label={t.home.dueGo} onClick={() => nav.open({ k: 'cloud', id: due.id })} />}
      <div ref={card} className="pointer-events-auto absolute inset-x-0 bottom-0 px-5" style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 72px)' }}><div key={ph}>
        {ph === 'none' && <Btn className="rise" onClick={() => nav.flow({ k: 'wish' })}>{t.home.write}</Btn>}
        {ph === 'minute' && <Capsule nacre className="rise" label={`${t.home.start}. ${t.home.minute}`} art={on(st, 'bet') ? <Art k="envelope" className={art} /> : <img src={`${base}art/graine.webp`} alt="" className={art} />} t={t.home.minute} s={part === 'day' ? t.home.minuteLate : t.home.minuteSub} onClick={minute}><Go label={t.home.start} onClick={minute}><Play size={25} className="ml-0.5" /></Go></Capsule>}
        {ph === 'sign' && <div className="glass nacre rise rounded-[36px] p-2.5"><div className="flex items-center gap-3 pr-3 pl-1">{d.sign && <span className="relative grid h-[72px] w-[72px] shrink-0 place-items-center">{d.sign.key ? <SignIcon k={d.sign.key} size={70} className="drop-shadow-[0_6px_8px_rgba(40,24,80,.28)]" /> : <Eye size={34} />}{!!d.seen?.length && <span className="pop absolute top-0 right-0 grid h-6 min-w-6 place-items-center rounded-full bg-sun px-1.5 text-[.8125rem] font-extrabold text-sunink" aria-label={t.home.seenN(d.seen.length)}>{d.seen.length}</span>}</span>}<div className={`min-w-0 flex-1 py-1.5 ${d.sign ? '' : 'pl-3'}`}>{d.sign ? <h2 className="text-[1.0625rem] leading-[1.22] font-extrabold tracking-[-.014em]">{nb(t.home.watch(d.sign.key ? t.sign[d.sign.key] : clean(d.sign.text ?? '')))}</h2> : <h2 className="text-[.9375rem] opacity-75">{t.home.step}</h2>}{d.step && <p className={d.sign ? 'mt-0.5 text-[.9375rem] leading-[1.28] opacity-80' : 'text-[1.0625rem] leading-[1.22] font-extrabold first-letter:uppercase'}>{nb(d.sign ? t.home.then(d.step.text) : d.step.text)}</p>}</div></div>
          <div className="mt-2 flex gap-2">{d.sign && <Btn kind={d.seen?.length ? 'soft' : 'sun'} className="!min-h-[52px] !px-3" onClick={() => nav.flow({ k: 'seen' })}><Eye size={20} />{t.home.seen}</Btn>}{d.step && <Btn kind={d.seen?.length || !d.sign ? 'sun' : 'soft'} className="!min-h-[52px] !px-3" onClick={() => nav.flow({ k: 'did' })}><Check size={18} />{t.home.did}</Btn>}</div></div>}
        {(ph === 'night' || ph === 'wait') && <><Capsule nacre className="rise" label={`${t.home.epGo}. ${epT}`} art={<Art k={ep?.obj ?? 'gate'} className={art} />} t={ph === 'wait' ? t.home.wait : epT} s={ph === 'wait' ? epT : t.home.epSub} onClick={night}><Go label={ph === 'wait' ? t.home.waitGo : t.home.epGo} onClick={night} quiet={ph === 'wait'}><Play size={25} className="ml-0.5" /></Go></Capsule>{ph === 'night' && !d.blown && <Btn kind="plain" className="mt-1 !min-h-10" onClick={minute}>{t.home.first}</Btn>}</>}
        {ph === 'done' && <Capsule nacre className="rise" label={t.home.again} t={t.home.over} s={t.home.overSub}><Go quiet label={t.home.again} onClick={() => { unlock(); nav.flow({ k: 'night', again: true }) }}><Play size={24} className="ml-0.5" /></Go></Capsule>}
      </div></div>
    </div>
  )
}
/** La journée : trois graines à allumer, la minute, le signe, l'épisode. */
const Jour = ({ lit, names }: { lit: boolean[]; names: string[] }) => <span className="vu" role="img" aria-label={names.map((x, i) => `${x}${lit[i] ? ' ✓' : ''}`).join(', ')}><Pas n={3} i={-1} lit={lit} /></span>
/** Une peur dont la date est arrivée flotte à côté de Pom. */
const Nuage = ({ label, onClick }: { label: string; onClick: () => void }) => { const [floor, roof] = useStage((s) => s.fits.pom); return <button type="button" onClick={tap(onClick, 'light')} className="press pointer-events-auto absolute left-3 flex w-[96px] flex-col items-center" style={{ top: Math.max(roof + 4, (roof + (floor || stageNow().fits.pom[0])) / 2 - 130) }}><span className="vu flotte relative"><Art k="cloud" className="h-[68px] w-[88px] object-contain drop-shadow-[0_10px_12px_rgba(50,40,110,.25)]" /><span aria-hidden className="absolute top-0 right-0 grid h-6 w-6 place-items-center rounded-full bg-sun text-[.8125rem] font-extrabold text-sunink">1</span></span><span className="glass mt-1 rounded-full px-3 py-1 text-[.8125rem] font-semibold">{label}</span></button> }
