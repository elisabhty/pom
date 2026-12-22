// Le soir : une chose vraie de la journée, puis l'épisode qui l'emporte un an plus tard.
import { useEffect, useRef, useState } from 'react'
import { dayOf, get, hear, mainWish, on, patchDay, prove, set, today, useStore, water } from '../lib/store'
import { stamp } from '../lib/clock'
import { episode, windDown, type Piece } from '../story/compose'
import { clean, distress, mine } from '../story/words'
import { ambFor, context, usedProofs, voiced } from '../lib/story'
import { addDays } from '../lib/growth.js'
import { Show, unlock, type Amb } from '../voice/show'
import { hush, warm } from '../voice/voice'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { stage } from '../ui/stage'
import { Art, Btn, Chip, Foot, nb, Round, Say, Sous, tap, useFocusTitle, useFondu, useNav, useT } from '../ui/kit'
import { Play, X } from '../ui/Icons'
import { Listen } from './Listen'
import { Sos } from './Doubt'
type Ep = ReturnType<typeof episode>
const AMB: Record<number, [Amb, Amb]> = { 2: ['pluie', 'foret'], 3: ['nuit', 'nuit'] }
export function Night({ again }: { again?: boolean }) {
  const nav = useNav(), t = useT(); const st0 = useRef(get()).current; const d0 = dayOf(st0); const n = again && d0.night ? d0.night.n : st0.season.n; const [step, setStep] = useState<'proof' | 'listen' | 'choice' | 'wind' | 'end' | 'sos'>(again ? 'listen' : 'proof'); const show = useRef<Show | null>(null), ep = useRef<(Ep & Piece) | null>(null); const w = mainWish(st0); const [pick, setPick] = useState<0 | 1 | null>(null)
  const [txt, setTxt] = useState(''); const own = useRef<string | null>(null)
  useEffect(() => { stage({ view: 'night', night: true, dim: step === 'wind' || step === 'end' ? 0.9 : step === 'proof' ? 0.32 : 0.28 }) }, [step])
  useEffect(() => { warm(get().lang); return () => { show.current?.stop(); hush(); stage({ night: false, dim: 0 }) } }, [])
  const ctx = (note: string | null) => { const c = context(get()); return { ...c, proofs: note ? [{ text: note, ago: 0, wd: 0 }] : [] } }
  const play = (note: string | null) => { const st = get(); const prev = (st.season.picks[n - 1] ?? 0) as 0 | 1; const e = episode(ctx(note), n, prev) as Ep & Piece; ep.current = e; const amb = AMB[n]?.[prev] ?? ambFor(st) ?? 'nuit'; const s = new Show(e.lines, { lang: st.lang, own: w?.voice ? w.id : null, amb, music: st.music }); s.prepare(); show.current = s; setStep('listen') }
  if (again && !show.current) play(st0.proofs.find((p) => p.day === today())?.text ?? null)
  const go = (v: string | null) => {
    unlock(); const x = v ? clean(v) : ''; if (x && distress(x)) { setStep('sos'); return } let note: string | null = null
    if (x) { const same = get().proofs.find((p) => p.day === today() && clean(p.text) === x); note = same ? same.text : prove(x, 'note').text } own.current = note; water(); play(note)
  }
  const after = (k: 0 | 1 | null) => {
    const e = ep.current!; const fin = !again; if (fin) { const st = get(); const picks = [...st.season.picks]; picks[n] = (k ?? (n % 2)) as 0 | 1; patchDay({ night: { n, id: e.script, at: stamp(), ...(k != null ? { pick: k } : {}) } }); hear([...e.used, e.script, ...usedProofs(st, e.lines)]); set({ season: { n: n + 1, picks, letter: n === 6 ? addDays(today(), 1) : st.season.letter } }) }
    setPick(k); show.current?.stop(false); const st = get(); const s = new Show(windDown(context(st), n, k), { lang: st.lang, amb: 'nuit', music: st.music, slow: 1.35 }); s.prepare(); show.current = s; setStep('wind')
  }
  const art = <div className="float relative h-[clamp(170px,32cqh,270px)] w-[clamp(170px,32cqh,270px)]"><span aria-hidden className="absolute -inset-10 rounded-full" style={{ background: 'radial-gradient(circle,rgba(255,216,150,.36),rgba(255,216,150,0) 66%)' }} /><Art k={ep.current?.obj ?? 'box'} className="pop relative h-full w-full drop-shadow-[0_18px_26px_rgba(6,4,30,.55)]" /></div>
  const e = ep.current; const title = n < 7 ? t.home.ep(n + 1, e?.title ?? '') : t.home.epFree
  if (step === 'sos') return <Sos onBack={() => setStep('proof')} />
  if (step === 'proof') return <ProofOf txt={txt} setTxt={setTxt} onGo={go} onClose={() => nav.flow(null)} />
  if (step === 'listen') return <Listen show={show.current!} label={title} art={art} own={!!w?.voice} voiced={voiced(get())} onExit={() => nav.flow(null)} onEnd={() => { if (e?.choice && on(get(), 'cliff') && !again) setStep('choice'); else after(null) }} />
  if (step === 'choice') return <Choice art={art} c={e!.choice!} onPick={(k) => { buzz('medium'); chime([587.33, 739.99]); after(k) }} />
  return <Wind show={show.current!} last={n === 6} pick={pick} onEnd={() => { setStep('end'); setTimeout(() => nav.flow(null), 5200) }} end={step === 'end'} onClose={() => nav.flow(null)} />
}
function ProofOf({ txt, setTxt, onGo, onClose }: { txt: string; setTxt: (s: string) => void; onGo: (s: string | null) => void; onClose: () => void }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); const corps = useRef<HTMLDivElement>(null); useFondu(corps); const st = useStore((s) => s); const d = dayOf(st); const day = st.proofs.filter((p) => p.day === today() && p.kind !== 'start'); const sug = [...day.map((p) => clean(p.text)), ...(d.seen?.length && d.sign ? [t.night.sign(d.sign.key ? t.sign[d.sign.key] : (d.sign.text ?? ''), d.seen.length)] : []), ...(d.step && !d.done ? [t.night.step(mine(d.step.text, st.lang))] : []), ...t.night.ideas].filter((x, i, a) => a.indexOf(x) === i).slice(0, 6)
  const ok = clean(txt).length > 1
  return <div className="nuit absolute inset-0 flex flex-col" role="dialog" aria-modal="true" aria-label={t.night.t}>
    <header className="pointer-events-none relative z-10 shrink-0 px-5" style={{ paddingTop: 'calc(var(--st) + 10px)' }}><Round glass className="pointer-events-auto" label={t.close} onClick={onClose}><X size={19} /></Round></header>
    {/* le défilement remonte sous l'en-tête : la boîte flotte sans être coupée */}
    <div ref={corps} className="scroll -mt-14 min-h-0 flex-1 px-6 pt-14 pb-4 text-center"><Art k="box" className="float mx-auto -mt-3 h-[clamp(84px,17cqh,150px)] w-40 object-contain drop-shadow-[0_18px_24px_rgba(6,4,30,.55)]" /><Say ref={h} text={t.night.t} className="h1 mt-3" /><Sous delay={0.3} className="mx-auto mt-2.5 max-w-[20rem] text-[1.0625rem] leading-[1.38] text-balance opacity-80">{t.night.sub}</Sous>
      <textarea rows={2} value={txt} onChange={(e) => setTxt(e.target.value.replace(/\n/g, ' ').slice(0, 140))} placeholder={t.night.ph} aria-label={t.night.t} enterKeyHint="done" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }} className="mots mt-7 block w-full bg-transparent text-center text-[clamp(1.7rem,8cqw,2.35rem)] leading-[1.12] text-[#ffe9bd] placeholder:text-white/40" style={{ outline: 'none' }} />
      <div className="mt-5 flex flex-wrap justify-center gap-2">{sug.map((x, i) => <Chip key={x} glass delay={0.35 + i * 0.05} on={clean(txt) === x} onClick={() => setTxt(x)} className="rise !text-center !text-[.9375rem]">{nb(x)}</Chip>)}</div></div>
    <footer className="shrink-0 px-6 pt-2" style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 12px)', marginBottom: 'var(--kb)' }}>{ok ? <Btn key="go" className="pop" onClick={() => onGo(txt)}><Play size={20} />{t.night.go}</Btn> : <Btn key="no" kind="glass" onClick={() => onGo(null)}>{t.night.none}</Btn>}</footer>
  </div>
}
function Choice({ art, c, onPick }: { art: React.ReactNode; c: [string, string]; onPick: (k: 0 | 1) => void }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); return <div className="nuit absolute inset-0" role="dialog" aria-modal="true" aria-label={t.night.now}><div className="absolute inset-x-0 flex justify-center" style={{ top: 'max(12.5%, calc(var(--st) + 72px))' }}>{art}</div><Foot className="!px-5 text-center"><Say ref={h} text={t.night.now} className="h1 mb-6" />{c.map((x, i) => <button key={x} type="button" onClick={tap(() => onPick(i as 0 | 1), 'light')} className="glass press rise mots mb-3 flex min-h-[84px] w-full items-center justify-center rounded-[34px] px-7 text-center text-[1.5rem] leading-[1.12]" style={{ animationDelay: `${0.25 + i * 0.12}s` }}>{nb(x)}</button>)}</Foot></div>
}
function Wind({ show, onEnd, end, last, onClose }: { show: Show; onEnd: () => void; end: boolean; last: boolean; pick: 0 | 1 | null; onClose: () => void }) {
  const t = useT(); if (end) return <button type="button" onClick={onClose} className="nuit fade absolute inset-0 grid place-items-center px-8 text-center" aria-label={t.close}><Say tag="p" text={last ? t.night.tmr : t.night.next} step={0.12} /></button>
  return <Listen show={show} label="" onEnd={onEnd} onExit={onClose} />
}
