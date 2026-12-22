import { useMemo, useState } from 'react'
import { dayOf, get, mainWish, patchDay, today, useStore } from '../lib/store'
import { pickSign, pickStep, sizeFor } from '../brain/brain'
import { SIGNS, type Size } from '../story/types'
import { BANK } from '../story/compose'
import { clean } from '../story/words'
import { Btn, nb, Sheet, SignIcon, tap, useNav, useT } from '../ui/kit'
import { Check } from '../ui/Icons'
/** Changer le signe ou le pas : quelques idées, ou les siennes. */
export function PickSheet({ what }: { what: 'sign' | 'step' }) {
  const t = useT(), nav = useNav(); const st = useStore((s) => s); const d = dayOf(st); const [own, setOwn] = useState(what === 'sign' ? (d.sign?.text ?? '') : d.step?.own ? d.step.text : ''); const w = mainWish(st)
  const steps = useMemo(() => { const s = get(); const th = w?.theme ?? 'self'; const z = sizeFor(s.days, today(), d.mood ?? 'calm'); const pool = BANK[s.lang].steps[th]; return ([0, 1, 2] as Size[]).flatMap((q) => [...pool[q]].map((text) => ({ text, size: q }))).sort((a, b) => Math.abs(a.size - z) - Math.abs(b.size - z)).filter((x, i, a) => a.filter((y, k) => k < i && y.size === x.size).length < 3) }, []) // eslint-disable-line
  const ok = () => { const x = clean(own); if (what === 'sign') patchDay({ sign: { text: x } }); else patchDay({ step: { text: x, size: d.step?.size ?? 0, own: true }, done: undefined }); nav.close() }
  const field = <div className="mt-5"><label className="px-1 text-[.9375rem] font-extrabold text-ink2" htmlFor="own">{what === 'sign' ? t.plan.ownSign : t.plan.ownStep}</label><input id="own" value={own} onChange={(e) => setOwn(e.target.value.slice(0, 80))} onKeyDown={(e) => { if (e.key === 'Enter' && clean(own).length > 2) ok() }} placeholder={what === 'sign' ? t.plan.signPh : t.plan.stepPh} enterKeyHint="done" className="mt-2 min-h-14 w-full rounded-[22px] bg-card px-5 text-[1.0625rem] font-bold shadow-(--shadow) placeholder:text-ink3" /></div>
  return <Sheet title={what === 'sign' ? t.plan.sign : t.plan.step} onClose={nav.close} tall foot={<Btn disabled={clean(own).length < 3} onClick={ok}>{t.save}</Btn>}>
    {what === 'sign' ? <div className="grid grid-cols-4 gap-2 pt-1">{SIGNS.map((k) => { const on = d.sign?.key === k; return <button key={k} type="button" aria-pressed={on} aria-label={t.sign[k]} onClick={tap(() => { patchDay({ sign: { key: k } }); nav.close() }, 'light')} className="press relative grid aspect-square place-items-center rounded-[22px] bg-card shadow-(--shadow)" style={{ boxShadow: on ? '0 0 0 3px var(--ground), 0 0 0 5.5px #ffc531' : undefined }}><SignIcon k={k} size={62} className="h-[74%] w-[74%]" />{on && <span className="absolute -top-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-sun text-sunink"><Check size={14} /></span>}</button> })}</div>
      : <ul className="flex flex-col gap-2 pt-1">{steps.map((x) => { const on = d.step?.text === x.text; return <li key={x.text}><button type="button" aria-pressed={on} onClick={tap(() => { patchDay({ step: { text: x.text, size: x.size }, done: undefined }); nav.close() }, 'light')} className="press flex min-h-[60px] w-full items-center gap-3 rounded-[22px] bg-card px-4 py-2.5 text-left shadow-(--shadow)" style={{ boxShadow: on ? '0 0 0 3px var(--ground), 0 0 0 5.5px #ffc531' : undefined }}><span className="flex-1 text-[1.0625rem] leading-snug font-bold first-letter:uppercase">{nb(x.text)}</span><span className="shrink-0 rounded-full bg-fill px-2.5 py-1 text-[.8125rem] font-extrabold text-ink2">{t.size[x.size]}</span></button></li> })}</ul>}
    {field}
  </Sheet>
}
export { pickSign, pickStep }
