// La minute : le pari, l'écoute écrite à l'instant, le souffle, le plan. Quatre gestes, une seule scène.
import { useEffect, useMemo, useRef, useState } from 'react'
import { dayOf, get, hear, mainWish, on, patchDay, set, streak, today, useStore, water, type Proof } from '../lib/store'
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
import { Art, Btn, nb, Round, SignIcon, tap, useDate, useFocusTitle, useNav, useT } from '../ui/kit'
import { Step as StepIcon, X } from '../ui/Icons'
import { usePhoto } from '../lib/photo'
import { Blow } from './Blow'
import { Listen } from './Listen'
const DISC: Record<Mood, string> = { flat: '#d3d9f6', tense: '#ffc3b2', calm: '#c6e8c8', lively: '#ffd454' }
const EYES: Record<Mood, string> = { flat: 'M21 47 Q31 53 41 49M59 49 Q69 53 79 47', tense: 'M24 37 L39 46 L24 55M76 37 L61 46 L76 55', calm: 'M21 45 Q31 57 41 45M59 45 Q69 57 79 45', lively: 'M21 49 Q31 33 41 49M59 49 Q69 33 79 49' }
/** Le visage d'une humeur, dessiné pour rester lisible en petit. */
export const MoodFace = ({ m, size = 46, className = '' }: { m: Mood; size?: number; className?: string }) => <svg aria-hidden viewBox="0 0 100 100" width={size} height={size} className={`shrink-0 ${className}`}><circle cx="50" cy="50" r="50" fill={DISC[m]} /><g fill="#ff8a6b" opacity=".34"><ellipse cx="20" cy="62" rx="9" ry="6.5" /><ellipse cx="80" cy="62" rx="9" ry="6.5" /></g><g fill="none" stroke="#43203f" strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round"><path d={EYES[m]} />{m === 'flat' && <path d="M41 70 Q50 64 59 70" />}{m === 'tense' && <path d="M35 71 Q41 62 47 69 Q53 76 59 68 Q62 64 65 68" />}{m === 'calm' && <path d="M37 65 Q50 77 63 65" />}{m === 'lively' && <path d="M33 60 Q50 65 67 60 Q66 83 50 83 Q34 83 33 60Z" fill="#8c2f3d" strokeWidth="5" />}</g>{m === 'lively' && <path d="M40 77 Q50 68 60 77 Q56 81 50 81 Q44 81 40 77Z" fill="#ff8a86" />}</svg>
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
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); const st = useRef(get()).current; const play = on(st, 'bet'); const b = useMemo(() => bet(st.days, today(), hour()), [st]); const [m, setM] = useState<Mood | null>(null), [open, setOpen] = useState(false); const tm = useRef<number[]>([]); const done = useRef(onDone); done.current = onDone; const low = useRef<HTMLDivElement>(null); useFit(low, h, !!m); const p = useSpot()
  useEffect(() => { stage({ view: 'bet', mood: 'happy', follow: true, dim: 0, gone: 0 }); return () => tm.current.forEach(clearTimeout) }, [])
  const hit = m === b.mood; const next = () => { tm.current.forEach(clearTimeout); done.current() }; const at = (f: () => void, ms: number) => tm.current.push(window.setTimeout(f, ms))
  const pick = (x: Mood) => { if (m) return; unlock(); setM(x); planDay(x); onPick(); if (!play) { at(next, 250); return } const w = reduced() ? 0 : 850; at(() => { setOpen(true); pop(520) }, w * 0.6); at(() => { if (x === b.mood) { buzz('success'); chime() } else { buzz('light'); pop(300) } stage({ mood: x === b.mood ? 'joy' : 'wow' }) }, w + 260); at(next, w + 3400) }
  const s = m ? betScore(get().days) : null; const ew = p.tall * 0.3
  return (
    <div className="absolute inset-0" role="dialog" aria-modal="true" aria-label={t.bet.t}>
      <Round glass label={t.close} onClick={onClose} className="absolute left-5 text-ink" style={{ top: 'calc(var(--st) + 10px)' }}><X size={20} /></Round>
      <h1 ref={h} tabIndex={-1} className={`h1 rise absolute inset-x-0 px-14 text-center ${light ? 'text-white' : 'text-[#2b1d3f]'}`} style={{ top: 'calc(var(--st) + 14px + 2.6vh)' }}>{t.bet.t}</h1>
      {play && <span aria-hidden className={`absolute z-20 block transition-opacity duration-300 ${m ? 'opacity-0' : ''}`} style={{ left: p.x - ew / 2, top: p.feet - p.tall * 0.215 - ew / 2, width: ew, height: ew }}><Art k="envelope" className="env h-full w-full object-contain drop-shadow-[0_8px_10px_rgba(30,20,60,.32)]" /></span>}
      <div ref={low} className="absolute inset-x-0 bottom-0 px-4" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 8px)' }}>
        {m && play ? <button type="button" onClick={tap(next)} className="rise block w-full rounded-[32px] bg-card px-5 pt-5 pb-4 text-center shadow-(--shadow)">
          <span className="flex items-start justify-center gap-7"><Slot label={t.bet.you}><MoodFace m={m} size={88} className="pop" /></Slot><Slot label={t.bet.pom}><span className="flip block h-[88px] w-[88px]" data-open={open || undefined}><span className="flip-in relative block h-full w-full"><span className="flip-side absolute inset-0 grid place-items-center rounded-full bg-fill"><Art k="envelope" className="h-16 w-16 object-contain" /></span><span className="flip-side flip-back absolute inset-0"><MoodFace m={b.mood} size={88} /></span></span></span></Slot></span>
          <span role="status" className="block" style={{ opacity: open ? 1 : 0, transform: open ? 'none' : 'translateY(8px)', transition: 'opacity .35s .3s, transform .5s .3s var(--spring)' }}><span className="mt-3 block text-[1.625rem] leading-tight font-extrabold tracking-tight">{open ? (hit ? t.bet.hit : t.bet.miss) : '\u00a0'}</span><span className="mt-1 block text-[1rem] font-bold text-ink2">{s!.n <= 1 ? t.bet.first : t.bet.score(s!.hit, s!.n)}</span></span>
        </button>
          : <>{play && <p className={`mb-2.5 text-center text-[.9375rem] font-extrabold ${light ? 'text-white' : 'text-white'}`} style={{ textShadow: '0 1px 8px rgba(20,40,10,.7)' }}>{t.bet.sealed}</p>}<div className="rise grid grid-cols-2 gap-2.5" role="group" aria-label={t.bet.t}>{MOODS.map((x) => <button key={x} type="button" onClick={tap(() => pick(x), 'light')} className="press flex min-h-[74px] items-center gap-3 rounded-[26px] bg-card px-3.5 text-left text-[1.0625rem] leading-tight font-extrabold text-ink shadow-(--shadow)"><MoodFace m={x} size={48} />{t.mood[x]}</button>)}</div></>}
      </div>
    </div>
  )
}
const Slot = ({ label, children }: { label: string; children: React.ReactNode }) => <span className="flex w-[96px] flex-col items-center gap-1.5">{children}<span className="text-[.875rem] font-extrabold text-ink2">{label}</span></span>
export function PlanRows() {
  const t = useT(), nav = useNav(); const d = useStore((s) => dayOf(s)); const row = 'flex w-full items-center gap-3.5 py-3 text-left'
  return <>{d.sign && <button type="button" onClick={tap(() => nav.open({ k: 'pick', what: 'sign' }))} className={row}><span className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-[20px] bg-fill">{d.sign.key ? <SignIcon k={d.sign.key} size={50} /> : <EyeBig />}</span><span className="min-w-0 flex-1"><span className="block text-[.875rem] font-bold text-ink2">{t.plan.sign}</span><span className="block text-[1.125rem] leading-snug font-extrabold first-letter:uppercase">{d.sign.key ? t.sign[d.sign.key] : d.sign.text}</span></span><span className="shrink-0 rounded-full bg-fill px-3 py-1.5 text-[.875rem] font-extrabold">{t.change}</span></button>}
    {d.step && <button type="button" onClick={tap(() => nav.open({ k: 'pick', what: 'step' }))} className={`${row} ${d.sign ? 'border-t border-line' : ''}`}><span className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-[20px] bg-leafsoft text-leaf"><StepIcon size={28} /></span><span className="min-w-0 flex-1"><span className="block text-[.875rem] font-bold text-ink2">{t.plan.step}</span><span className="block text-[1.125rem] leading-snug font-extrabold first-letter:uppercase">{nb(d.step.text)}</span></span><span className="shrink-0 rounded-full bg-fill px-3 py-1.5 text-[.875rem] font-extrabold">{t.change}</span></button>}</>
}
import { Eye } from '../ui/Icons'
const EyeBig = () => <Eye size={28} />
function Plan({ onGo, light }: { onGo: () => void; light: boolean }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); const low = useRef<HTMLDivElement>(null); useFit(low, h); const d = useStore((s) => dayOf(s)); useEffect(() => { stage({ view: 'after', mood: 'happy', dim: 0, follow: true }); const i = setTimeout(() => stage({ gone: 0, puff: 0.55 }), 500); return () => clearTimeout(i) }, [])
  return <div className="absolute inset-0" role="dialog" aria-modal="true" aria-label={t.plan.t}><h1 ref={h} tabIndex={-1} className={`h1 rise absolute inset-x-0 px-6 text-center ${light ? 'text-white' : 'text-[#2b1d3f]'}`} style={{ top: 'calc(var(--st) + 12px)' }}>{t.plan.t}</h1><div ref={low} className="rise absolute inset-x-0 bottom-0 px-4" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 8px)' }}><div className="rounded-[32px] bg-card px-4 pt-2 pb-4 shadow-(--shadow)"><PlanRows />{d.step && !d.step.own && <p className="px-1 pt-1 pb-3 text-[.875rem] leading-snug text-ink2">{t.plan.size(t.size[d.step.size])}</p>}<Btn onClick={onGo}>{t.plan.go}</Btn></div></div></div>
}
function Back({ p, onOk, light }: { p: Proof; onOk: () => void; light: boolean }) {
  const t = useT(); const date = useDate(); const h = useFocusTitle<HTMLHeadingElement>(); useEffect(() => { stage({ view: 'ciel', mark: p.id }); buzz('success'); chime([880, 1174.66, 1318.5]); return () => stage({ mark: null }) }, [p.id])
  return <div className="absolute inset-0" role="dialog" aria-modal="true" aria-label={t.surprise.t}><h1 ref={h} tabIndex={-1} className={`h1 rise absolute inset-x-0 px-6 text-center ${light ? 'text-white' : 'text-white'}`} style={{ top: 'calc(var(--st) + 26px)', textShadow: '0 1px 16px rgba(30,30,90,.5)' }}>{t.surprise.t}</h1><div className="rise absolute inset-x-0 bottom-0 px-4" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 8px)', animationDelay: '.5s' }}><div className="rounded-[32px] bg-card p-5 text-center shadow-(--shadow)"><p className="story text-[1.5rem] leading-[1.2]">{nb(p.text)}</p><p className="mt-2 mb-4 text-[.9375rem] font-bold text-ink2">{t.surprise.on(date(p.day))}</p><Btn onClick={onOk}>{t.surprise.ok}</Btn></div></div></div>
}
export { streak }
