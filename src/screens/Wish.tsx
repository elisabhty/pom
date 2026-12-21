import { useEffect, useRef, useState } from 'react'
import { CONTENT, THEMES, type Theme } from '../data/content'
import { addEntry, get, patchWish, set, useStore } from '../lib/store'
import { dayKey, nextStage, sayWant, STAGE_AT, stageOf } from '../lib/growth.js'
import { dropVoice, loadVoice, saveVoice } from '../lib/db'
import { recordVoice, type Recorder } from '../lib/mic'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { Scene, type Part } from '../ui/Scene'
import { Btn, Plant, Pose, Sheet, tap, ThemeIcon, TINT, useLocale, useNav, useT } from '../ui/kit'
import { Again, Check, Mic, Play, Share, Stop, Trash } from '../ui/Icons'
import { fmt } from './Meadow'

export function WishSheet({ id, part }: { id: string; part: Part }) {
  const t = useT(), nav = useNav(), loc = useLocale(); const w = useStore((s) => s.wishes.find((x) => x.id === id)), main = useStore((s) => s.main), live = useStore((s) => s.wishes.filter((x) => !x.arrived).length)
  if (!w) return null
  const stg = w.arrived ? 4 : stageOf(w.days), nx = nextStage(w.days); const from = STAGE_AT[stg], to = nx ? STAGE_AT[nx.stage] : from; const k = nx ? (w.days.length - from) / (to - from) : 1
  const del = () => { const all = get().wishes; const m = main; set({ wishes: all.filter((x) => x.id !== id), main: m === id ? null : m }); nav.close(); const tm = setTimeout(() => void dropVoice(id), 6500); nav.toast(t.meadow.deleted, () => { clearTimeout(tm); set({ wishes: all, main: m }) }) }
  return (
    <Sheet title={w.text} hideTitle onClose={nav.close} tall foot={!w.arrived ? <Btn kind="soft" onClick={() => nav.swap({ k: 'arrived', id })}>{t.meadow.arrived}</Btn> : undefined}>
      <div className="relative -mt-1 h-64 overflow-hidden rounded-[30px]"><Scene part={part} className="absolute inset-0" y={90} /><span aria-hidden className="absolute bottom-[7%] left-1/2 h-4 w-32 -translate-x-1/2 rounded-full bg-[#20401f]/35 blur-[6px]" /><Plant stage={stg} className="sway absolute bottom-[8%] left-1/2 -ml-[70px] h-[82%]" /><div className="glass absolute top-3 left-3 flex items-center gap-1.5 rounded-full py-1 pr-3.5 pl-1.5 text-[.9375rem] font-extrabold"><ThemeIcon th={w.theme} size={28} />{t.theme[w.theme]}</div></div>
      <p aria-hidden className="story mt-5 px-1 text-[1.75rem] leading-[1.16]">{w.text}</p>
      <p className="mt-2 px-1 text-[.9375rem] font-bold text-ink2">{w.arrived ? t.meadow.on(fmt(w.arrived, loc)) : t.meadow.since(fmt(w.created, loc))}</p>
      {w.note && <p className="story mt-3 rounded-[22px] bg-[#ffe7a8] p-4 text-[1.125rem] leading-snug text-[#3a2300]">{w.note}</p>}
      {!w.arrived && <div className="card mt-4 p-5"><div className="flex items-baseline justify-between"><p className="h3">{t.stage[stg]}</p><p className="text-[.9375rem] font-bold text-ink2">{nx ? t.meadow.next(nx.left, t.stage[nx.stage]) : t.meadow.ripe}</p></div><div className="mt-3 h-2.5 overflow-hidden rounded-full bg-fill"><div className="h-full rounded-full bg-sun transition-[width] duration-700" style={{ width: `${Math.max(6, k * 100)}%` }} /></div><p className="mt-3 text-[.9375rem] text-ink2">{t.meadow.care(w.days.length)}</p></div>}
      {!w.arrived && <VoiceCard id={w.id} text={w.text} dur={w.voice} />}
      <div className="mt-3 flex flex-col gap-2.5">{!w.arrived && w.id !== main && live > 1 && <Btn kind="soft" onClick={() => set({ main: w.id })}>{t.meadow.setMain}</Btn>}<div className="flex gap-2.5"><Btn kind="soft" onClick={() => nav.open({ k: 'share', what: 'wish', id })}><Share size={19} />{t.share}</Btn><Btn kind="soft" className="text-blush" onClick={del}><Trash size={19} />{t.del}</Btn></div></div>
    </Sheet>)
}

/** La voix de la personne, placée au milieu de son moment. */
export function VoiceCard({ id, text, dur }: { id: string; text: string; dur?: number }) {
  const t = useT(); const [rec, setRec] = useState(false), [lv, setLv] = useState<number[]>([]), [no, setNo] = useState(false), [on, setOn] = useState(false); const r = useRef<Recorder | null>(null), a = useRef<HTMLAudioElement | null>(null), max = useRef(0), buf = useRef(0), card = useRef<HTMLDivElement>(null)
  useEffect(() => () => { r.current?.cancel(); a.current?.pause(); clearTimeout(max.current) }, [])
  useEffect(() => { if (rec) card.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }, [rec])
  const go = async () => { setNo(false); a.current?.pause(); setOn(false); try { let n = 0; r.current = await recordVoice((v) => { buf.current = Math.max(buf.current, v); if (++n % 4 === 0) { const x = buf.current; buf.current = 0; setLv((l) => [...l.slice(-31), x]) } }); setLv([]); setRec(true); buzz('medium'); max.current = window.setTimeout(() => void end(), 15000) } catch { setNo(true) } }
  const end = async () => { clearTimeout(max.current); const x = r.current; r.current = null; if (!x) return; const { blob, dur: d } = await x.stop(); setRec(false); if (d < 0.6 || !blob.size) return; await saveVoice(id, blob).catch(() => {}); patchWish(id, { voice: Math.round(d * 10) / 10 }); buzz('success'); chime([880, 1174.66]) }
  const play = async () => { if (on) { a.current?.pause(); setOn(false); return } const b = await loadVoice(id); if (!b) return; const u = URL.createObjectURL(b); const x = new Audio(u); a.current = x; x.onended = () => { setOn(false); URL.revokeObjectURL(u) }; setOn(true); void x.play().catch(() => setOn(false)) }
  return (
    <div ref={card} className="card mt-3 p-5"><p className="h3">{t.voice.t}</p><p className="mt-1 text-[.9375rem] leading-snug text-ink2">{dur ? t.voice.saved : t.voice.sub}</p>
      {rec ? <div className="mt-3.5"><p className="story text-[1.25rem] leading-snug">{text}</p><div aria-hidden className="mt-3 flex h-12 items-center justify-center gap-[3px]">{Array.from({ length: 32 }, (_, i) => <span key={i} className="w-1 rounded-full bg-sun" style={{ height: `${10 + (lv[i - 32 + lv.length] ?? 0) * 90}%`, transition: 'height .08s' }} />)}</div><Btn className="mt-3" onClick={() => void end()} label={`${t.voice.stop}. ${t.voice.live}`}><Stop size={20} />{t.voice.stop}</Btn></div>
        : <div className="mt-3.5 flex gap-2.5">{dur && <Btn kind="soft" onClick={() => void play()}>{on ? <Stop size={19} /> : <Play size={19} />}{on ? t.voice.stop : t.voice.play}</Btn>}<Btn kind={dur ? 'soft' : 'sun'} onClick={() => void go()}>{dur ? <Again size={19} /> : <Mic size={20} />}{dur ? t.voice.redo : t.voice.rec}</Btn></div>}
      <p role={no ? 'alert' : undefined} className={`mt-3 text-[.875rem] leading-snug ${no ? 'font-bold text-blush' : 'text-ink2'}`}>{no ? t.voice.no : t.voice.local}</p></div>)
}
export function NewWishSheet() {
  const t = useT(), nav = useNav(); const st = useStore((s) => s); const [txt, setTxt] = useState(''); const [th, setTh] = useState<Theme>(st.themes.find((x) => !st.wishes.some((w) => w.theme === x && !w.arrived)) ?? st.themes[0] ?? 'self')
  return (
    <Sheet title={t.meadow.newT} sub={t.onb.wishSub} onClose={nav.close} tall foot={<Btn disabled={txt.trim().length < 4} onClick={() => nav.swap({ k: 'blow', wish: { text: txt.trim(), theme: th } })}>{t.meadow.plant}</Btn>}>
      <textarea autoFocus rows={3} value={txt} onChange={(e) => setTxt(e.target.value.replace(/\n/g, ' ').slice(0, 120))} placeholder={t.onb.wishPh} aria-label={t.meadow.newT} enterKeyHint="done" className="story mt-2 w-full rounded-[26px] bg-card px-5 py-4 text-[1.5rem] leading-[1.25] shadow-(--shadow) placeholder:text-ink3" />
      {sayWant(txt) && <p className="rise mt-2 px-1 text-[.9375rem] leading-snug font-bold text-blush">{t.onb.tense}</p>}
      <p className="mt-5 mb-2.5 px-1 text-[.9375rem] font-extrabold text-ink2">{t.meadow.theme}</p><div role="radiogroup" aria-label={t.meadow.theme} className="grid grid-cols-3 gap-2.5">{THEMES.map((x) => <button key={x} type="button" role="radio" aria-checked={th === x} onClick={tap(() => setTh(x), 'light')} className="press relative flex flex-col items-center rounded-[22px] pt-2.5 pb-2 text-[.9375rem] font-extrabold text-[#2b1d3f]" style={{ background: `linear-gradient(160deg,${TINT[x][0]},${TINT[x][1]})`, boxShadow: th === x ? '0 0 0 3px var(--ground), 0 0 0 5.5px #ffc531' : 'none' }}><ThemeIcon th={x} size={50} />{t.theme[x]}{th === x && <span className="pop absolute top-1.5 right-1.5 grid h-6 w-6 place-items-center rounded-full bg-sun text-sunink"><Check size={14} /></span>}</button>)}</div>
      <p className="mt-5 mb-2 px-1 text-[.9375rem] font-extrabold text-ink2">{t.onb.ideas}</p><div className="flex flex-col gap-2">{CONTENT[st.lang][th].wish.map((w) => <button key={w} type="button" onClick={tap(() => setTxt(w), 'light')} className="press min-h-13 rounded-[20px] bg-card px-4 py-2.5 text-left text-[1rem] leading-snug font-bold shadow-(--shadow)">{w}</button>)}</div>
    </Sheet>)
}
export function ArrivedSheet({ id }: { id: string }) {
  const t = useT(), nav = useNav(); const w = useStore((s) => s.wishes.find((x) => x.id === id)); const [note, setNote] = useState('')
  if (!w) return null
  const ok = () => { patchWish(id, { arrived: dayKey(), note: note.trim() || undefined }); const n = get().wishes.find((x) => !x.arrived); set({ main: n?.id ?? null }); addEntry({ kind: 'arrived', text: w.text }); buzz('success'); chime(); nav.close(); nav.tab('meadow') }
  return <Sheet title={t.meadow.arrivedT} onClose={nav.close} foot={<Btn onClick={ok}>{t.save}</Btn>}><Pose n="joy" className="pop mx-auto -mt-1 h-56" /><p className="story px-2 text-center text-[1.5rem] leading-[1.18]">{w.text}</p><label className="mt-5 block"><span className="px-1 text-[1rem] font-extrabold">{t.meadow.arrivedSub}</span><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value.slice(0, 400))} placeholder={t.meadow.arrivedPh} className="story mt-2 w-full rounded-[24px] bg-card px-5 py-4 text-[1.1875rem] leading-snug shadow-(--shadow) placeholder:text-ink3" /></label></Sheet>
}
