// Les petits gestes de la journée : j'ai remarqué mon clin d'œil, mon pas est fait, je plante un vœu.
import { useEffect, useRef, useState } from 'react'
import { dayOf, dropProof, get, mainWish, on, patchDay, plant, prove, useStore, water } from '../lib/store'
import { topicFor } from '../brain/brain'
import { stamp } from '../lib/clock'
import { mine, sentence } from '../story/words'
import { softOf, type Topic } from '../story/topics'
import type { Theme } from '../story/types'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { stage, useFit } from '../ui/stage'
import { useSpot } from '../ui/World'
import { Btn, Foot, nb, Round, Say, Sous, SignIcon, tap, useFocusTitle, useNav, useT } from '../ui/kit'
import { Eye, Share, X } from '../ui/Icons'
import { Blow } from './Blow'
import { Voeu } from './Voeu'
/** On fête d'abord. L'explication attend derrière « Pourquoi ? ». */
export function Seen({ light }: { light: boolean }) {
  const t = useT(), nav = useNav(); const h = useFocusTitle<HTMLHeadingElement>(); const once = useRef(false); const [why, setWhy] = useState(false)
  useEffect(() => { if (once.current) return; once.current = true; patchDay({ seen: [...(dayOf(get()).seen ?? []), stamp()] }); buzz('success'); chime([880, 1318.5]); stage({ view: 'after', mood: 'joy' }); setTimeout(() => nav.world.current?.burst(22, 1), 200) }, [nav.world])
  const d = useStore((s) => dayOf(s)), plan = useStore((s) => on(s, 'plan')); const n = d.seen?.length ?? 1, reste = plan && !!d.step && !d.done
  const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head, String(why)); const p = useSpot(), z = p.tall * 0.3
  const carte = <button type="button" onClick={tap(() => nav.open({ k: 'share', what: 'seen' }), 'light')} className="press flex min-h-11 items-center gap-2 px-4 text-[1rem] font-medium opacity-85"><Share size={18} />{t.seen.card}</button>
  return <div className={`${light ? 'nuit' : 'jour'} absolute inset-0`} role="dialog" aria-modal="true" aria-label={t.seen.t[0]}>
    <div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 40px)' }}><Say ref={h} text={t.seen.t[Math.min(n, 4) - 1]} className="h1 !text-[min(15cqw,4.2rem)]" step={0.08} />{why ? <Sous delay={0} className="mx-auto mt-3 max-w-[20.5rem] text-[1.0625rem] leading-[1.4] text-balance opacity-90">{nb(t.seen.why)}</Sous> : <button type="button" onClick={tap(() => setWhy(true))} className="glass nacre press rise mx-auto mt-3 flex min-h-11 items-center rounded-full px-5 text-[1rem] font-medium" style={{ animationDelay: '.5s' }}>{t.seen.ask}</button>}</div>
    <span aria-hidden className="pop absolute grid place-items-center" style={{ left: p.x - z / 2, top: p.feet - p.tall * 0.185 - z / 2, width: z, height: z, animationDelay: '.2s' }}><span className="absolute -inset-[34%] rounded-full" style={{ background: 'radial-gradient(circle,rgba(255,240,190,.9),rgba(255,226,150,0) 68%)' }} />{d.sign?.key ? <SignIcon k={d.sign.key} size={z} className="relative drop-shadow-[0_10px_14px_rgba(20,14,50,.35)]" /> : <Eye size={z * 0.6} />}</span>
    <Foot ref={low} className="!px-5">{reste ? <div className="glass nacre rise rounded-[38px] p-2.5" style={{ animationDelay: '.45s' }}><div className="px-4 pt-3 pb-4"><p className="text-[.9375rem] opacity-70">{t.seen.now}</p><p className="mt-0.5 text-[1.25rem] leading-[1.22] font-extrabold first-letter:uppercase">{nb(d.step!.text)}</p></div><Btn onClick={() => nav.flow({ k: 'did' })}>{t.seen.did}</Btn><div className="mt-1 flex items-center justify-between">{carte}<button type="button" onClick={tap(() => nav.flow(null))} className="press min-h-11 px-4 text-[1rem] font-medium opacity-85">{t.seen.soon}</button></div></div> : <div className="glass nacre rise rounded-[38px] p-2.5" style={{ animationDelay: '.45s' }}><Btn onClick={() => nav.flow(null)}>{t.cont}</Btn><div className="mt-1 flex justify-center">{carte}</div></div>}</Foot></div>
}
export function Did() {
  const t = useT(), nav = useNav(); const soir = useRef((() => { const st = get(); return !softOf(topicFor(mainWish(st), st)) && Object.values(st.days).filter((x) => x.night || x.eve).length < 3 })()).current; const h = useFocusTitle<HTMLHeadingElement>(); const once = useRef(false), id = useRef<string | null>(null); const [ok, setOk] = useState(false); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head)
  useEffect(() => { if (once.current) return; once.current = true; const st = get(), d = dayOf(st); stage({ view: 'aigrette', mood: 'joy' }); setTimeout(() => { if (d.step && !dayOf(get()).done) { patchDay({ done: stamp() }); const p = prove(t.did.text(mine(d.step.text, st.lang)), 'step'); id.current = p.id; water(); stage({ mark: p.id }) } buzz('success'); chime() }, 700); setTimeout(() => setOk(true), 1900) }, [t])
  const undo = () => { if (id.current) dropProof(id.current); patchDay({ done: undefined }); stage({ mark: null }); nav.flow(null) }
  return <div className="nuit absolute inset-0" role="dialog" aria-modal="true" aria-label={t.did.t}><div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 34px)' }}><Say ref={h} text={t.did.t} className="h1 !text-[min(17cqw,4.6rem)]" /><Sous delay={0.6} className="mt-1.5 text-[1.125rem] opacity-90">{soir ? t.did.tell : t.did.sub}</Sous></div><Foot ref={low} className={ok ? 'rise' : 'invisible'}><button type="button" onClick={tap(undo)} className="press mx-auto mb-3 flex min-h-11 items-center rounded-full px-5 text-[1rem] font-semibold" style={{ background: 'rgba(255,252,246,.86)', color: '#261a3b', boxShadow: '0 4px 14px rgba(24,30,90,.16)' }}>{t.did.undo}</button><Btn onClick={() => { stage({ mark: null }); nav.flow(null) }}>{t.cont}</Btn></Foot></div>
}
export function Plant({ text, theme, topic, light }: { text: string; theme: Theme; topic?: Topic | null; light: boolean }) {
  const nav = useNav(), t = useT(); return <><Blow wish={softOf(topic) !== 'loss'} text={text} light={light} onGone={() => plant(text, theme, topic)} onDone={() => { stage({ gone: 0, puff: 0.6, focus: 0 }); nav.flow(null); nav.tab('terre') }} /><div className={`${light ? 'nuit' : 'jour'} absolute left-5`} style={{ top: 'calc(var(--st) + 10px)' }}><Round glass label={t.close} onClick={() => nav.flow(null)}><X size={19} /></Round></div></>
}
/** Un vœu de plus : les mêmes bulles que le premier jour. */
export function NewWish({ light }: { light: boolean }) { const nav = useNav(), t = useT(); return <Voeu shut ask={t.hello.wish('')} light={light} onBack={() => nav.flow(null)} onDone={(d) => nav.flow({ k: 'plant', text: sentence(d.text), theme: d.theme, topic: d.topic })} /> }
