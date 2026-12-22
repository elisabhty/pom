import { useEffect, useRef, useState } from 'react'
import { get, mainWish, patchWish, prove, set, today, useStore } from '../lib/store'
import { nextStage, STAGE_AT, stageOf } from '../lib/growth.js'
import { dropVoice, loadVoice, saveVoice } from '../lib/db'
import { recordVoice, type Recorder } from '../lib/mic'
import { forgetPhoto, keepPhoto, usePhoto } from '../lib/photo'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { alone, at, clean, distress, flip, sentence } from '../story/words'
import { FEELS, type Feel } from '../story/types'
import type { Ask } from '../brain/brain'
import { Btn, Champ, Chip, nb, Plant, Pose, Sheet, tap, useDate, useNav, useT } from '../ui/kit'
import { Again, Camera, Check, Chev, Mic, Play, Share, Stop, Trash } from '../ui/Icons'
import { Sos } from '../flows/Doubt'
import { Pas } from '../flows/Welcome'
import { Anneau } from '../screens/Terre'
export function WishSheet({ id }: { id: string }) {
  const t = useT(), nav = useNav(), date = useDate(); const w0 = useStore((s) => s.wishes.find((x) => x.id === id)), w1 = useRef(w0), w = w0 ?? w1.current; if (w0) w1.current = w0; const main = useStore((s) => mainWish(s)?.id), live = useStore((s) => s.wishes.filter((x) => !x.arrived).length), lang = useStore((s) => s.lang); if (!w) return null
  const stg = w.arrived ? 4 : stageOf(w.days), nx = nextStage(w.days), from = STAGE_AT[stg], to = nx ? STAGE_AT[nx.stage] : from, k = nx ? (w.days.length - from) / (to - from) : 1
  const del = () => { const all = get().wishes, m = get().main; set({ wishes: all.filter((x) => x.id !== id), main: m === id ? null : m }); nav.close(); const tm = setTimeout(() => { void dropVoice(id); void dropVoice('ph-' + id); forgetPhoto(id) }, 6500); nav.toast(t.wish.deleted, () => { clearTimeout(tm); set({ wishes: all, main: m }) }) }
  const row = (a: Ask, label: string, v?: string) => <button key={a} type="button" onClick={tap(() => nav.open({ k: 'ask', ask: a }))} className="flex min-h-[58px] w-full items-center gap-3 py-2.5 text-left active:opacity-60"><span className="w-[32%] shrink-0 text-[.9375rem] leading-tight text-ink2">{label}</span><span className={`min-w-0 flex-1 text-[1.0625rem] leading-snug font-medium ${v ? '' : 'text-ink3'}`}>{v || t.wish.empty}</span><Chev size={17} className="shrink-0 text-ink3" /></button>
  return (
    <Sheet title={w.text} hideTitle onClose={nav.close} tall foot={!w.arrived ? <Btn onClick={() => nav.swap({ k: 'arrived', id })}><Check size={18} />{t.wish.arrived}</Btn> : undefined}>
      <div className="relative flex flex-col items-center text-center"><span aria-hidden className="absolute top-2 h-52 w-72 rounded-full" style={{ background: 'radial-gradient(closest-side,rgba(255,214,130,.55),rgba(255,214,130,0))' }} /><Plant stage={stg} h={stg < 2 ? 'clamp(120px,19cqh,160px)' : 'clamp(160px,28cqh,236px)'} />
        <p aria-hidden className="mots mt-5 text-[2.125rem] leading-[1.08]">{nb(w.text)}</p>
        <div className="mt-4 flex items-center gap-3"><Anneau k={w.arrived ? 1 : k} size={34} /><p className="text-left text-[1rem] leading-tight"><span className="font-extrabold">{t.stage[stg]}</span><span className="block text-[.9375rem] text-ink2">{w.arrived ? t.terre.came(date(w.arrived)) : nx ? t.terre.next(nx.left, t.stage[nx.stage]) : t.terre.ripe}</span></p></div></div>
      {w.note && <p className="mots mt-6 rounded-[28px] bg-[#fff0c9] px-5 py-4 text-[1.25rem] leading-[1.25] text-[#3a2300]">{w.note}</p>}
      {!w.arrived && w.id === main && <><h3 className="h2 mt-10 !text-[1.625rem]">{t.wish.set}</h3><p className="mt-1.5 mb-2 text-[1rem] leading-snug text-ink2">{t.wish.setSub}</p><div className="divide-y divide-line">{row('place', t.wish.place, w.place && at(w.place, lang).replace(/^./, (c) => c.toUpperCase()))}{row('who', t.wish.who, w.who && !alone(w.who) ? flip(clean(w.who), lang).replace(/^./, (c) => c.toUpperCase()) : w.who)}{row('detail', t.wish.detail, w.detail && flip(w.detail, lang).replace(/^./, (c) => c.toUpperCase()))}{row('feel', t.wish.feel, w.feel && t.feel[w.feel])}</div><PhotoCard id={w.id} on={!!w.photo} /><VoiceCard id={w.id} text={w.text} dur={w.voice} onDone={(d) => patchWish(w.id, { voice: d })} /></>}
      <div className="mt-6 flex flex-col gap-2.5">{!w.arrived && w.id !== main && live > 1 && <Btn kind="soft" onClick={() => set({ main: w.id })}>{t.wish.setMain}</Btn>}<div className="flex gap-2.5"><Btn kind="soft" onClick={() => nav.open({ k: 'share', what: 'wish', id })}><Share size={19} />{t.share}</Btn><Btn kind="soft" className="!text-blush" onClick={del}><Trash size={19} />{t.del}</Btn></div></div>
      <p className="mt-6 text-center text-[.875rem] text-ink2">{t.wish.since(date(w.created))}. {t.terre.days(w.days.length)}.</p>
    </Sheet>)
}
export function PhotoCard({ id, on, onDone }: { id: string; on: boolean; onDone?: () => void }) {
  const t = useT(); const u = usePhoto(on ? id : null); const f = useRef<HTMLInputElement>(null); const add = async (x?: File) => { if (!x) return; patchWish(id, { photo: false }); await keepPhoto(id, x).catch(() => {}); patchWish(id, { photo: true }); buzz('success'); onDone?.() }
  return <div className="card mt-4 overflow-hidden">{u && <img src={u} alt={t.wish.photo} className="h-52 w-full object-cover" />}<div className="flex items-center gap-3 p-4 pl-5"><div className="min-w-0 flex-1"><p className="text-[1.0625rem] font-extrabold">{t.wish.photo}</p><p className="text-[.9375rem] leading-snug text-ink2">{t.wish.photoSub}</p></div>{on && <button type="button" aria-label={t.wish.photoDel} onClick={tap(() => { patchWish(id, { photo: false }); void dropVoice('ph-' + id); forgetPhoto(id) })} className="press grid h-12 w-12 shrink-0 place-items-center rounded-full bg-fill"><Trash size={19} /></button>}<button type="button" aria-label={t.wish.photoAdd} onClick={tap(() => f.current?.click())} className="press grid h-12 w-12 shrink-0 place-items-center rounded-full bg-fill"><Camera size={22} /></button><input ref={f} type="file" accept="image/*" className="hidden" onChange={(e) => void add(e.target.files?.[0])} /></div></div>
}
/** Enregistrer sa voix : une barre vivante, écouter, recommencer. */
export function VoiceCard({ id, text, dur, onDone, plain }: { id: string; text: string; dur?: number; onDone: (d: number) => void; plain?: boolean }) {
  const t = useT(); const [rec, setRec] = useState(false), [lv, setLv] = useState<number[]>([]), [no, setNo] = useState(false), [on, setOn] = useState(false); const r = useRef<Recorder | null>(null), a = useRef<HTMLAudioElement | null>(null), max = useRef(0), buf = useRef(0)
  useEffect(() => () => { r.current?.cancel(); a.current?.pause(); clearTimeout(max.current) }, [])
  const go = async () => { setNo(false); a.current?.pause(); setOn(false); try { let n = 0; r.current = await recordVoice((v) => { buf.current = Math.max(buf.current, v); if (++n % 4 === 0) { const x = buf.current; buf.current = 0; setLv((l) => [...l.slice(-31), x]) } }); setLv([]); setRec(true); buzz('medium'); max.current = window.setTimeout(() => void end(), 15000) } catch { setNo(true) } }
  const end = async () => { clearTimeout(max.current); const x = r.current; r.current = null; if (!x) return; const { blob, dur: d } = await x.stop(); setRec(false); if (d < 0.6 || !blob.size) return; await saveVoice(id, blob).catch(() => {}); onDone(Math.round(d * 10) / 10); buzz('success'); chime([880, 1174.66]) }
  const play = async () => { if (on) { a.current?.pause(); setOn(false); return } const b = await loadVoice(id); if (!b) return; const u = URL.createObjectURL(b); const x = new Audio(u); a.current = x; x.onended = () => { setOn(false); URL.revokeObjectURL(u) }; setOn(true); void x.play().catch(() => setOn(false)) }
  return <div className={plain ? '' : 'card mt-4 p-5'}>{!plain && <><p className="text-[1.0625rem] font-extrabold">{t.voice.t}</p><p className="text-[.9375rem] leading-snug text-ink2">{t.voice.sub}</p></>}{(plain || rec) && <p className="mots mt-1 text-[1.75rem] leading-[1.14]">{nb(text)}</p>}
    {rec ? <><div aria-hidden className="mt-3 flex h-12 items-center justify-center gap-[3px]">{Array.from({ length: 32 }, (_, i) => <span key={i} className="w-1 rounded-full bg-sun" style={{ height: `${10 + (lv[i - 32 + lv.length] ?? 0) * 90}%`, transition: 'height .08s' }} />)}</div><Btn className="mt-3" onClick={() => void end()} label={`${t.voice.stop}. ${t.voice.live}`}><Stop size={20} />{t.voice.stop}</Btn></>
      : <div className="mt-3.5 flex gap-2.5">{dur ? <Btn kind="soft" onClick={() => void play()}>{on ? <Stop size={19} /> : <Play size={19} />}{on ? t.voice.stop : t.voice.play}</Btn> : null}<Btn kind={dur || !plain ? 'soft' : 'sun'} onClick={() => void go()}>{dur ? <Again size={19} /> : <Mic size={20} />}{dur ? t.voice.redo : t.voice.rec}</Btn></div>}
    <p role={no ? 'alert' : undefined} className={`mt-2.5 text-[.875rem] leading-snug ${no ? 'font-bold text-blush' : 'text-ink2'}`}>{no ? t.voice.no : t.voice.local}</p></div>
}
/** Quatre phrases à lire : elles deviennent l'appel de soi, un an plus tard. */
export function RecordSheet() {
  const t = useT(), nav = useNav(); const st = useStore((s) => s); const w = mainWish(st); const L = t.call.lines(sentence(w?.text ?? '')); const [i, setI] = useState(0); const [d, setD] = useState<number[]>(st.call ?? []); const full = d.filter(Boolean).length === 4
  const next = () => { if (i < 3) setI(i + 1); else { set({ call: d }); buzz('success'); chime(); nav.close(); nav.toast(t.call.saved) } }
  return <Sheet title={t.call.t} sub={i === 0 && !d.length ? t.call.sub : t.call.n(i + 1)} onClose={nav.close} foot={<Btn disabled={!d[i] || (i === 3 && !full)} onClick={next}>{i < 3 ? t.cont : t.done}</Btn>}><div className="mb-5"><Pas n={4} i={i} /></div><VoiceCard key={i} plain id={`call-${i}`} text={L[i]} dur={d[i]} onDone={(x) => setD((o) => { const c = [...o]; c[i] = x; return c })} /></Sheet>
}
/** Une question par jour : la réponse entre tout de suite dans les écoutes. */
export function AskSheet({ ask }: { ask: Ask }) {
  const t = useT(), nav = useNav(); const w = useStore((s) => mainWish(s)); const a = t.ask[ask] as { t: string; ph: string }; const [x, setX] = useState(ask === 'place' ? (w?.place ?? '') : ask === 'who' ? (w?.who ?? '') : ask === 'detail' ? (w?.detail ?? '') : ''); const [sos, setSos] = useState(false); if (!w) return null
  const seen = () => set((s) => ({ asked: [...s.asked, ask + ':' + w.id] })); const no = () => { seen(); nav.close() }; const ok = () => { if (distress(x)) { setSos(true); return } patchWish(w.id, { [ask]: clean(x) }); seen(); buzz('success'); nav.close() }
  if (sos) return <Sos onBack={() => setSos(false)} />
  if (ask === 'call') return <Sheet title={a.t} sub={t.call.sub} onClose={no} foot={<><Btn onClick={() => { seen(); nav.swap({ k: 'record' }) }}><Mic size={20} />{t.voice.rec}</Btn><Btn kind="plain" onClick={no}>{t.ask.no}</Btn></>}><Pose n="wave" className="mx-auto h-44" /></Sheet>
  if (ask === 'voice') return <Sheet title={a.t} sub={t.voice.sub} onClose={no} foot={<Btn kind={w.voice ? 'sun' : 'plain'} onClick={no}>{w.voice ? t.cont : t.ask.no}</Btn>}><VoiceCard plain id={w.id} text={w.text} dur={w.voice} onDone={(d) => patchWish(w.id, { voice: d })} /></Sheet>
  if (ask === 'photo') return <Sheet title={a.t} sub={t.ask.sub} onClose={no} foot={<Btn kind={w.photo ? 'sun' : 'plain'} onClick={no}>{w.photo ? t.cont : t.ask.no}</Btn>}><PhotoCard id={w.id} on={!!w.photo} /></Sheet>
  if (ask === 'feel') return <Sheet title={a.t} sub={t.ask.sub} onClose={no} foot={<Btn kind="plain" onClick={no}>{t.ask.no}</Btn>}><div className="flex flex-wrap gap-2 pb-1">{FEELS.map((f: Feel) => <Chip key={f} on={w.feel === f} onClick={() => { patchWish(w.id, { feel: f }); seen(); buzz('success'); nav.close() }}>{t.feel[f]}</Chip>)}</div></Sheet>
  return <Sheet title={a.t} sub={t.ask.sub} onClose={no} foot={<><Btn disabled={clean(x).length < 2} onClick={ok}>{t.save}</Btn><Btn kind="plain" onClick={no}>{t.ask.no}</Btn></>}><Champ auto rows={2} max={80} value={x} onChange={setX} onEnter={() => { if (clean(x).length > 1) ok() }} placeholder={a.ph} label={a.t} /></Sheet>
}
export function ArrivedSheet({ id }: { id: string }) {
  const t = useT(), nav = useNav(); const w = useStore((s) => s.wishes.find((x) => x.id === id)); const [note, setNote] = useState(''); if (!w) return null
  const ok = () => { patchWish(id, { arrived: today(), note: note.trim() || undefined }); const n = get().wishes.find((x) => !x.arrived); set({ main: n?.id ?? null }); prove(note.trim() ? `${w.text} ${sentence(note)}` : w.text, 'arrived'); buzz('success'); chime(); nav.close(); nav.tab('ciel') }
  return <Sheet title={t.wish.arrivedT} onClose={nav.close} foot={<Btn onClick={ok}>{t.save}</Btn>}><Pose n="joy" className="pop mx-auto -mt-3 h-[clamp(150px,27cqh,230px)]" /><p className="mots px-2 text-center text-[1.75rem] leading-[1.12]">{nb(w.text)}</p><p className="mt-6 mb-2.5 text-[1rem] text-ink2">{t.wish.arrivedSub}</p><Champ big={false} rows={2} max={200} value={note} onChange={setNote} placeholder={t.wish.arrivedPh} label={t.wish.arrivedSub} /></Sheet>
}
