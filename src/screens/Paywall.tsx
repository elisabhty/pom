import { useEffect, useState } from 'react'
import { useStore, set } from '../lib/store'
import { buy, offers, restore, storeReady, type Offer } from '../lib/plus'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { base, Btn, Pose, Round, tap, ThemeIcon, useFocusTitle, useNav, useT } from '../ui/kit'
import { Scene } from '../ui/Scene'
import { Check, X } from '../ui/Icons'
export function Paywall() {
  const t = useT(), nav = useNav(); const lang = useStore((s) => s.lang), plus = useStore((s) => s.plus); const h = useFocusTitle<HTMLHeadingElement>(); const [o, setO] = useState<Offer[]>([]); const [sel, setSel] = useState<'year' | 'month'>('year'); const [busy, setBusy] = useState(false); const [err, setErr] = useState(false)
  useEffect(() => { void offers(lang).then(setO) }, [lang]); const cur = o.find((x) => x.id === sel)
  const go = async () => { if (!cur) return; setBusy(true); setErr(false); const r = await buy(cur, [t.plus.tl[1][0], t.plus.tl[1][1]]); setBusy(false); if (r === 'ok') { buzz('success'); chime() } else if (r === 'error') setErr(true) }
  const link = (l: string, f: string) => <a key={l} href={`${base}legal/${f}.html`} target="_blank" rel="noreferrer" className="underline underline-offset-2">{l}</a>
  return (
    <div className="rise absolute inset-0 flex flex-col bg-ground" role="dialog" aria-modal="true" aria-label="Pom+">
      <div className="scroll min-h-0 flex-1 pb-3">
        <div className="relative h-60 overflow-hidden rounded-b-[36px]"><Scene part="morning" className="absolute inset-0" y={84} /><Pose n={plus ? 'joy' : 'wave'} className="absolute -bottom-5 left-1/2 h-[88%] -translate-x-1/2" />{(['work', 'love', 'home', 'travel'] as const).map((x, i) => <span key={x} aria-hidden className="sway absolute" style={{ left: ['5%', '13%', '76%', '82%'][i], top: ['48%', '20%', '18%', '50%'][i], animationDelay: `${-i}s` }}><ThemeIcon th={x} size={i % 2 ? 50 : 58} /></span>)}</div>
        <div className="absolute right-4" style={{ top: 'calc(var(--st) + 12px)' }}><Round glass label={t.close} onClick={nav.close}><X size={20} /></Round></div>
        <div className="px-5 pt-5"><h1 ref={h} tabIndex={-1} className="h1 text-center">{plus ? t.plus.on : t.plus.t}</h1>{!plus && <p className="mx-auto mt-2 max-w-[21rem] text-center text-[1.0625rem] leading-snug text-ink2 text-balance">{t.plus.sub}</p>}
          <ul className="mt-5 flex flex-col gap-3">{t.plus.perks.map(([a, b]) => <li key={a} className="flex items-start gap-3"><span aria-hidden className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sun text-sunink"><Check size={17} /></span><span><span className="block text-[1.0625rem] leading-snug font-extrabold">{a}</span><span className="block text-[.9375rem] leading-snug text-ink2">{b}</span></span></li>)}</ul>
          {!plus && <><div role="radiogroup" aria-label="Pom+" className="mt-5 flex flex-col gap-2.5">{o.map((x) => { const on = sel === x.id; return <button key={x.id} type="button" role="radio" aria-checked={on} onClick={tap(() => setSel(x.id), 'light')} className="press card flex min-h-[4.25rem] items-center gap-3.5 px-4 text-left" style={{ boxShadow: on ? 'inset 0 0 0 3px #ffc531, var(--shadow)' : undefined }}><span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full" style={{ background: on ? '#ffc531' : 'var(--fill)', color: '#3a2300' }}>{on && <Check size={17} />}</span><span className="flex-1"><span className="flex items-center gap-2 text-[1.0625rem] font-extrabold">{x.id === 'year' ? t.plus.year : t.plus.month}{x.trial && <span className="rounded-full bg-leafsoft px-2.5 py-0.5 text-[.8125rem] text-leaf">{t.plus.trial}</span>}</span>{x.perMonth && <span className="block text-[.9375rem] text-ink2">{t.plus.per(x.perMonth)}</span>}</span><span className="text-[1.125rem] font-extrabold">{x.price}</span></button> })}</div>
            {cur?.trial && <ol className="mt-5">{t.plus.tl.map(([a, b], i) => <li key={a} className="relative flex gap-3.5 pb-3.5"><span aria-hidden className="relative z-10 mt-1 h-4 w-4 shrink-0 rounded-full" style={{ background: i === 0 ? '#ffc531' : 'var(--ground)', boxShadow: 'inset 0 0 0 3px #ffc531' }} />{i < 2 && <span aria-hidden className="absolute top-4 bottom-0 left-[7px] w-[2px] bg-sun/50" />}<span><span className="block text-[.9375rem] font-extrabold">{a}</span><span className="block text-[.9375rem] leading-snug text-ink2">{b}</span></span></li>)}</ol>}</>}
        </div>
      </div>
      <div className="shrink-0 px-5 pt-2" style={{ paddingBottom: 'calc(max(var(--sb), 12px) + 4px)' }}>
        {plus ? <><Btn onClick={nav.close}>{t.cont}</Btn>{!storeReady && <Btn kind="plain" onClick={() => set({ plus: false })}>{t.plus.no}</Btn>}</> : <>{err && <p role="alert" className="mb-2 text-center text-[.9375rem] font-bold text-blush">{t.plus.err}</p>}<Btn disabled={busy || !cur} onClick={() => void go()}>{cur?.trial ? t.plus.ctaTrial : t.plus.cta}</Btn><p className="mt-2 text-center text-[.875rem] leading-snug font-bold text-ink2">{cur ? (cur.trial ? t.plus.after(cur.price) : t.plus.monthly(cur.price)) : ''}</p>{!storeReady && <p className="mt-1 text-center text-[.8125rem] leading-snug text-ink2">{t.plus.preview}</p>}<div className="mt-1.5 flex items-center justify-center gap-4 text-[.8125rem] font-bold text-ink2">{link(t.set.terms, lang === 'fr' ? 'conditions' : 'terms')}{link(t.set.privacy, lang === 'fr' ? 'confidentialite' : 'privacy')}{storeReady && <button type="button" className="min-h-8 underline underline-offset-2" onClick={() => void restore().then(() => nav.toast(t.set.restored)).catch(() => setErr(true))}>{t.set.restore}</button>}</div></>}
      </div>
    </div>)
}
