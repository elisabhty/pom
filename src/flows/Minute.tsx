// La minute : le pari, l'écoute écrite à l'instant, le souffle, le plan. Quatre gestes, une seule scène. Ou sa version courte, à lire.
import { useEffect, useMemo, useRef, useState } from 'react'
import { dayOf, get, hear, mainWish, patchDay, set, today, useStore, water, type Proof } from '../lib/store'
import { bet, betScore, mainWish as mw, nextAsk, topicFor, topLever } from '../brain/brain'
import { softOf } from '../story/topics'
import { clean } from '../story/words'
import { bref, minute, type Piece } from '../story/compose'
import { MOODS, type Mood } from '../story/types'
import { ambFor, context, firstPlan, joue, planDay, surprise, usedProofs, voiced } from '../lib/story'
import { hour } from '../lib/clock'
import { Show, unlock } from '../voice/show'
import { hush, warm } from '../voice/voice'
import { buzz, planReminders } from '../lib/native'
import { chime, pop } from '../lib/sfx'
import { reduced } from '../ui/Pom'
import { stage, useFit, useStage } from '../ui/stage'
import { useSpot } from '../ui/World'
import { Art, base, Btn, Foot, Fuite, LIT, nb, Round, Say, Sous, SignIcon, taille, tap, useDate, useFocusTitle, useNav, useT } from '../ui/kit'
import { Chev, Eye, Pen, X } from '../ui/Icons'
import { QUAND } from '../sheets/Plan'
import { quand } from '../screens/Home'
import { usePhoto } from '../lib/photo'
import { Blow } from './Blow'
import { Listen } from './Listen'
/** Une humeur, jouée par un petit Pom. */
export const MiniPom = ({ m, className = '' }: { m: Mood; className?: string }) => <img src={`${base}pom/m-${m}.webp`} alt="" draggable={false} width={330} height={400} className={`h-auto ${className}`} />
export function Minute({ light, short }: { light: boolean; short?: boolean }) {
  const nav = useNav(), t = useT(); const start = useRef(get()).current; const [step, setStep] = useState<'bet' | 'bref' | 'listen' | 'blow' | 'plan' | 'back'>(short ? 'bref' : dayOf(start).mood ? 'listen' : 'bet'); const show = useRef<Show | null>(null), piece = useRef<Piece | null>(null); const [back, setBack] = useState<Proof | null>(null); const w = mainWish(start); const photo = usePhoto(w?.photo ? w.id : null)
  const prep = () => { if (show.current) return show.current; const st = get(); piece.current = minute(context(st)); const s = new Show(piece.current.lines, { lang: st.lang, own: mw(st)?.voice ? w!.id : null, amb: ambFor(st), music: st.music }); s.prepare(); show.current = s; return s }
  useEffect(() => { warm(get().lang); return () => { show.current?.stop(); hush() } }, [])
  const heard = (k: number) => { const p = piece.current; if (!p) return; patchDay({ heard: Math.max(dayOf(get()).heard ?? 0, k), script: p.script }); if (k > 0.5) hear([...p.used, p.script, ...usedProofs(get(), p.lines)]) }
  const quit = () => { if (show.current && step === 'listen') heard(show.current.progress); nav.flow(null) }
  const finish = () => { patchDay({ blown: true }); water(); const s = surprise(); if (s) { setBack(s); patchDay({ back: s.id }); setStep('back') } else end() }
  const end = () => { nav.flow(null); const st = get(), k = 'd:' + today(); const ask = nextAsk(st); if (ask && Object.keys(st.days).length > 1 && !st.asked.includes(k)) { set({ asked: [...st.asked.filter((x) => !x.startsWith('d:')), k] }); setTimeout(() => nav.open({ k: 'ask', ask }), 500) } }
  const d = useStore((s) => dayOf(s)); const L = d.lever ?? 'future'; const why = useMemo(() => { const st = get(); return d.lever === 'care' ? '' : d.tried ? t.listen.tried : topLever(st.days)?.best.lever === d.lever ? t.listen.best : t.listen.plain }, [d.lever, d.tried, t])
  if (step === 'bref') return <Bref onClose={quit} onOk={() => { patchDay({ blown: true }); water(); nav.flow(null) }} />
  if (step === 'bet') return <Bet light={light} onClose={quit} onDone={() => setStep('listen')} onPick={() => prep()} />
  if (step === 'listen') return <Stage v="listen"><Listen show={prep()} label={t.lever[L]} why={why} photo={photo} grow={[0.5, 1]} own={!!w?.voice} voiced={voiced(get())} onExit={quit} onSkip={() => { heard(show.current!.progress); show.current!.stop(false); setStep('blow') }} onEnd={() => { heard(1); setStep('blow') }} /></Stage>
  if (step === 'blow') return <Blow text={w?.text ?? ''} light={light} onDone={() => { show.current?.stop(); /* la minute compte dès le souffle, même si on ferme avant « C'est parti » */ patchDay({ blown: true }); water(); if (d.sign || d.step) setStep('plan'); else finish() }} />
  if (step === 'plan') return <Plan onGo={finish} light={light} />
  return <Back p={back!} light={light} onOk={end} />
}
/** La version à lire : le vœu, l'image du jour, le pas, un geste. Sans son, sur fond sombre : vingt secondes dans le bus ou entre deux clientes. */
function Bref({ onClose, onOk }: { onClose: () => void; onOk: () => void }) {
  const t = useT(), nav = useNav(); const h = useFocusTitle<HTMLHeadingElement>(); useEffect(() => { const st = get(); if (!dayOf(st).step && !dayOf(st).sign) firstPlan(false); /* le ciel de l'heure qu'il est, assombri : on lit bien, et le matin reste le matin */ stage({ view: 'night', night: false, dim: 0.62 }); return () => stage({ dim: 0 }) }, [])
  const st = useStore((s) => s), d = dayOf(st), w = mainWish(st), soft = softOf(topicFor(w, st)); const image = useRef(bref(context(st))).current; const q = st.when ? (st.when.k === 'own' ? clean(st.when.text ?? '') : t.bref.w[st.when.k]) : ''; const l = (i: number) => ({ animationDelay: `${0.35 + i * 0.55}s` })
  return <div className="nuit absolute inset-0 flex flex-col" role="dialog" aria-modal="true" aria-label={t.home.short}>
    <header className="relative z-10 shrink-0 px-5" style={{ paddingTop: 'calc(var(--st) + 10px)' }}><Round glass label={t.close} onClick={onClose}><X size={19} /></Round></header>
    <div className="scroll flex min-h-0 flex-1 flex-col px-7"><div className="my-auto py-6 text-center"><h1 ref={h} tabIndex={-1} className="sr-only">{t.home.short}</h1>
      {image.back && <p className="rise mb-6 text-[1.0625rem] opacity-90" style={l(-0.4)}>{nb(image.back)}</p>}
      {w && <p className="dire rise !text-[clamp(1.6rem,7.6cqw,2.15rem)] !leading-[1.12] text-[#ffe3a6]" style={l(0)}>{nb(w.text)}</p>}{w && soft !== 'loss' && <p className="rise mt-2 text-[1.0625rem] opacity-75" style={l(0.4)}>{t.bref.say}</p>}
      <p className="dire rise mt-7 !text-[clamp(1.4rem,6.4cqw,1.8rem)] !leading-[1.2]" style={l(1)}>{image.lines.map((x) => <span key={x} className="block">{nb(x)}</span>)}</p>
      <p className="rise mt-7 text-[1.1875rem] leading-[1.4] opacity-90" style={l(2)}>{soft ? t.bref.air : t.bref.body}</p>
      {d.step && <p className="rise mt-7 text-[1.1875rem] leading-[1.35] font-extrabold" style={l(3)}>{nb(t.bref.step(q, clean(d.step.text)))}</p>}</div></div>
    <footer className="rise shrink-0 px-6 pt-2" style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 12px)', /* les boutons arrivent après le pas : on sait ce qu'on garde */ animationDelay: '2.2s' }}><Btn onClick={() => { hear(image.used); onOk() }}>{t.bref.keep}</Btn>{d.step && <Btn kind="plain" className="mt-1" onClick={() => nav.open({ k: 'pick', what: 'step' })}>{t.change}</Btn>}</footer>
  </div>
}
function Stage({ v, children }: { v: 'listen'; children: React.ReactNode }) { useEffect(() => { stage({ view: v, gone: 0, dim: 0.46, follow: false }); return () => stage({ breath: null, dim: 0 }) }, [v]); return <>{children}</> }
/** Le pari scellé : Pom tient l'enveloppe. La personne répond, les deux visages se comparent, et rien n'avance sans elle. */
function Bet({ light, onClose, onPick, onDone }: { light: boolean; onClose: () => void; onPick: () => void; onDone: () => void }) {
  const t = useT(), nav = useNav(); const h = useFocusTitle<HTMLHeadingElement>(); const st = useRef(get()).current; const play = joue(st); const b = useMemo(() => bet(st.days, today(), hour()), [st]); const first = useRef(!Object.values(st.days).some((x) => x.bet)).current; const [m, setM] = useState<Mood | null>(null), [open, setOpen] = useState(false); const tm = useRef<number[]>([]); const done = useRef(onDone); done.current = onDone; const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head, `${m}${open}`); const p = useSpot()
  useEffect(() => { stage({ view: 'bet', mood: 'happy', follow: true, dim: 0, gone: 0 }); return () => tm.current.forEach(clearTimeout) }, [])
  const hit = m === b.mood; const next = () => { tm.current.forEach(clearTimeout); done.current() }; const at = (f: () => void, ms: number) => tm.current.push(window.setTimeout(f, ms)); const skip = () => { unlock(); planDay(null); onPick(); next() }
  const pick = (x: Mood) => { if (m) return; unlock(); setM(x); planDay(x); onPick(); if (!play) { at(next, 250); return } /* à plat : pas de jeu, juste un mot */ if (x === 'flat') { stage({ mood: 'calm' }); at(next, 1900); return } const w = reduced() ? 0 : 850; at(() => { setOpen(true); pop(520) }, w * 0.6); at(() => { if (x === b.mood) { buzz('success'); chime() } else { buzz('light'); pop(300) } stage({ mood: x === b.mood ? 'joy' : 'wow' }) }, w + 260) }
  const doux = m === 'flat' && play; const s = m ? betScore(get().days) : null; const ew = p.tall * 0.25, vu = m && play && open
  const say = vu ? (hit ? t.bet.hit : t.bet.miss) : doux ? t.bet.flat : t.bet.t, sub = vu ? (hit ? (s!.n <= 1 ? t.bet.first : t.bet.score(s!.hit, s!.n)) : `${t.bet.said(t.mood[b.mood])}${s!.n > 1 ? ` ${t.bet.score(s!.hit, s!.n)}.` : ''}`) : play && !doux ? (first ? t.bet.why : t.bet.sealed) : ''
  return (
    <div className={`${light ? 'nuit' : 'jour'} absolute inset-0`} role="dialog" aria-modal="true" aria-label={t.bet.t}>
      <header className="absolute inset-x-0 z-10 flex items-center justify-between px-5" style={{ top: 'calc(var(--st) + 10px)' }}><Round glass label={t.close} onClick={onClose}><X size={19} /></Round>{!m && <button type="button" onClick={tap(skip)} className="glass press fade min-h-[46px] rounded-full px-5 text-[1rem] font-semibold" style={{ animationDelay: '.6s' }}>{t.bet.skip}</button>}</header>
      <div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 70px)' }}><div role={m ? 'status' : undefined}><Say ref={h} key={say} text={say} /></div>{sub && <Sous key={sub} delay={0.35} className="mx-auto mt-2 max-w-[21rem] text-[1.0625rem] leading-[1.36] text-balance opacity-85">{nb(sub)}</Sous>}</div>
      {play && <span aria-hidden className={`absolute z-20 block transition-all duration-500 ${m ? 'translate-y-10 scale-75 opacity-0' : ''}`} style={{ left: p.x - ew / 2, top: p.feet - p.tall * 0.215 - ew / 2, width: ew, height: ew }}><Art k="envelope" className="env h-full w-full object-contain drop-shadow-[0_8px_10px_rgba(30,20,60,.32)]" /></span>}
      <Foot ref={low} className="!px-3">
        {m && play && !doux ? <><div className="mx-auto flex w-full items-end justify-center gap-4"><Slot label={t.bet.you} m={t.mood[m]}><MiniPom m={m} className="w-full" /></Slot><Slot label={t.bet.pom} m={open ? t.mood[b.mood] : '…'}><span className="flip block w-full" data-open={open || undefined} style={{ aspectRatio: '330/400' }}><span className="flip-in relative block h-full w-full"><span className="flip-side absolute inset-0 grid place-items-center"><Art k="envelope" className="w-[78%] drop-shadow-[0_10px_12px_rgba(20,10,40,.35)]" /></span><span className="flip-side flip-back absolute inset-0"><MiniPom m={b.mood} className="w-full" /></span></span></span></Slot></div><div className="px-2.5 pt-4" style={{ opacity: open ? 1 : 0, transition: 'opacity .5s .35s' }}><Btn disabled={!open} onClick={next}>{t.bet.go}</Btn>{!hit && !first && <button type="button" onClick={tap(() => { const { off } = get(); set({ off: [...off.filter((x) => x !== 'bet'), 'bet'] }); nav.toast(t.bet.stopped, () => set({ off })); next() })} className="press mx-auto mt-1 flex min-h-11 items-center px-5 text-[1rem] font-medium text-[#fff8ec]" style={{ textShadow: '0 1px 7px rgba(16,28,8,.85)' }}>{t.bet.stop}</button>}</div></>
          : <Fuite><div className="grid grid-cols-4" role="group" aria-label={t.bet.t}>{MOODS.map((x, i) => <button key={x} type="button" disabled={!!m} onClick={tap(() => pick(x), 'light')} className="press flex min-w-0 flex-col items-center" style={{ animation: `rise .7s ${0.35 + i * 0.07}s var(--spring) backwards`, ...(m ? { opacity: m === x ? 1 : 0, transition: 'opacity .3s', animation: 'none' } : {}) }}><span className="relative block w-[92%]"><span aria-hidden className="absolute bottom-[1%] left-1/2 h-[7%] w-[46%] -translate-x-1/2 rounded-full bg-[#14290f]/50 blur-[5px]" /><MiniPom m={x} className="relative w-full" /></span><span className="glass nacre mt-1.5 grid min-h-[34px] w-[94%] place-items-center rounded-full px-1 text-center text-[.8125rem] leading-[1.08] font-semibold tracking-[-.01em]">{t.mood[x]}</span></button>)}</div></Fuite>}
      </Foot>
    </div>
  )
}
/** Un visage, qui c'est, et ce qu'il dit : jamais deux têtes sans un mot. */
const Slot = ({ label, m, children }: { label: string; m: string; children: React.ReactNode }) => <span className="visage flex w-[36%] flex-col items-center" style={{ animation: 'pop .5s .16s var(--spring) backwards' }}>{children}<span className="glass nacre mt-1.5 flex flex-col items-center rounded-[22px] px-4 py-1.5 text-center"><span className="text-[.75rem] leading-tight opacity-70">{label}</span><span className="text-[.9375rem] leading-tight font-extrabold">{m}</span></span></span>
/** Le plan : le petit pas en grand, puis le moment. Le clin d'œil n'est qu'une ligne. */
function Plan({ onGo, light }: { onGo: () => void; light: boolean }) {
  const t = useT(), nav = useNav(); const h = useFocusTitle<HTMLHeadingElement>(); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); const st = useStore((s) => s), d = dayOf(st); const demande = useRef(!st.when && !st.asked.includes('when')).current; useFit(low, head, `${!!d.sign}${st.when?.k ?? ''}`); const toit = useStage((s) => s.fits.flow[1]); useEffect(() => { stage({ view: 'after', mood: 'happy', dim: 0, follow: true }); const i = setTimeout(() => stage({ gone: 0, puff: 0.55 }), 500); return () => clearTimeout(i) }, [])
  const garde = d.step?.own || d.step?.picked; const go = () => { if (d.step && demande) set((s) => ({ asked: [...s.asked, 'when'] })); void planReminders(); onGo() }
  const pilule = 'press flex min-h-9 items-center gap-1 rounded-full px-3.5 text-[.9375rem] font-semibold'
  return <div className={`${light ? 'nuit' : 'jour'} absolute inset-0`} role="dialog" aria-modal="true" aria-label={t.plan.t}><div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 40px)' }}><Say ref={h} text={d.step && garde ? t.plan.kept : d.step ? t.plan.t : t.plan.sign} />{d.step && !garde && <Sous delay={0.35} className="mt-2 text-[1rem] opacity-80 text-balance">{t.plan.size(t.size[d.step.size])}</Sous>}</div>
    <Foot ref={low} className="!px-5"><div className="glass nacre rise flex flex-col rounded-[38px] p-2.5" style={{ maxHeight: `calc(100cqh - ${Math.round(toit)}px - max(var(--sb), 14px) - 18px)` }}><div className="scroll min-h-0 flex-1 rounded-[28px]">
      {d.step && <div className="px-3 pt-2"><button type="button" onClick={tap(() => nav.open({ k: 'pick', what: 'step' }))} className="press flex w-full items-start gap-3 text-left"><span className={`min-w-0 flex-1 ${d.step.own ? 'mots text-[1.5625rem] leading-[1.14]' : 'text-[1.375rem] leading-[1.18] font-extrabold tracking-[-.02em] first-letter:uppercase'}`}>{nb(d.step.text)}</span><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink/7"><Pen size={18} /><span className="sr-only">{t.change}</span></span></button>
        {demande ? <div className="mt-3.5"><p className="mb-2 text-[.9375rem] opacity-75">{t.when.t}</p><div role="group" aria-label={t.when.t} className="puces">{QUAND.map((k) => { const me = st.when?.k === k; return <button key={k} type="button" aria-pressed={me} onClick={tap(() => (k === 'own' ? nav.open({ k: 'when' }) : set({ when: { k } })), 'light')} className={`${pilule} ${me ? '' : 'bg-ink/7'}`} style={me ? LIT : undefined}>{k === 'own' && st.when?.k === 'own' ? quand(t, st.when) : t.when[k]}</button> })}</div></div>
          : <button type="button" onClick={tap(() => nav.open({ k: 'when' }))} className={`${pilule} mt-3 -ml-1 bg-ink/7`}>{st.when ? quand(t, st.when) : t.when.t}<Chev size={14} className="mt-px rotate-90 opacity-70" /></button>}</div>}
      {d.sign && !(d.step && demande && taille() > 1.2) && <button type="button" onClick={tap(() => nav.open({ k: 'pick', what: 'sign' }))} className={`press flex w-full items-center gap-2.5 rounded-[24px] bg-ink/[.055] py-1.5 pr-3.5 pl-1.5 text-left ${d.step ? 'mt-3.5' : ''}`}><span className="grid h-12 w-12 shrink-0 place-items-center">{d.sign.key ? <SignIcon k={d.sign.key} size={44} className="drop-shadow-[0_4px_5px_rgba(40,24,80,.24)]" /> : <Eye size={24} />}</span><span className="min-w-0 flex-1"><span className="block text-[.9375rem] leading-[1.22] font-semibold">{nb(t.home.wink(d.sign.key ? t.sign[d.sign.key] : clean(d.sign.text ?? '')))}</span><span className="block text-[.8125rem] leading-[1.25] opacity-75">{t.home.winkSub}</span></span><Chev size={16} className="shrink-0 opacity-45" /><span className="sr-only">{t.change}</span></button>}
      </div><Btn className="mt-3 shrink-0" onClick={go}>{t.plan.go}</Btn></div></Foot></div>
}
function Back({ p, onOk }: { p: Proof; onOk: () => void; light: boolean }) {
  const t = useT(); const date = useDate(); const h = useFocusTitle<HTMLHeadingElement>(); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head); useEffect(() => { stage({ view: 'aigrette', mark: p.id }); buzz('success'); chime([880, 1174.66, 1318.5]); return () => stage({ mark: null }) }, [p.id])
  return <div className="absolute inset-0" role="dialog" aria-modal="true" aria-label={t.surprise.t}><div ref={head} className="nuit halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 40px)' }}><Say ref={h} text={t.surprise.t} /></div><Foot ref={low} className="jour !px-5"><div className="glass nacre rise rounded-[38px] p-5 text-center" style={{ animationDelay: '.5s' }}><p className="mots text-[1.625rem] leading-[1.16]">{nb(p.text)}</p><p className="mt-2 mb-5 text-[.9375rem] opacity-75">{t.surprise.on(date(p.day))}</p><Btn onClick={onOk}>{t.surprise.ok}</Btn></div></Foot></div>
}
