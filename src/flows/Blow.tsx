import { useEffect, useRef } from 'react'
import { Btn, nb, useFocusTitle, useT } from '../ui/kit'
import { reduced } from '../ui/Pom'
import { stage, useFit } from '../ui/stage'
import { micPossible } from '../lib/mic'
import { Mic } from '../ui/Icons'
import { useBlow } from './useBlow'
/** Les mots s'envolent avec les graines. */
export function Blow({ text, wish, light, onGone, onDone }: { text: string; wish?: boolean; light: boolean; onGone?: () => void; onDone: () => void }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); const b = useBlow(true, () => { onGone?.(); setTimeout(onDone, reduced() ? 900 : 2300) }); const w = text.split(/\s+/); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head)
  useEffect(() => { stage({ view: 'blow', puff: 1, gone: 0, breath: null, follow: true, dim: 0 }) }, [])
  return (
    <div className="absolute inset-0">
      <button type="button" aria-label={t.blow.btn} disabled={b.gone} {...b.hold} className="absolute inset-x-0 bottom-[20%] z-0 h-[52%] rounded-full" style={{ touchAction: 'none' }}>{b.lv > 0.05 && !reduced() && <span aria-hidden className="absolute top-[4%] left-1/2 -ml-[34%] h-[74%] w-[68%] rounded-full border-2 border-white/70" style={{ animation: 'ring .9s ease-out infinite' }} />}</button>
      <div ref={head} className={`pointer-events-none absolute inset-x-0 top-0 px-7 text-center ${light ? 'text-white' : 'text-[#2b1d3f]'}`} style={{ paddingTop: 'calc(var(--st) + 14px + 3vh)' }}>
        <h1 ref={h} tabIndex={-1} className="text-[1.0625rem] font-extrabold opacity-90">{b.gone ? (wish ? t.blow.goneWish : t.blow.gone) : wish ? t.blow.tWish : t.blow.t}</h1>
        <p className="story mt-3 text-[1.875rem] leading-[1.16]" aria-label={text}>{w.map((x, i) => { const k = Math.max(0, Math.min(1, (b.p * 1.35 - (i / w.length) * 0.6) / 0.6)); const r = reduced(); return <span key={i} aria-hidden className="inline-block whitespace-pre" style={{ opacity: 1 - k, transform: r ? undefined : `translate(${-k * k * (50 + (i % 3) * 26)}px, ${-k * k * (34 + (i % 4) * 14)}px) rotate(${-k * (i % 2 ? 9 : -6)}deg)`, filter: r || k === 0 ? undefined : `blur(${k * 5}px)` }}>{nb(x) + (i < w.length - 1 ? ' ' : '')}</span> })}</p>
      </div>
      <div ref={low} className="absolute inset-x-0 bottom-0 px-4" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 6px)', opacity: b.gone ? 0 : 1, transition: 'opacity .4s' }} inert={b.gone}>
        <div className="rise rounded-[30px] bg-card p-4 text-center text-ink shadow-(--shadow)">
          {b.mic === 'on' ? <><p className="text-[1.0625rem] leading-snug font-extrabold text-balance">{b.p > 0.05 ? t.blow.keep : t.blow.near}</p><p className="mt-1.5 text-[.875rem] font-semibold text-ink2">{t.blow.hold}</p></>
            : b.mic === 'no' ? <p className="py-1 text-[1rem] leading-snug font-bold text-balance">{b.p > 0.05 ? t.blow.keep : micPossible() ? t.blow.denied : t.blow.holdOnly}</p>
              : <><Btn onClick={() => void b.start()} disabled={b.mic === 'wait'}><Mic size={20} />{t.blow.allow}</Btn><p className="mt-2.5 text-[.8125rem] leading-snug font-semibold text-ink2 text-balance">{t.blow.why}</p><p className="mt-1 text-[.9375rem] font-extrabold">{t.blow.hold}</p></>}
        </div>
      </div>
    </div>
  )
}
