// « J'ai un doute » : une question, puis ce qui aide le mieux cette personne-là.
import { useEffect, useRef, useState } from 'react'
import { mainWish, patchDay, dayOf, useStore, today } from '../lib/store'
import { BANK, breathing, facts, fixed, type Line } from '../story/compose'
import { arms, pickStep } from '../brain/brain'
import type { Reason } from '../story/types'
import { context, voiced } from '../lib/story'
import { Show, unlock } from '../voice/show'
import { hush } from '../voice/voice'
import { stage, useFit } from '../ui/stage'
import { Btn, Capsule, Foot, Go, nb, Round, Say, tap, useFocusTitle, useNav, useT } from '../ui/kit'
import { useBord } from '../ui/bord'
import { Chev, Cloud, Heart, Phone, Sky, Step, Wind, X } from '../ui/Icons'
import { Listen } from './Listen'
type Tool = 'facts' | 'breathe' | 'call' | 'cloud' | 'tiny'
const PREF: Record<Reason, Tool[]> = { believe: ['facts', 'call', 'tiny'], compare: ['facts', 'breathe', 'call'], missed: ['tiny', 'facts', 'breathe'], flat: ['breathe', 'tiny', 'facts'], fear: ['cloud', 'breathe', 'facts'] }
export function Sos({ onBack }: { onBack: () => void }) { const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); useBord({ haut: 'var(--ground)', bas: 'var(--washend)' }); return <div className="dedans absolute inset-0 z-30 flex flex-col justify-center px-7 text-ink" style={{ background: 'var(--wash)' }} role="alertdialog" aria-modal="true" aria-label={t.sos.t}><Heart size={38} on className="mx-auto text-blush" /><h1 ref={h} tabIndex={-1} className="h1 mt-5 text-center">{t.sos.t}</h1><p className="mt-4 mb-8 text-center text-[1.1875rem] leading-[1.45] text-balance">{t.sos.p}</p><a href={`tel:${t.sos.tel}`} className="btn btn-sun press">{t.sos.call}</a><Btn kind="plain" className="mt-2" onClick={onBack}>{t.sos.back}</Btn></div> }
export function Doubt({ light }: { light: boolean }) {
  const t = useT(), nav = useNav(); const h = useFocusTitle<HTMLHeadingElement>(); const st = useStore((s) => s); const [r, setR] = useState<Reason | null>(null); const [run, setRun] = useState<'facts' | 'breathe' | null>(null); const show = useRef<Show | null>(null), say = useRef<Show | null>(null); const real = st.proofs.filter((p) => p.kind !== 'start'); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLElement>(null); useFit(low, head, `${r}${run}`)
  useEffect(() => { stage({ view: 'bet', mood: 'calm', dim: 0, follow: true }); return () => { show.current?.stop(); say.current?.stop(); hush(); stage({ dim: 0, breath: null }) } }, [])
  const b = BANK[st.lang].doubt
  const choose = (x: Reason) => { unlock(); setR(x); const s = new Show([fixed(b.open, 0.5), fixed(b.say[x])], { lang: st.lang, music: false }); say.current?.stop(); say.current = s; s.play() }
  const start = (k: 'facts' | 'breathe') => { say.current?.stop(); const lines: Line[] = k === 'breathe' ? breathing(st.lang) : [fixed(b.open, 0.8), ...facts(context(), real.slice(0, 8).map((p) => p.text))]; const s = new Show(lines, { lang: st.lang, amb: k === 'breathe' ? 'mer' : null, music: st.music }); s.prepare(); show.current = s; stage({ view: 'listen', dim: 0.46, mood: 'breathe' }); setRun(k) }
  const stop = () => { show.current?.stop(); setRun(null); stage({ view: 'bet', dim: 0, breath: null, mood: 'happy' }) }
  if (run) return <Listen show={show.current!} label={run === 'facts' ? t.doubt.facts : t.doubt.breathe} voiced={voiced(st)} onExit={stop} onEnd={stop} />
  const A = arms(st.days), pf = A.find((a) => a.lever === 'proof')!, bd = A.find((a) => a.lever === 'body')!; const rate = (a: { n: number; done: number }) => (a.done + 1) / (a.n + 2); const has: Record<Tool, boolean> = { facts: real.length > 0, breathe: true, call: !!st.call, cloud: true, tiny: !!mainWish(st) }
  const list = r ? PREF[r].filter((x) => has[x]) : []; if (r && r !== 'fear' && list.includes('facts') && list.includes('breathe') && pf.n >= 3 && bd.n >= 3 && Math.abs(rate(pf) - rate(bd)) > 0.15) { const w: Tool = rate(pf) > rate(bd) ? 'facts' : 'breathe'; list.sort((x, y) => (x === w ? -1 : y === w ? 1 : 0)) }
  const tool: Record<Tool, [string, string, typeof Sky, () => void]> = { facts: [t.doubt.facts, t.doubt.factsSub(Math.min(8, real.length)), Sky, () => start('facts')], breathe: [t.doubt.breathe, t.doubt.breatheSub, Wind, () => start('breathe')], call: [t.doubt.call, t.doubt.callSub, Phone, () => nav.flow({ k: 'ring' })], cloud: [t.doubt.cloud, t.doubt.cloudSub, Cloud, () => { nav.flow(null); nav.open({ k: 'fear' }) }], tiny: [t.doubt.tiny, '', Step, () => { const w = mainWish(st)!; if (!dayOf(st).step || !dayOf(st).done) patchDay({ step: pickStep({ ...st, days: {} }, today(), 'flat', w.theme, 1) }); nav.flow(null) }] }
  const [b0, ...rest] = list
  return (
    <div className={`${light ? 'nuit' : 'jour'} absolute inset-0`} role="dialog" aria-modal="true" aria-label={t.doubt.t}>
      <Round glass label={t.close} onClick={() => nav.flow(null)} className="!absolute left-5 z-10" style={{ top: 'calc(var(--st) + 10px)' }}><X size={19} /></Round>
      <header ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 70px)' }}>{r ? <><h1 ref={h} tabIndex={-1} className="sr-only">{nb(t.doubt.t)}</h1><Say tag="p" key={r} text={b.say[r]} className="dire" /></> : <Say ref={h} text={t.doubt.t} />}</header>
      <Foot ref={low} className="!px-5">
        {!r ? <><div className="flex flex-wrap justify-center gap-2.5">{(['believe', 'compare', 'missed', 'flat', 'fear'] as Reason[]).map((x, i) => <button key={x} type="button" onClick={tap(() => choose(x), 'light')} className="glass nacre press rise min-h-[54px] rounded-full px-[clamp(15px,5cqw,24px)] text-[min(1.0625rem,max(1rem,4cqw))] font-medium" style={{ animationDelay: `${0.25 + i * 0.06}s` }}>{t.doubt.r[x]}</button>)}</div><p className="mx-auto mt-4 max-w-[21rem] text-center text-[.8125rem] leading-snug text-[#fff8ec] text-balance" style={{ textShadow: '0 1px 7px rgba(16,28,8,.85)' }}>{t.doubt.care}</p></>
          : <div key={r}>{b0 && (() => { const [a, s, Ic, f] = tool[b0]; const go = () => { unlock(); f() }; return <Capsule nacre className="rise" label={a} art={<span className="grid h-[52px] w-[52px] place-items-center rounded-full" style={{ background: 'linear-gradient(180deg,#fff3cf,#ffd88a)', color: '#5a3900' }}><Ic size={24} /></span>} t={<><span className="mb-0.5 block text-[.8125rem] font-medium opacity-65">{t.doubt.best}</span>{a}</>} s={s} onClick={go}><Go label={a} onClick={go}><Chev size={21} /></Go></Capsule> })()}
            {rest.length > 0 && <div className="mt-2.5 grid gap-2.5" style={{ gridTemplateColumns: `repeat(${rest.length},minmax(0,1fr))` }}>{rest.map((x) => { const [a, , Ic, f] = tool[x]; return <button key={x} type="button" onClick={tap(() => { unlock(); f() }, 'light')} className="glass nacre press rise flex min-h-[62px] items-center justify-center gap-2.5 rounded-[31px] px-4 text-[.9375rem] leading-[1.15] font-semibold"><Ic size={20} className="shrink-0" />{a}</button> })}</div>}
            <div className="rise mt-2 flex justify-center gap-2 text-[#fff8ec]" style={{ textShadow: '0 1px 7px rgba(16,28,8,.85)' }}><button type="button" className="press min-h-11 px-5 text-[1rem] font-medium" onClick={tap(() => nav.flow(null))}>{t.doubt.better}</button><button type="button" className="press min-h-11 px-5 text-[1rem] font-medium" onClick={tap(() => { say.current?.stop(); setR(null) })}>{t.doubt.more}</button></div></div>}
      </Foot>
    </div>
  )
}
