// Les petits gestes de la journée : j'ai vu mon signe, mon pas est fait, je plante un vœu.
import { useEffect, useRef, useState } from 'react'
import { dayOf, get, on, patchDay, plant, prove, set, useStore, water } from '../lib/store'
import { stamp } from '../lib/clock'
import { mine } from '../story/words'
import type { Theme } from '../story/types'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { stage, useFit } from '../ui/stage'
import { useSpot } from '../ui/World'
import { Btn, nb, Round, SignIcon, useFocusTitle, useNav, useT } from '../ui/kit'
import { Eye, X } from '../ui/Icons'
import { Blow } from './Blow'
export function Seen({ light }: { light: boolean }) {
  const t = useT(), nav = useNav(); const h = useFocusTitle<HTMLHeadingElement>(); const once = useRef(false); const first = useRef(!Object.values(get().days).some((d) => d.seen?.length)).current
  useEffect(() => { if (once.current) return; once.current = true; patchDay({ seen: [...(dayOf(get()).seen ?? []), stamp()] }); buzz('success'); chime([880, 1318.5]); stage({ view: 'after', mood: 'joy' }); setTimeout(() => nav.world.current?.burst(22, 1), 200) }, [nav.world])
  const d = useStore((s) => dayOf(s)), plan = useStore((s) => on(s, 'plan')); const n = d.seen?.length ?? 1
  const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head); const p = useSpot(), z = p.tall * 0.4
  return <div className="absolute inset-0" role="dialog" aria-modal="true" aria-label={t.seen.t[0]}>
    <div ref={head} className={`absolute inset-x-0 top-0 px-7 text-center ${light ? 'text-white' : 'text-[#2b1d3f]'}`} style={{ paddingTop: 'calc(var(--st) + 14px + 2vh)' }}><h1 ref={h} tabIndex={-1} className="h1 pop !text-[2.5rem]">{t.seen.t[Math.min(n, 4) - 1]}</h1>{first && <p className="rise mx-auto mt-2 max-w-[20rem] text-[1.0625rem] leading-snug font-bold text-balance" style={{ animationDelay: '.25s' }}>{t.seen.why}</p>}</div>
    <span aria-hidden className="pop absolute grid place-items-center" style={{ left: p.x - z / 2, top: p.feet - p.tall * 0.2 - z / 2, width: z, height: z, animationDelay: '.2s' }}><span className="absolute -inset-[30%] rounded-full" style={{ background: 'radial-gradient(circle,rgba(255,236,170,.85),rgba(255,226,150,0) 68%)' }} />{d.sign?.key ? <SignIcon k={d.sign.key} size={z} className="relative drop-shadow-[0_8px_12px_rgba(20,14,50,.35)]" /> : <Eye size={z * 0.6} />}</span>
    <div ref={low} className="rise absolute inset-x-0 bottom-0 px-4" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 8px)', animationDelay: '.35s' }}>{plan && d.step && !d.done ? <div className="rounded-[32px] bg-card p-5 text-ink shadow-(--shadow)"><p className="text-[.9375rem] font-bold text-ink2">{t.seen.now}</p><p className="mt-0.5 mb-4 text-[1.25rem] leading-snug font-extrabold first-letter:uppercase">{nb(d.step.text)}</p><Btn onClick={() => nav.flow({ k: 'did' })}>{t.seen.did}</Btn><Btn kind="plain" className="mt-1" onClick={() => nav.flow(null)}>{t.seen.soon}</Btn></div> : <Btn onClick={() => nav.flow(null)}>{t.cont}</Btn>}</div></div>
}
export function Did() {
  const t = useT(), nav = useNav(); const h = useFocusTitle<HTMLHeadingElement>(); const once = useRef(false); const [ok, setOk] = useState(false)
  useEffect(() => { if (once.current) return; once.current = true; const st = get(), d = dayOf(st); stage({ view: 'ciel', mood: 'joy' }); setTimeout(() => { if (d.step && !dayOf(get()).done) { patchDay({ done: stamp() }); const p = prove(t.did.text(mine(d.step.text, st.lang)), 'step'); water(); stage({ mark: p.id }) } buzz('success'); chime() }, 700); setTimeout(() => setOk(true), 1900) }, [t])
  return <div className="absolute inset-0 text-white" role="dialog" aria-modal="true" aria-label={t.did.t}><div className="absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 26px)', textShadow: '0 1px 16px rgba(30,30,90,.5)' }}><h1 ref={h} tabIndex={-1} className="h1 pop !text-[2.5rem]">{t.did.t}</h1><p className="rise mt-1 text-[1.125rem] font-extrabold" style={{ animationDelay: '.6s' }}>{t.did.sub}</p></div><div className={`absolute inset-x-0 bottom-0 px-4 ${ok ? 'rise' : 'invisible'}`} style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 8px)' }}><Btn onClick={() => { stage({ mark: null }); nav.flow(null) }}>{t.cont}</Btn></div></div>
}
export function Plant({ text, theme, light }: { text: string; theme: Theme; light: boolean }) {
  const nav = useNav(), t = useT(); return <><Blow wish text={text} light={light} onGone={() => plant(text, theme)} onDone={() => { stage({ gone: 0, puff: 0.6, focus: 0 }); nav.flow(null); nav.tab('terre') }} /><div className="absolute left-4" style={{ top: 'calc(var(--st) + 12px)' }}><Round glass label={t.close} onClick={() => nav.flow(null)} className="text-ink"><X size={20} /></Round></div></>
}
export const forgetAsk = (k: string) => set({ asked: get().asked.filter((x) => x !== k) })
