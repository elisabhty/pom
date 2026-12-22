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
import { Btn, nb, Round, tap, useFocusTitle, useNav, useT } from '../ui/kit'
import { Chev, Cloud, Heart, Phone, Sky, Step, Wind, X } from '../ui/Icons'
import { Listen } from './Listen'
type Tool = 'facts' | 'breathe' | 'call' | 'cloud' | 'tiny'
const PREF: Record<Reason, Tool[]> = { believe: ['facts', 'call', 'tiny'], compare: ['facts', 'breathe', 'call'], missed: ['tiny', 'facts', 'breathe'], flat: ['breathe', 'tiny', 'facts'], fear: ['cloud', 'breathe', 'facts'] }
export function Sos({ onBack }: { onBack: () => void }) { const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); return <div className="absolute inset-0 z-30 flex flex-col justify-center bg-ground px-6 text-ink" role="alertdialog" aria-modal="true" aria-label={t.sos.t}><Heart size={44} on className="mx-auto text-blush" /><h1 ref={h} tabIndex={-1} className="h1 mt-4 text-center">{t.sos.t}</h1><p className="mt-3 mb-7 text-center text-[1.1875rem] leading-snug text-balance">{t.sos.p}</p><a href={`tel:${t.sos.tel}`} className="btn btn-sun press">{t.sos.call}</a><Btn kind="plain" className="mt-2" onClick={onBack}>{t.sos.back}</Btn></div> }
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
  return (
    <div className="absolute inset-0" role="dialog" aria-modal="true" aria-label={t.doubt.t}>
      <Round glass label={t.close} onClick={() => nav.flow(null)} className="absolute left-5 z-10 text-ink" style={{ top: 'calc(var(--st) + 10px)' }}><X size={20} /></Round>
      <header ref={head} className={`absolute inset-x-0 top-0 px-[76px] text-center ${light ? 'text-white' : 'text-[#2b1d3f]'}`} style={{ paddingTop: 'calc(var(--st) + 14px)' }}><h1 ref={h} tabIndex={-1} className={r ? 'sr-only' : 'h1 rise'}>{nb(t.doubt.t)}</h1>{r && <p className="story rise text-[1.5rem] leading-[1.18]">{b.say[r]}</p>}</header>
      <div ref={low} className="absolute inset-x-0 bottom-0 px-4" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 4px)' }}>
        {!r ? <div className="rise overflow-hidden rounded-[30px] bg-card shadow-(--shadow)"><ul className="divide-y divide-line">{(['believe', 'fear', 'compare', 'missed', 'flat'] as Reason[]).map((x) => <li key={x}><button type="button" onClick={tap(() => choose(x), 'light')} className="flex min-h-[52px] w-full items-center gap-3 px-5 text-left text-[1.0625rem] font-extrabold text-ink active:bg-fill"><span className="flex-1">{t.doubt.r[x]}</span><Chev size={18} className="text-ink3" /></button></li>)}</ul><p className="border-t border-line px-5 py-2.5 text-[.8125rem] leading-snug font-semibold text-ink2">{t.doubt.care}</p></div>
          : <div className="rise rounded-[32px] bg-card p-3 shadow-(--shadow)">{list.map((x, i) => { const [a, s, Ic, f] = tool[x]; return <button key={x} type="button" onClick={tap(() => { unlock(); f() }, 'light')} className="press flex w-full items-center gap-3.5 rounded-[24px] p-3 text-left" style={{ background: i === 0 ? '#ffe7a8' : 'transparent', color: i === 0 ? '#3a2300' : undefined }}><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full" style={{ background: i === 0 ? '#ffc531' : 'var(--fill)' }}><Ic size={24} /></span><span className="min-w-0 flex-1">{i === 0 && <span className="block text-[.8125rem] font-extrabold opacity-75">{t.doubt.best}</span>}<span className="block text-[1.0625rem] leading-tight font-extrabold">{a}</span>{s && <span className="block text-[.9375rem] leading-snug opacity-75">{s}</span>}</span><Chev size={18} className="shrink-0 opacity-50" /></button> })}
            <div className="mt-2 flex gap-2 px-1 pb-1"><Btn kind="soft" onClick={() => nav.flow(null)}>{t.doubt.better}</Btn><Btn kind="soft" onClick={() => { say.current?.stop(); setR(null) }}>{t.doubt.more}</Btn></div></div>}
      </div>
    </div>
  )
}
