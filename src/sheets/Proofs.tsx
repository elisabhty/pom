import { useState } from 'react'
import { ago, dropProof, prove, set, today, useStore } from '../lib/store'
import { stamp } from '../lib/clock'
import { fearStats } from '../brain/brain'
import { clean, distress } from '../story/words'
import { addDays } from '../lib/growth.js'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { stage } from '../ui/stage'
import { Art, Btn, Chip, nb, Pose, Sheet, tap, useDate, useNav, usePct, useT } from '../ui/kit'
import { Cloud, Trash } from '../ui/Icons'
import { Sos } from '../flows/Doubt'
import type { ProofKind } from '../brain/types'
const DOT: Record<ProofKind, string> = { note: '#e9e2ff', sign: '#ffe28a', step: '#cfe9cf', arrived: '#ffc531', fear: '#cdbff7', start: '#ffe7a8' }
export function ProofSheet({ q }: { q?: string }) {
  const t = useT(), nav = useNav(); const [x, setX] = useState(q ? q + ' : ' : ''); const [sos, setSos] = useState(false); const ok = () => { if (distress(x)) { setSos(true); return } const p = prove(clean(x), 'note'); nav.close(); nav.tab('ciel'); setTimeout(() => { stage({ mark: p.id }); buzz('success'); chime() }, 900); setTimeout(() => stage({ mark: null }), 4200) }
  if (sos) return <Sos onBack={() => setSos(false)} />
  return <Sheet title={t.proof.t} sub={t.proof.sub} onClose={nav.close} foot={<Btn disabled={clean(x).length < 3} onClick={ok}>{t.proof.ok}</Btn>}><textarea autoFocus rows={3} value={x} onChange={(e) => setX(e.target.value.replace(/\n/g, ' ').slice(0, 160))} placeholder={t.proof.ph} aria-label={t.proof.t} enterKeyHint="done" className="story mt-2 w-full rounded-[26px] bg-card px-5 py-4 text-[1.4375rem] leading-[1.25] shadow-(--shadow) placeholder:text-ink3" /><div className="mt-3 flex flex-wrap gap-2 pb-1">{t.proof.q.map((k) => <Chip key={k} onClick={() => setX(k + ' : ')} className="!text-[.9375rem]">{k}</Chip>)}</div></Sheet>
}
export function ReadSheet({ id }: { id: string }) {
  const t = useT(), nav = useNav(), date = useDate(); const p = useStore((s) => s.proofs.find((x) => x.id === id)); if (!p) return null
  const del = () => { const undo = dropProof(id); nav.close(); nav.toast(t.ciel.deleted, undo) }
  return <Sheet title={t.ciel.kind[p.kind]} sub={date(p.day, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^on /, '')} onClose={nav.close} foot={p.kind !== 'start' ? <Btn kind="soft" className="text-blush" onClick={del}><Trash size={19} />{t.del}</Btn> : undefined}><p className="story py-3 text-[1.75rem] leading-[1.2]">{nb(p.text)}</p></Sheet>
}
export function BookSheet() {
  const t = useT(), nav = useNav(), date = useDate(); const st = useStore((s) => s); const by = new Map<string, typeof st.proofs>(); st.proofs.forEach((p) => by.set(p.day, [...(by.get(p.day) ?? []), p])); const open = st.fears.filter((f) => !f.result)
  return <Sheet title={t.ciel.list} onClose={nav.close} tall>
    {open.length > 0 && <ul className="card mb-5 divide-y divide-line overflow-hidden">{open.map((f) => <li key={f.id}><button type="button" onClick={tap(() => nav.open({ k: 'cloud', id: f.id }))} className="flex min-h-16 w-full items-center gap-3.5 px-4 py-3 text-left active:bg-fill"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e4ddfb] text-[#5b4a92]"><Cloud size={22} on /></span><span className="min-w-0 flex-1"><span className="story block text-[1.125rem] leading-snug">{nb(f.text)}</span><span className="block text-[.875rem] font-bold text-ink2">{t.fear.open(date(f.due))}</span></span></button></li>)}</ul>}
    {[...by].map(([d, l]) => <section key={d} className="mb-5"><h3 className="px-1 pb-2 text-[.9375rem] font-extrabold text-ink2 first-letter:uppercase">{date(d, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^(le|on) /, '')}</h3><ul className="card divide-y divide-line overflow-hidden">{l.map((p) => <li key={p.id}><button type="button" onClick={tap(() => nav.open({ k: 'read', id: p.id }))} className="flex min-h-14 w-full items-start gap-3.5 px-4 py-3 text-left active:bg-fill"><span aria-hidden className="mt-1.5 h-4 w-4 shrink-0 rounded-full" style={{ background: DOT[p.kind] }} /><span className="min-w-0 flex-1"><span className="story block text-[1.1875rem] leading-snug">{nb(p.text)}</span><span className="block text-[.875rem] font-bold text-ink2">{t.ciel.kind[p.kind]}</span></span></button></li>)}</ul></section>)}
  </Sheet>
}
const STEP = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
export function FearSheet({ text }: { text?: string }) {
  const pct = usePct(); const t = useT(), nav = useNav(), date = useDate(); const [x, setX] = useState(text ?? ''); const [p, setP] = useState(60); const [w, setW] = useState(2); const [sos, setSos] = useState(false); const days = [1, 3, 7, 30]
  const ok = () => { if (distress(x)) { setSos(true); return } const due = addDays(today(), days[w]); set((s) => ({ fears: [{ id: 'f' + stamp().toString(36), text: clean(x), p, created: today(), due }, ...s.fears] })); buzz('success'); chime([659.25, 880]); nav.close(); nav.tab('ciel'); nav.toast(t.fear.gone(date(due))) }
  if (sos) return <Sos onBack={() => setSos(false)} />
  return <Sheet title={t.fear.t} sub={t.fear.sub} onClose={nav.close} tall foot={<Btn disabled={clean(x).length < 4} onClick={ok}><Cloud size={21} on />{t.fear.go}</Btn>}>
    <textarea autoFocus rows={3} value={x} onChange={(e) => setX(e.target.value.replace(/\n/g, ' ').slice(0, 160))} placeholder={t.fear.ph} aria-label={t.fear.t} enterKeyHint="done" className="story mt-2 w-full rounded-[26px] bg-card px-5 py-4 text-[1.4375rem] leading-[1.25] shadow-(--shadow) placeholder:text-ink3" />
    <label className="mt-5 flex items-baseline justify-between gap-3 px-1"><span className="text-[1.0625rem] leading-snug font-extrabold">{t.fear.p}</span><span className="shrink-0 whitespace-nowrap text-[1.75rem] font-extrabold tabular-nums">{pct(p)}</span></label><input type="range" min={0} max={100} step={10} value={p} onChange={(e) => setP(STEP.reduce((a, b) => (Math.abs(b - Number(e.target.value)) < Math.abs(a - Number(e.target.value)) ? b : a)))} aria-label={t.fear.p} aria-valuetext={pct(p)} className="seek mt-1 w-full" style={{ '--k': `${p}%`, '--rail': 'var(--fill)' } as React.CSSProperties} />
    <p className="mt-5 mb-2 px-1 text-[1.0625rem] font-extrabold">{t.fear.when}</p><div className="flex flex-wrap gap-2 pb-2">{t.fear.whens.map((k, i) => <Chip key={k} on={w === i} onClick={() => setW(i)}>{k}</Chip>)}</div>
  </Sheet>
}
export function CloudSheet({ id }: { id: string }) {
  const t = useT(), nav = useNav(), date = useDate(); const st = useStore((s) => s); const f = st.fears.find((x) => x.id === id); const [early, setEarly] = useState(false); const [res, setRes] = useState<'no' | 'soft' | 'yes' | null>(null); if (!f) return null; const due = f.due <= today() || early
  const close = (r: 'no' | 'soft' | 'yes') => { set((s) => ({ fears: s.fears.map((x) => (x.id === id ? { ...x, result: r, closed: today() } : x)) })); setRes(r); if (r !== 'yes') { const p = prove(r === 'no' ? t.fear.noT(f.text) : t.fear.softT(f.text), 'fear'); stage({ mark: p.id }); buzz('success'); chime() } }
  if (res) { const s = fearStats(st.fears); return <Sheet title={res === 'no' ? t.fear.no : res === 'soft' ? t.fear.soft : t.fear.yes} hideTitle onClose={() => { stage({ mark: null }); nav.close() }} foot={<Btn onClick={() => { stage({ mark: null }); nav.close(); if (res !== 'yes') nav.tab('ciel') }}>{t.cont}</Btn>}><div className="pb-2 text-center">{res === 'yes' ? <Pose n="calm" className="mx-auto h-44" /> : <Pose n="joy" className="pop mx-auto h-48" />}<p className="h2">{res === 'no' ? t.fear.no : res === 'soft' ? t.fear.soft : t.fear.yes}</p>{s.n >= 2 && <p className="mt-3 text-[1.0625rem] font-bold text-ink2">{t.fear.stat(s.came, s.n)}</p>}</div></Sheet> }
  return <Sheet title={due ? t.fear.due : t.fear.open(date(f.due))} onClose={nav.close} foot={due ? undefined : <Btn kind="soft" onClick={() => setEarly(true)}>{t.fear.early}</Btn>}><Art k="cloud" className="float mx-auto -mt-2 h-32 w-32" /><p className="story text-center text-[1.625rem] leading-[1.2]">{nb(f.text)}</p><p className="mt-2 text-center text-[1rem] font-bold text-ink2">{t.fear.guess(f.p)}</p>{due && <><p className="h3 mt-6 mb-3 text-center">{t.fear.q}</p><div className="flex flex-col gap-2 pb-1">{(['no', 'soft', 'yes'] as const).map((r, i) => <Btn key={r} kind={i === 0 ? 'sun' : 'soft'} onClick={() => close(r)}>{t.fear.a[i]}</Btn>)}</div></>}</Sheet>
}
export { ago }
