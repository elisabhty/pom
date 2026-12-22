import { useMemo, useState } from 'react'
import { dayOf, get, mainWish, patchDay, today, useStore } from '../lib/store'
import { sizeFor } from '../brain/brain'
import { SIGNS, type Size } from '../story/types'
import { BANK } from '../story/compose'
import { clean } from '../story/words'
import { Btn, Champ, nb, Sheet, SignIcon, tap, useNav, useT } from '../ui/kit'
import { Check } from '../ui/Icons'
/** Changer le signe ou le pas : quelques idées, ou les siennes. */
export function PickSheet({ what }: { what: 'sign' | 'step' }) {
  const t = useT(), nav = useNav(); const st = useStore((s) => s); const d = dayOf(st); const [own, setOwn] = useState(what === 'sign' ? (d.sign?.text ?? '') : d.step?.own ? d.step.text : ''); const w = mainWish(st)
  const steps = useMemo(() => { const s = get(); const th = w?.theme ?? 'self'; const z = sizeFor(s.days, today(), d.mood ?? 'calm'); const pool = BANK[s.lang].steps[th]; const l = ([0, 1, 2] as Size[]).flatMap((q) => [...pool[q]].map((text) => ({ text, size: q }))).sort((a, b) => Math.abs(a.size - z) - Math.abs(b.size - z)).filter((x, i, a) => a.filter((y, k) => k < i && y.size === x.size).length < 3); const c = d.step; return c && !l.some((x) => x.text === c.text) ? [{ text: c.text, size: c.size }, ...l] : l }, []) // eslint-disable-line
  const ok = () => { const x = clean(own); if (what === 'sign') patchDay({ sign: { text: x } }); else patchDay({ step: { text: x, size: d.step?.size ?? 0, own: true }, done: undefined }); nav.close() }
  const field = <div className="mt-7"><p className="mb-2.5 text-[1rem] text-ink2">{what === 'sign' ? t.plan.ownSign : t.plan.ownStep}</p><Champ big={false} rows={1} max={80} value={own} onChange={setOwn} onEnter={() => { if (clean(own).length > 2) ok() }} placeholder={what === 'sign' ? t.plan.signPh : t.plan.stepPh} label={what === 'sign' ? t.plan.ownSign : t.plan.ownStep} /></div>
  return <Sheet title={what === 'sign' ? t.plan.sign : t.plan.step} onClose={nav.close} tall foot={clean(own).length > 2 ? <Btn className="pop" onClick={ok}>{t.save}</Btn> : undefined}>
    {what === 'sign' ? <div className="-mx-2 grid grid-cols-4 gap-1 pt-1">{SIGNS.map((k) => { const on = d.sign?.key === k; return <button key={k} type="button" aria-pressed={on} aria-label={t.sign[k]} onClick={tap(() => { patchDay({ sign: { key: k } }); nav.close() }, 'light')} className="press relative grid aspect-square place-items-center">{on && <span aria-hidden className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(closest-side,rgba(255,200,90,.85),rgba(255,206,110,.2) 70%,transparent)' }} />}<SignIcon k={k} size={76} className="relative h-[82%] w-[82%] drop-shadow-[0_6px_8px_rgba(50,30,90,.22)]" />{on && <span className="absolute right-1 bottom-1 grid h-6 w-6 place-items-center rounded-full bg-ink text-ground"><Check size={13} /></span>}</button> })}</div>
      : <ul className="divide-y divide-line">{steps.map((x) => { const on = d.step?.text === x.text; return <li key={x.text}><button type="button" aria-pressed={on} onClick={tap(() => { patchDay({ step: { text: x.text, size: x.size }, done: undefined }); nav.close() }, 'light')} className="press flex min-h-[62px] w-full items-center gap-3 py-2.5 text-left"><span className={`flex-1 text-[1.0625rem] leading-snug first-letter:uppercase ${on ? 'font-extrabold' : ''}`}>{nb(x.text)}</span>{on ? <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-ground"><Check size={15} /></span> : <span className="shrink-0 text-[.875rem] text-ink2">{t.size[x.size]}</span>}</button></li> })}</ul>}
    {field}
  </Sheet>
}
