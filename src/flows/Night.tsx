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
import { Art, Btn, nb, Round, tap, useFocusTitle, useNav, useT } from '../ui/kit'
import { X } from '../ui/Icons'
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
  const art = <div className="float relative h-[210px] w-[210px]"><span aria-hidden className="absolute -inset-10 rounded-full" style={{ background: 'radial-gradient(circle,rgba(255,216,150,.36),rgba(255,216,150,0) 66%)' }} /><Art k={ep.current?.obj ?? 'box'} className="pop relative h-full w-full drop-shadow-[0_18px_26px_rgba(6,4,30,.55)]" /></div>
  const e = ep.current; const title = n < 7 ? t.home.ep(n + 1, e?.title ?? '') : t.home.epFree
  if (step === 'sos') return <Sos onBack={() => setStep('proof')} />
  if (step === 'proof') return <ProofOf txt={txt} setTxt={setTxt} onGo={go} onClose={() => nav.flow(null)} />
  if (step === 'listen') return <Listen show={show.current!} label={title} art={art} own={!!w?.voice} voiced={voiced(get())} onExit={() => nav.flow(null)} onEnd={() => { if (e?.choice && on(get(), 'cliff') && !again) setStep('choice'); else after(null) }} />
  if (step === 'choice') return <Choice art={art} c={e!.choice!} onPick={(k) => { buzz('medium'); chime([587.33, 739.99]); after(k) }} />
  return <Wind show={show.current!} last={n === 6} pick={pick} onEnd={() => { setStep('end'); setTimeout(() => nav.flow(null), 5200) }} end={step === 'end'} onClose={() => nav.flow(null)} />
}
function ProofOf({ txt, setTxt, onGo, onClose }: { txt: string; setTxt: (s: string) => void; onGo: (s: string | null) => void; onClose: () => void }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); const st = useStore((s) => s); const d = dayOf(st); const day = st.proofs.filter((p) => p.day === today() && p.kind !== 'start'); const sug = [...day.map((p) => clean(p.text)), ...(d.seen?.length && d.sign ? [t.night.sign(d.sign.key ? t.sign[d.sign.key] : (d.sign.text ?? ''), d.seen.length)] : []), ...(d.step && !d.done ? [t.night.step(mine(d.step.text, st.lang))] : []), ...t.night.ideas].filter((x, i, a) => a.indexOf(x) === i).slice(0, 6)
  return <div className="absolute inset-0 flex flex-col text-white" role="dialog" aria-modal="true" aria-label={t.night.t}>
    <header className="shrink-0 px-4" style={{ paddingTop: 'calc(var(--st) + 12px)' }}><Round label={t.close} onClick={onClose} className="!bg-white/18"><X size={20} /></Round></header>
    <div className="scroll min-h-0 flex-1 px-5 pt-2 pb-4"><Art k="box" className="float mx-auto h-[clamp(72px,14vh,124px)] w-28 object-contain drop-shadow-[0_14px_20px_rgba(6,4,30,.5)]" /><h1 ref={h} tabIndex={-1} className="h1 mt-2 text-center">{t.night.t}</h1><p className="mx-auto mt-2 max-w-[21rem] text-center text-[1.0625rem] leading-snug font-bold opacity-85 text-balance">{t.night.sub}</p>
      <textarea rows={2} value={txt} onChange={(e) => setTxt(e.target.value.replace(/\n/g, ' ').slice(0, 140))} placeholder={t.night.ph} aria-label={t.night.t} enterKeyHint="done" className="story mt-5 w-full rounded-[26px] bg-[#fff8ea] px-5 py-4 text-[1.375rem] leading-[1.25] text-[#33244a] placeholder:text-[#7a6d86]" />
      <div className="mt-3 flex flex-wrap gap-2">{sug.map((x) => <button key={x} type="button" aria-pressed={clean(txt) === x} onClick={tap(() => setTxt(x), 'light')} className="press min-h-11 rounded-[22px] px-4 py-2 text-left text-[.9375rem] leading-tight font-bold" style={{ background: clean(txt) === x ? '#ffc531' : 'rgba(255,255,255,.17)', color: clean(txt) === x ? '#3a2300' : '#fff' }}>{nb(x)}</button>)}</div></div>
    <footer className="shrink-0 px-5" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 4px)', marginBottom: 'var(--kb)' }}><Btn disabled={clean(txt).length < 2} onClick={() => onGo(txt)}>{t.night.go}</Btn><button type="button" onClick={tap(() => onGo(null))} className="mt-1 min-h-11 w-full text-[1rem] font-bold opacity-85">{t.night.none}</button></footer>
  </div>
}
function Choice({ art, c, onPick }: { art: React.ReactNode; c: [string, string]; onPick: (k: 0 | 1) => void }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); return <div className="absolute inset-0 text-white" role="dialog" aria-modal="true" aria-label={t.night.now}><div className="absolute inset-x-0 flex justify-center" style={{ top: 'max(13%, calc(var(--st) + 72px))' }}>{art}</div><div className="absolute inset-x-0 bottom-0 px-5" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 12px)' }}><h1 ref={h} tabIndex={-1} className="h1 rise mb-5 text-center">{t.night.now}</h1>{c.map((x, i) => <button key={x} type="button" onClick={tap(() => onPick(i as 0 | 1), 'light')} className="press rise story mb-3 flex min-h-[78px] w-full items-center justify-center rounded-[28px] border border-white/25 bg-white/14 px-6 text-center text-[1.375rem] leading-tight" style={{ animationDelay: `${0.15 + i * 0.12}s` }}>{nb(x)}</button>)}</div></div>
}
function Wind({ show, onEnd, end, last, onClose }: { show: Show; onEnd: () => void; end: boolean; last: boolean; pick: 0 | 1 | null; onClose: () => void }) {
  const t = useT(); if (end) return <button type="button" onClick={onClose} className="fade absolute inset-0 grid place-items-center px-8 text-center text-white" aria-label={t.close}><span><span className="story block text-[1.75rem]">{last ? t.night.tmr : t.night.next}</span></span></button>
  return <Listen show={show} label="" onEnd={onEnd} onExit={onClose} />
}
