import { useRef, useState } from 'react'
import { dropProof, get, prove, set, today, useStore, type Proof } from '../lib/store'
import { stamp } from '../lib/clock'
import { fearStats } from '../brain/brain'
import { clean, distress, harsh, heavy, peine } from '../story/words'
import { addDays } from '../lib/growth.js'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { stage } from '../ui/stage'
import { Art, Btn, Champ, Chip, nb, Pose, Sheet, tap, useDate, useNav, usePct, useT } from '../ui/kit'
import { Cloud, Trash } from '../ui/Icons'
import { Dur, Lourd, Sos } from '../flows/Filet'
import type { ProofKind } from '../brain/types'
const DOT: Record<ProofKind, string> = { note: '#a995e8', sign: '#f2b632', step: '#79b37c', arrived: '#f09a1a', fear: '#8f7bd6', start: '#e6bd62' }
export function ProofSheet({ q }: { q?: string }) {
  const t = useT(), nav = useNav(); const [x, setX] = useState(q ? q + ' : ' : ''); const [filet, setFilet] = useState<'sos' | 'lourd' | 'dur' | null>(null)
  const seme = (p: Proof) => { nav.close(); nav.tab('ciel'); setTimeout(() => { stage({ mark: p.id }); buzz('success'); chime() }, 900); setTimeout(() => stage({ mark: null }), 4200) }
  const ok = () => { const l = get().lang; if (distress(x)) setFilet('sos'); else if (heavy(x, l)) setFilet('lourd'); else if (harsh(x, l)) setFilet('dur'); else seme(prove(clean(x), 'note')) }
  // une idée touchée se place devant ce qui est déjà écrit : rien ne s'efface
  const idee = (k: string) => { const deja = t.proof.q.find((y) => x.startsWith(y + ' : ')); setX(`${k} : ${deja ? x.slice(deja.length + 3) : x}`) }
  if (filet === 'sos') return <Sos onBack={() => setFilet(null)} />
  if (filet === 'lourd') return <Lourd onBack={() => setFilet(null)} onGo={nav.close} />
  if (filet === 'dur') { const f = harsh(x, get().lang)?.fact ?? ''; return <Dur fact={f} onFact={() => seme(prove(f, 'note'))} onMine={() => { prove(clean(x), 'note', true); nav.close(); nav.toast(t.hard.kept) }} onNone={nav.close} /> }
  return <Sheet title={t.proof.t} sub={t.proof.sub} onClose={nav.close} foot={<Btn disabled={clean(x).length < 3} onClick={ok}>{t.proof.ok}</Btn>}><Champ auto value={x} onChange={setX} placeholder={t.proof.ph} label={t.proof.t} /><div className="mt-3 flex flex-wrap gap-2 pb-1">{t.proof.q.map((k) => <Chip key={k} on={x.startsWith(k + ' : ')} onClick={() => idee(k)} className="!text-[.9375rem]">{k}</Chip>)}</div></Sheet>
}
export function ReadSheet({ id }: { id: string }) {
  const t = useT(), nav = useNav(), date = useDate(); const p0 = useStore((s) => s.proofs.find((x) => x.id === id)), p1 = useRef(p0), p = p0 ?? p1.current; if (p0) p1.current = p0; if (!p) return null
  const del = () => { const undo = dropProof(id); nav.close(); nav.toast(t.ciel.deleted, undo) }
  return <Sheet title={p.hard ? t.ciel.mots : p.kind === 'note' && peine(p.text, get().lang) ? t.ciel.moment : t.ciel.kind[p.kind]} sub={date(p.day, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^on /, '')} onClose={nav.close} foot={p.kind !== 'start' ? <Btn kind="soft" className="text-blush" onClick={del}><Trash size={19} />{t.del}</Btn> : undefined}><p className="mots py-4 text-[2.125rem] leading-[1.1]">{nb(p.text)}</p></Sheet>
}
export function BookSheet() {
  const t = useT(), nav = useNav(), date = useDate(); const st = useStore((s) => s); const by = new Map<string, typeof st.proofs>(); st.proofs.forEach((p) => by.set(p.day, [...(by.get(p.day) ?? []), p])); const open = st.fears.filter((f) => !f.result)
  return <Sheet title={t.ciel.list} onClose={nav.close} tall>
    {open.length > 0 && <ul className="mb-7 divide-y divide-line">{open.map((f) => <li key={f.id}><button type="button" onClick={tap(() => nav.open({ k: 'cloud', id: f.id }))} className="flex min-h-16 w-full items-center gap-3.5 py-3 text-left active:opacity-60"><Art k="cloud" className="h-11 w-14 shrink-0 object-contain" /><span className="min-w-0 flex-1"><span className="mots block text-[1.25rem] leading-[1.2]">{nb(f.text)}</span><span className="mt-0.5 block text-[.875rem] text-ink2">{t.fear.open(date(f.due))}</span></span></button></li>)}</ul>}
    {[...by].map(([d, l]) => <section key={d} className="mb-7"><h3 className="pb-1 text-[.9375rem] text-ink2 first-letter:uppercase">{date(d, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^(le|on) /, '')}</h3><ul className="divide-y divide-line">{l.map((p) => <li key={p.id}><button type="button" onClick={tap(() => nav.open({ k: 'read', id: p.id }))} className="flex min-h-14 w-full items-start gap-4 py-3.5 text-left active:opacity-60"><span aria-hidden className="mt-[9px] h-2.5 w-2.5 shrink-0 rounded-full" style={p.hard ? { boxShadow: 'inset 0 0 0 1.75px var(--ink3)' } : { background: DOT[p.kind], boxShadow: `0 0 0 4px color-mix(in srgb, ${DOT[p.kind]} 34%, transparent)` }} /><span className="min-w-0 flex-1"><span className="mots block text-[1.3125rem] leading-[1.2]">{nb(p.text)}</span><span className="mt-0.5 block text-[.875rem] text-ink2">{p.hard ? t.ciel.mots : p.kind === 'note' && peine(p.text, get().lang) ? t.ciel.moment : t.ciel.kind[p.kind]}</span></span></button></li>)}</ul></section>)}
  </Sheet>
}
const STEP = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
export function FearSheet({ text }: { text?: string }) {
  const pct = usePct(); const t = useT(), nav = useNav(), date = useDate(); const [x, setX] = useState(text ?? ''); const [p, setP] = useState(60); const [w, setW] = useState(2); const [filet, setFilet] = useState<'sos' | 'lourd' | null>(null); const days = [1, 3, 7, 30]
  // des mots lourds ne partent pas en nuage à rouvrir
  const ok = () => { if (distress(x)) { setFilet('sos'); return } if (heavy(x, get().lang)) { setFilet('lourd'); return } const due = addDays(today(), days[w]); set((s) => ({ fears: [{ id: 'f' + stamp().toString(36), text: clean(x), p, created: today(), due }, ...s.fears] })); buzz('success'); chime([659.25, 880]); nav.close(); nav.tab('ciel'); nav.toast(t.fear.gone(date(due))) }
  if (filet === 'sos') return <Sos onBack={() => setFilet(null)} />
  if (filet === 'lourd') return <Lourd onBack={() => setFilet(null)} onGo={nav.close} />
  return <Sheet title={t.fear.t} sub={t.fear.sub} onClose={nav.close} tall foot={<Btn disabled={clean(x).length < 4} onClick={ok}><Cloud size={21} on />{t.fear.go}</Btn>}>
    <Champ auto rows={2} value={x} onChange={setX} placeholder={t.fear.ph} label={t.fear.t} />
    <div className="mt-8 flex items-end justify-between gap-4"><span className="pb-1.5 text-[1.0625rem] leading-snug text-balance">{t.fear.p}</span><span aria-hidden className="h1 shrink-0 whitespace-nowrap !text-[3.25rem] !leading-none tabular-nums">{pct(p)}</span></div><input type="range" min={0} max={100} step={10} value={p} onChange={(e) => setP(STEP.reduce((a, b) => (Math.abs(b - Number(e.target.value)) < Math.abs(a - Number(e.target.value)) ? b : a)))} aria-label={t.fear.p} aria-valuetext={pct(p)} className="seek mt-3 w-full" style={{ '--k': `${p}%`, '--rail': 'var(--fill)' } as React.CSSProperties} />
    <p className="mt-8 mb-3 text-[1.0625rem]">{t.fear.when}</p><div className="flex flex-wrap gap-2 pb-2">{t.fear.whens.map((k, i) => <Chip key={k} on={w === i} onClick={() => setW(i)}>{k}</Chip>)}</div>
  </Sheet>
}
export function CloudSheet({ id }: { id: string }) {
  const t = useT(), nav = useNav(), date = useDate(); const st = useStore((s) => s); const f = st.fears.find((x) => x.id === id); const [early, setEarly] = useState(false); const [res, setRes] = useState<'no' | 'soft' | 'yes' | null>(null); if (!f) return null; const due = f.due <= today() || early
  const close = (r: 'no' | 'soft' | 'yes') => { set((s) => ({ fears: s.fears.map((x) => (x.id === id ? { ...x, result: r, closed: today() } : x)) })); setRes(r); if (r !== 'yes') { const p = prove(r === 'no' ? t.fear.noT(f.text) : t.fear.softT(f.text), 'fear'); stage({ mark: p.id }); buzz('success'); chime() } }
  if (res) { const s = fearStats(st.fears); return <Sheet title={res === 'no' ? t.fear.no : res === 'soft' ? t.fear.soft : t.fear.yes} hideTitle onClose={() => { stage({ mark: null }); nav.close() }} foot={<Btn onClick={() => { stage({ mark: null }); nav.close(); if (res !== 'yes') nav.tab('ciel') }}>{t.cont}</Btn>}><div className="pb-2 text-center">{res === 'yes' ? <Pose n="calm" className="mx-auto h-44" /> : <Pose n="joy" className="pop mx-auto h-48" />}<p className="h2">{res === 'no' ? t.fear.no : res === 'soft' ? t.fear.soft : t.fear.yes}</p>{s.n >= 2 && <p className="mt-3 text-[1.0625rem] text-ink2">{t.fear.stat(s.came, s.n)}</p>}</div></Sheet> }
  return <Sheet title={due ? t.fear.due : t.fear.open(date(f.due))} onClose={nav.close} foot={due ? undefined : <Btn kind="soft" onClick={() => setEarly(true)}>{t.fear.early}</Btn>}><Art k="cloud" className="flotte mx-auto -mt-3 h-[clamp(120px,21cqh,190px)] w-56 object-contain drop-shadow-[0_16px_18px_rgba(60,40,120,.22)]" /><p className="mots mt-1 text-center text-[1.9375rem] leading-[1.1]">{nb(f.text)}</p><p className="mt-3 text-center text-[1rem] text-ink2">{t.fear.guess(f.p)}</p>{due && <><p className="mt-8 mb-3 text-center text-[1.0625rem]">{t.fear.q}</p><div className="flex flex-col gap-2 pb-1">{(['no', 'soft', 'yes'] as const).map((r, i) => <Btn key={r} kind={i === 0 ? 'sun' : 'soft'} onClick={() => close(r)}>{t.fear.a[i]}</Btn>)}</div></>}</Sheet>
}
