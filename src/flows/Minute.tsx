// La minute : le pari, l'écoute écrite à l'instant, le souffle, le plan. Quatre gestes, une seule scène.
import { useEffect, useMemo, useRef, useState } from 'react'
import { dayOf, get, hear, mainWish, on, patchDay, set, today, useStore, water, type Proof } from '../lib/store'
import { bet, betScore, mainWish as mw, nextAsk, topLever } from '../brain/brain'
import { minute, type Piece } from '../story/compose'
import { MOODS, type Mood } from '../story/types'
import { ambFor, context, planDay, surprise, usedProofs, voiced } from '../lib/story'
import { hour } from '../lib/clock'
import { Show, unlock } from '../voice/show'
import { hush, warm } from '../voice/voice'
import { buzz } from '../lib/native'
import { chime, pop } from '../lib/sfx'
import { reduced } from '../ui/Pom'
import { stage, useFit } from '../ui/stage'
import { useSpot } from '../ui/World'
import { Art, base, Btn, Foot, Fuite, nb, Round, Say, Sous, SignIcon, tap, useDate, useFocusTitle, useNav, useT } from '../ui/kit'
import { Pen, Step as StepIcon, X } from '../ui/Icons'
import { usePhoto } from '../lib/photo'
import { Blow } from './Blow'
import { Listen } from './Listen'
/** Une humeur, jouée par un petit Pom. */
export const MiniPom = ({ m, className = '' }: { m: Mood; className?: string }) => <img src={`${base}pom/m-${m}.webp`} alt="" draggable={false} width={330} height={400} className={`h-auto ${className}`} />
export function Minute({ light }: { light: boolean }) {
  const nav = useNav(), t = useT(); const start = useRef(get()).current; const [step, setStep] = useState<'bet' | 'listen' | 'blow' | 'plan' | 'back'>(dayOf(start).mood ? 'listen' : 'bet'); const show = useRef<Show | null>(null), piece = useRef<Piece | null>(null); const [back, setBack] = useState<Proof | null>(null); const w = mainWish(start); const photo = usePhoto(w?.photo ? w.id : null)
  const prep = () => { if (show.current) return show.current; const st = get(); piece.current = minute(context(st)); const s = new Show(piece.current.lines, { lang: st.lang, own: mw(st)?.voice ? w!.id : null, amb: ambFor(st), music: st.music }); s.prepare(); show.current = s; return s }
  useEffect(() => { warm(get().lang); return () => { show.current?.stop(); hush() } }, [])
  const heard = (k: number) => { const p = piece.current; if (!p) return; patchDay({ heard: Math.max(dayOf(get()).heard ?? 0, k), script: p.script }); if (k > 0.5) hear([...p.used, p.script, ...usedProofs(get(), p.lines)]) }
  const quit = () => { if (show.current && step === 'listen') heard(show.current.progress); nav.flow(null) }
  const finish = () => { patchDay({ blown: true }); water(); const s = surprise(); if (s) { setBack(s); patchDay({ back: s.id }); setStep('back') } else end() }
  const end = () => { nav.flow(null); const st = get(), k = 'd:' + today(); const ask = nextAsk(st); if (ask && Object.keys(st.days).length > 1 && !st.asked.includes(k)) { set({ asked: [...st.asked.filter((x) => !x.startsWith('d:')), k] }); setTimeout(() => nav.open({ k: 'ask', ask }), 500) } }
  const d = useStore((s) => dayOf(s)); const L = d.lever ?? 'future'; const why = useMemo(() => { const st = get(); return d.tried ? t.listen.tried : topLever(st.days)?.best.lever === d.lever ? t.listen.best : t.listen.plain }, [d.lever, d.tried, t])
  if (step === 'bet') return <Bet light={light} onClose={quit} onDone={() => setStep('listen')} onPick={() => prep()} />
  if (step === 'listen') return <Stage v="listen"><Listen show={prep()} label={t.lever[L]} why={why} photo={photo} grow={[0.5, 1]} own={!!w?.voice} voiced={voiced(get())} onExit={quit} onSkip={() => { heard(show.current!.progress); show.current!.stop(false); setStep('blow') }} onEnd={() => { heard(1); setStep('blow') }} /></Stage>
  if (step === 'blow') return <Blow text={w?.text ?? ''} light={light} onDone={() => { show.current?.stop(); if (d.sign || d.step) setStep('plan'); else finish() }} />
  if (step === 'plan') return <Plan onGo={finish} light={light} />
  return <Back p={back!} light={light} onOk={end} />
}
function Stage({ v, children }: { v: 'listen'; children: React.ReactNode }) { useEffect(() => { stage({ view: v, gone: 0, dim: 0.46, follow: false }); return () => stage({ breath: null, dim: 0 }) }, [v]); return <>{children}</> }
/** Le pari scellé : Pom tient l'enveloppe. La personne répond, les deux visages se comparent. */
function Bet({ light, onClose, onPick, onDone }: { light: boolean; onClose: () => void; onPick: () => void; onDone: () => void }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); const st = useRef(get()).current; const play = on(st, 'bet'); const b = useMemo(() => bet(st.days, today(), hour()), [st]); const [m, setM] = useState<Mood | null>(null), [open, setOpen] = useState(false); const tm = useRef<number[]>([]); const done = useRef(onDone); done.current = onDone; const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head, `${m}${open}`); const p = useSpot()
  useEffect(() => { stage({ view: 'bet', mood: 'happy', follow: true, dim: 0, gone: 0 }); return () => tm.current.forEach(clearTimeout) }, [])
  const hit = m === b.mood; const next = () => { tm.current.forEach(clearTimeout); done.current() }; const at = (f: () => void, ms: number) => tm.current.push(window.setTimeout(f, ms))
  const pick = (x: Mood) => { if (m) return; unlock(); setM(x); planDay(x); onPick(); if (!play) { at(next, 250); return } const w = reduced() ? 0 : 850; at(() => { setOpen(true); pop(520) }, w * 0.6); at(() => { if (x === b.mood) { buzz('success'); chime() } else { buzz('light'); pop(300) } stage({ mood: x === b.mood ? 'joy' : 'wow' }) }, w + 260); at(next, w + 3400) }
  const s = m ? betScore(get().days) : null; const ew = p.tall * 0.25
  const say = m && play && open ? (hit ? t.bet.hit : t.bet.miss) : t.bet.t, sub = m && play && open ? (s!.n <= 1 ? t.bet.first : t.bet.score(s!.hit, s!.n)) : play ? t.bet.sealed : ''
  return (
    <div className={`${light ? 'nuit' : 'jour'} absolute inset-0`} role="dialog" aria-modal="true" aria-label={t.bet.t}>
      <Round glass label={t.close} onClick={onClose} className="!absolute left-5 z-10" style={{ top: 'calc(var(--st) + 10px)' }}><X size={19} /></Round>
      <div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 70px)' }}><div role={m ? 'status' : undefined}><Say ref={h} key={say} text={say} /></div>{sub && <Sous key={sub} delay={0.35} className="mt-2 text-[1.0625rem] opacity-80">{sub}</Sous>}</div>
      {play && <span aria-hidden className={`absolute z-20 block transition-all duration-500 ${m ? 'translate-y-10 scale-75 opacity-0' : ''}`} style={{ left: p.x - ew / 2, top: p.feet - p.tall * 0.215 - ew / 2, width: ew, height: ew }}><Art k="envelope" className="env h-full w-full object-contain drop-shadow-[0_8px_10px_rgba(30,20,60,.32)]" /></span>}
      <Foot ref={low} className="!px-3">
        {m && play ? <button type="button" onClick={tap(next)} className="mx-auto flex w-full items-end justify-center gap-4 pb-1"><Slot label={t.bet.you}><MiniPom m={m} className="w-full" /></Slot><Slot label={t.bet.pom}><span className="flip block w-full" data-open={open || undefined} style={{ aspectRatio: '330/400' }}><span className="flip-in relative block h-full w-full"><span className="flip-side absolute inset-0 grid place-items-center"><Art k="envelope" className="w-[78%] drop-shadow-[0_10px_12px_rgba(20,10,40,.35)]" /></span><span className="flip-side flip-back absolute inset-0"><MiniPom m={b.mood} className="w-full" /></span></span></span></Slot></button>
          : <Fuite><div className="grid grid-cols-4" role="group" aria-label={t.bet.t}>{MOODS.map((x, i) => <button key={x} type="button" disabled={!!m} onClick={tap(() => pick(x), 'light')} className="press flex min-w-0 flex-col items-center" style={{ animation: `rise .7s ${0.35 + i * 0.07}s var(--spring) backwards`, ...(m ? { opacity: m === x ? 1 : 0, transition: 'opacity .3s', animation: 'none' } : {}) }}><span className="relative block w-[92%]"><span aria-hidden className="absolute bottom-[1%] left-1/2 h-[7%] w-[46%] -translate-x-1/2 rounded-full bg-[#14290f]/50 blur-[5px]" /><MiniPom m={x} className="relative w-full" /></span><span className="glass nacre mt-1.5 grid min-h-[34px] w-[94%] place-items-center rounded-full px-1 text-center text-[.8125rem] leading-[1.08] font-semibold tracking-[-.01em]">{t.mood[x]}</span></button>)}</div></Fuite>}
      </Foot>
    </div>
  )
}
const Slot = ({ label, children }: { label: string; children: React.ReactNode }) => <span className="flex w-[38%] max-w-[156px] flex-col items-center" style={{ animation: 'pop .5s .16s var(--spring) backwards' }}>{children}<span className="glass nacre mt-1.5 rounded-full px-4 py-1.5 text-[.875rem] font-semibold">{label}</span></span>
export function PlanRows() {
  const t = useT(), nav = useNav(); const d = useStore((s) => dayOf(s)); const row = 'press flex w-full items-center gap-3.5 rounded-[26px] py-2.5 pr-2 pl-1.5 text-left'; const ch = <span className="mr-1 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink/7"><Pen size={18} /><span className="sr-only">{t.change}</span></span>
  return <>{d.sign && <button type="button" onClick={tap(() => nav.open({ k: 'pick', what: 'sign' }))} className={row}><span className="grid h-[68px] w-[68px] shrink-0 place-items-center">{d.sign.key ? <SignIcon k={d.sign.key} size={66} className="drop-shadow-[0_6px_8px_rgba(40,24,80,.26)]" /> : <EyeBig />}</span><span className="min-w-0 flex-1"><span className="block text-[.875rem] opacity-70">{t.plan.sign}</span><span className="mt-0.5 block text-[1.0625rem] leading-[1.25] font-extrabold first-letter:uppercase">{d.sign.key ? t.sign[d.sign.key] : d.sign.text}</span></span>{ch}</button>}
    {d.step && <button type="button" onClick={tap(() => nav.open({ k: 'pick', what: 'step' }))} className={row}><span className="grid h-[68px] w-[68px] shrink-0 place-items-center"><span className="grid h-[54px] w-[54px] place-items-center rounded-full bg-ink/7"><StepIcon size={25} /></span></span><span className="min-w-0 flex-1"><span className="block text-[.875rem] opacity-70">{t.plan.step}</span><span className="mt-0.5 block text-[1.0625rem] leading-[1.25] font-extrabold first-letter:uppercase">{nb(d.step.text)}</span></span>{ch}</button>}</>
}
import { Eye } from '../ui/Icons'
const EyeBig = () => <Eye size={28} />
function Plan({ onGo, light }: { onGo: () => void; light: boolean }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head); const d = useStore((s) => dayOf(s)); useEffect(() => { stage({ view: 'after', mood: 'happy', dim: 0, follow: true }); const i = setTimeout(() => stage({ gone: 0, puff: 0.55 }), 500); return () => clearTimeout(i) }, [])
  return <div className={`${light ? 'nuit' : 'jour'} absolute inset-0`} role="dialog" aria-modal="true" aria-label={t.plan.t}><div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 40px)' }}><Say ref={h} text={t.plan.t} />{d.step && !d.step.own && <Sous delay={0.35} className="mt-2 text-[1rem] opacity-80 text-balance">{t.plan.size(t.size[d.step.size])}</Sous>}</div><Foot ref={low} className="!px-5"><div className="glass nacre rise rounded-[38px] p-2.5"><PlanRows /><Btn className="mt-2" onClick={onGo}>{t.plan.go}</Btn></div></Foot></div>
}
function Back({ p, onOk }: { p: Proof; onOk: () => void; light: boolean }) {
  const t = useT(); const date = useDate(); const h = useFocusTitle<HTMLHeadingElement>(); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head); useEffect(() => { stage({ view: 'aigrette', mark: p.id }); buzz('success'); chime([880, 1174.66, 1318.5]); return () => stage({ mark: null }) }, [p.id])
  return <div className="absolute inset-0" role="dialog" aria-modal="true" aria-label={t.surprise.t}><div ref={head} className="nuit halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 40px)' }}><Say ref={h} text={t.surprise.t} /></div><Foot ref={low} className="jour !px-5"><div className="glass nacre rise rounded-[38px] p-5 text-center" style={{ animationDelay: '.5s' }}><p className="mots text-[1.625rem] leading-[1.16]">{nb(p.text)}</p><p className="mt-2 mb-5 text-[.9375rem] opacity-75">{t.surprise.on(date(p.day))}</p><Btn onClick={onOk}>{t.surprise.ok}</Btn></div></Foot></div>
}
