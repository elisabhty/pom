import { useMemo, useRef, useState } from 'react'
import { dayOf, get, mainWish, patchDay, set, today, useStore } from '../lib/store'
import { sizeFor, stepsOf, topicFor } from '../brain/brain'
import type { When } from '../brain/types'
import { HEARS, SIGNS, type Hear, type Sign, type Size } from '../story/types'
import { clean } from '../story/words'
import { buzz, isNative, planReminders } from '../lib/native'
import { partOfDay } from '../lib/growth.js'
import { Btn, Champ, Chip, nb, Sheet, SignIcon, Switch, tap, useLocale, useNav, useT } from '../ui/kit'
import { Check, Eye } from '../ui/Icons'
/** Changer le clin d'œil ou le pas : quelques idées, ou les siennes. */
export function PickSheet({ what }: { what: 'sign' | 'step' }) { return what === 'sign' ? <Clins /> : <Pas /> }
/** Plus de clin d'œil, avec un retour en arrière. */
function useSansClin() { const t = useT(), nav = useNav(); return () => { const { off } = get(), avant = dayOf(get()).sign; patchDay({ sign: undefined }); set({ off: [...off.filter((x) => x !== 'sign'), 'sign'] }); nav.close(); nav.toast(t.plan.signOff, () => { set({ off }); patchDay({ sign: avant }) }) } }
function Clins() {
  const t = useT(), nav = useNav(), none = useSansClin(); const st = useStore((s) => s), d = dayOf(st); const [own, setOwn] = useState(d.sign?.text ?? ''); const hear = !!st.hear
  const pick = (k: Sign | Hear) => { patchDay({ sign: { key: k }, seen: undefined }); nav.close() }
  const grid = (l: (Sign | Hear)[]) => <div className="-mx-2 grid grid-cols-4 gap-x-0.5 gap-y-3 pt-1">{l.map((k) => { const on = d.sign?.key === k; return <button key={k} type="button" aria-pressed={on} onClick={tap(() => pick(k), 'light')} className="press flex min-w-0 flex-col items-center gap-1 text-center"><span className="relative grid aspect-square w-[76%] place-items-center">{on && <span aria-hidden className="absolute -inset-1.5 rounded-full" style={{ background: 'radial-gradient(closest-side,rgba(255,200,90,.85),rgba(255,206,110,.2) 70%,transparent)' }} />}<SignIcon k={k} size={76} className="relative h-full w-full drop-shadow-[0_6px_8px_rgba(50,30,90,.22)]" />{on && <span className="absolute right-0 bottom-0 grid h-6 w-6 place-items-center rounded-full bg-ink text-ground"><Check size={13} /></span>}</span><span className={`px-0.5 text-[.75rem] leading-[1.12] text-balance ${on ? 'font-extrabold' : 'text-ink2'}`}>{nb(t.sign[k])}</span></button> })}</div>
  const H = ({ children }: { children: string }) => <h3 className="mt-7 mb-3 text-[1rem] text-ink2 first:mt-1">{children}</h3>
  return <Sheet title={t.plan.sign} sub={t.plan.signSub} onClose={nav.close} tall foot={clean(own).length > 2 && clean(own) !== d.sign?.text ? <Btn className="pop" onClick={() => { patchDay({ sign: { text: clean(own) }, seen: undefined }); nav.close() }}>{t.save}</Btn> : <Btn kind="soft" onClick={none}>{t.plan.noSign}</Btn>}>
    <H>{t.plan.hear}</H>{grid(HEARS)}
    {!hear && <><H>{t.plan.see}</H>{grid([...SIGNS.filter((x) => x !== 'watch'), 'watch'])}</>}
    <div className="mt-7 flex items-center gap-3 text-[1rem] leading-snug"><span className="flex-1">{t.plan.onlyHear}</span><Switch on={hear} set={(v) => set({ hear: v })} label={t.plan.onlyHear} /></div>
    <H>{t.plan.ownSign}</H><Champ big={false} rows={1} max={80} value={own} onChange={setOwn} placeholder={t.plan.signPh} label={t.plan.ownSign} />
  </Sheet>
}
function Pas() {
  const t = useT(), nav = useNav(); const st = useStore((s) => s), d = dayOf(st), w = mainWish(st); const [own, setOwn] = useState(d.step?.own ? d.step.text : '')
  // la bonne taille d'abord, trois de chaque ; le pas du moment en tête s'il n'y est pas
  const steps = useMemo(() => { const s = get(); const z = sizeFor(s.days, today(), d.mood ?? 'calm'); const pool = stepsOf(s.lang, w?.theme ?? 'self', topicFor(w, s)); const l = ([0, 1, 2] as Size[]).flatMap((q) => pool[q].map((text) => ({ text, size: q }))).sort((a, b) => Math.abs(a.size - z) - Math.abs(b.size - z)).filter((x, i, a) => a.filter((y, k) => k < i && y.size === x.size).length < 4); const c = d.step; return c && !c.own && !l.some((x) => x.text === c.text) ? [{ text: c.text, size: c.size }, ...l] : l }, []) // eslint-disable-line
  const garde = (s: { text: string; size: Size; own?: boolean; picked?: boolean }) => { patchDay({ step: { ...s, wish: w?.id }, done: undefined }); void planReminders(); nav.close() }
  const x = clean(own), neuf = x.length > 2 && x !== (d.step?.own ? d.step.text : '')
  return <Sheet title={t.plan.step} onClose={nav.close} tall foot={neuf ? <Btn className="pop" onClick={() => garde({ text: x, size: d.step?.size ?? 0, own: true })}>{t.save}</Btn> : undefined}>
    <Champ big={false} rows={1} max={90} value={own} onChange={setOwn} onEnter={() => { if (neuf) garde({ text: x, size: d.step?.size ?? 0, own: true }) }} placeholder={t.plan.stepPh} label={t.plan.ownStep} /><p className="mt-2 mb-5 px-1 text-[.875rem] leading-snug text-ink2">{t.plan.ownStep}. {t.plan.keep}</p>
    <ul className="divide-y divide-line">{steps.map((y) => { const on = d.step?.text === y.text; return <li key={y.text}><button type="button" aria-pressed={on} onClick={tap(() => garde({ text: y.text, size: y.size, picked: true }), 'light')} className="press flex min-h-[62px] w-full items-center gap-3 py-2.5 text-left"><span className={`flex-1 text-[1.0625rem] leading-snug first-letter:uppercase ${on ? 'font-extrabold' : ''}`}>{nb(y.text)}</span>{on ? <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-ground"><Check size={15} /></span> : <span className="shrink-0 text-[.875rem] text-ink2">{t.size[y.size]}</span>}</button></li> })}</ul>
  </Sheet>
}
/** Le clin d'œil du jour, de près : ce que c'est, l'avoir remarqué, ou en changer. */
export function ClinSheet() {
  const t = useT(), nav = useNav(), sans = useSansClin(); const d0 = useStore((s) => dayOf(s)), d1 = useRef(d0); if (d0.sign) d1.current = d0; const d = d1.current; const n = d.seen?.length ?? 0; if (!d.sign) return null
  return <Sheet title={t.home.wink(d.sign.key ? t.sign[d.sign.key] : clean(d.sign.text ?? ''))} sub={t.plan.signSub} onClose={nav.close} foot={<div className="flex gap-2"><Btn className="!w-auto flex-[1.45]" onClick={() => { nav.close(); nav.flow({ k: 'seen' }) }}>{t.home.seen}</Btn><Btn kind="soft" className="!w-auto flex-1" onClick={() => nav.swap({ k: 'pick', what: 'sign' })}>{t.change}</Btn></div>}>
    <div className="flex flex-col items-center pt-1 pb-3">{d.sign.key ? <SignIcon k={d.sign.key} size={150} className="float drop-shadow-[0_14px_16px_rgba(50,30,90,.24)]" /> : <Eye size={64} className="my-6" />}{n > 0 && <p className="mt-3 text-[1rem] text-ink2">{t.home.seenN(n)}</p>}<button type="button" onClick={tap(sans)} className="press mt-2 min-h-11 px-4 text-[1rem] font-medium text-ink2 underline underline-offset-4">{t.plan.noSign}</button></div>
  </Sheet>
}
export const QUAND: When['k'][] = ['now', 'noon', 'home', 'bed', 'own']
/** Le moment du petit pas : demandé une fois, retenu, changé d'un toucher. */
export function WhenSheet() {
  const t = useT(), nav = useNav(); const w = useStore((s) => s.when); const [own, setOwn] = useState(w?.k === 'own' ? (w.text ?? '') : ''), [libre, setLibre] = useState(w?.k === 'own')
  const garde = (x: When) => { set({ when: { ...x, remind: w?.remind } }); void planReminders(); buzz('success') }; const sonne = w && (w.k === 'noon' || w.k === 'home' || w.k === 'bed')
  return <Sheet title={t.when.t} sub={t.when.sub} onClose={nav.close} foot={libre ? <Btn disabled={clean(own).length < 3} onClick={() => { garde({ k: 'own', text: clean(own) }); nav.close() }}>{t.save}</Btn> : undefined}>
    <div className="flex flex-wrap gap-2 pt-1 pb-2">{QUAND.map((k) => <Chip key={k} on={libre ? k === 'own' : w?.k === k} onClick={() => { if (k === 'own') { setLibre(true); return } setLibre(false); garde({ k }); if (!isNative || k === 'now') setTimeout(nav.close, 240) }}>{t.when[k]}</Chip>)}</div>
    {libre && <div className="mt-3 pb-1"><Champ auto big={false} rows={1} max={50} value={own} onChange={setOwn} onEnter={() => { if (clean(own).length > 2) { garde({ k: 'own', text: clean(own) }); nav.close() } }} placeholder={t.when.ph} label={t.when.own} /></div>}
    {isNative && sonne && !libre && <div className="mt-4 flex min-h-12 items-center gap-3 pb-2 text-[1.0625rem]"><span className="flex-1">{t.when.remind}</span><Switch on={!!w.remind} set={(v) => { set({ when: { ...w, remind: v } }); void planReminders() }} label={t.when.remind} /></div>}
  </Sheet>
}
/** À quelle heure commence sa journée ? Le matin, le soir et les histoires suivent. */
const DECALE = [0, 5, 8, 12]
export function SoirSheet() { const t = useT(), nav = useNav(), loc = useLocale(); const s = useStore((x) => x.shift ?? 0); return <Sheet title={t.set.soirT} sub={t.set.soirSub} onClose={nav.close}><div className="flex flex-wrap gap-2 pt-1 pb-3">{t.set.soirL.map((l, i) => <Chip key={l} on={DECALE[i] === s} onClick={() => { const d = DECALE[i], h = [...Array(24).keys()].find((x) => partOfDay((x - d + 24) % 24) === 'evening' && partOfDay((x - 1 - d + 48) % 24) !== 'evening') ?? 18; set({ shift: d }); void planReminders(); setTimeout(() => { nav.close(); nav.toast(t.set.soirOk(new Date(2026, 0, 1, h).toLocaleTimeString(loc, { hour: 'numeric' }))) }, 240) }}>{l}</Chip>)}</div></Sheet> }
export const debutDe = (shift = 0) => Math.max(0, DECALE.indexOf(shift))
