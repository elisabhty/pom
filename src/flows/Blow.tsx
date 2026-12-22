import { useEffect, useMemo, useRef } from 'react'
import { Btn, Foot, nb, useFocusTitle, useT } from '../ui/kit'
import { reduced } from '../ui/Pom'
import { stage, useFit } from '../ui/stage'
import { envoler, seuil } from '../ui/Lettres'
import { micPossible } from '../lib/mic'
import { Mic } from '../ui/Icons'
import { useBlow } from './useBlow'
/** On souffle, et la phrase elle-même part en graines, lettre après lettre. */
export function Blow({ text, wish, light, onGone, onDone }: { text: string; wish?: boolean; light: boolean; onGone?: () => void; onDone: () => void }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); const b = useBlow(true, () => { onGone?.(); setTimeout(onDone, reduced() ? 900 : 2900) }); const w = useMemo(() => nb(text).split(' '), [text]); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null), mots = useRef<HTMLParagraphElement>(null); useFit(low, head)
  const go = useRef<((p: number) => void) | null>(null), at = useRef<number[]>([])
  useEffect(() => { stage({ view: 'blow', puff: 1, gone: 0, breath: null, follow: true, dim: 0 }) }, [])
  // chaque lettre s'efface à l'instant où ses graines partent
  if (b.p > 0 && !go.current && mots.current) { const r = mots.current.getBoundingClientRect(); at.current = [...mots.current.querySelectorAll('[data-l]')].map((e) => { const q = e.getBoundingClientRect(); return seuil((q.left + q.width / 2 - r.left) / r.width, (q.top + q.height / 2 - r.top) / r.height) }); go.current = envoler(mots.current, light) }
  useEffect(() => { go.current?.(Math.min(1.1, b.p * 1.12)) }, [b.p]); const P = b.p * 1.12; let n = 0
  return (
    <div className={`${light ? 'nuit' : 'jour'} absolute inset-0`}>
      <button type="button" aria-label={t.blow.btn} disabled={b.gone} {...b.hold} className="absolute inset-x-0 bottom-[18%] z-0 h-[56%] rounded-full" style={{ touchAction: 'none' }}>{b.lv > 0.05 && !reduced() && <span aria-hidden className="absolute top-[4%] left-1/2 -ml-[36%] h-[74%] w-[72%] rounded-full border border-white/80" style={{ animation: 'ring 1s ease-out infinite' }} />}</button>
      <div ref={head} className="halo pointer-events-none absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 34px)' }}>
        <h1 ref={h} tabIndex={-1} key={String(b.gone)} className="rise text-[1.0625rem] font-medium opacity-80">{b.gone ? (wish ? t.blow.goneWish : t.blow.gone) : wish ? t.blow.tWish : t.blow.t}</h1>
        <p className="sr-only">{text}</p>{!b.gone && <button type="button" className="sr-only pointer-events-auto" onClick={b.seul}>{t.blow.seul}</button>}
        <p ref={mots} className="mots mt-3 text-[clamp(1.9rem,9.2cqw,2.75rem)] leading-[1.1]" style={{ animation: 'rise .8s .28s var(--out) backwards' }} aria-hidden>{w.map((x, i) => <span key={i} aria-hidden><span className="inline-block whitespace-nowrap">{[...x].map((c, k) => { const o = b.p > 0 ? 1 - Math.max(0, Math.min(1, (P - (at.current[n++] ?? 0) - 0.02) / 0.1)) : 1; return <span key={k} data-l style={{ opacity: o }}>{c}</span> })}</span>{i < w.length - 1 ? ' ' : ''}</span>)}</p>
      </div>
      <Foot ref={low} className="text-center text-[#fff8ec]" style={{ opacity: b.gone ? 0 : 1, transition: 'opacity .4s', textShadow: '0 1px 8px rgba(16,28,8,.75)' }}>
        {b.mic === 'on' ? <><p className="text-[1.125rem] leading-snug font-medium text-balance">{b.p > 0.05 ? t.blow.keep : t.blow.near}</p><p className="mt-2 text-[.9375rem] opacity-85">{t.blow.hold}</p></>
          : b.mic === 'no' ? <p className="py-2 text-[1.125rem] leading-snug font-medium text-balance">{b.p > 0.05 ? t.blow.keep : micPossible() ? t.blow.denied : t.blow.holdOnly}</p>
            : <div className="rise" inert={b.gone}><Btn onClick={() => void b.start()} disabled={b.mic === 'wait'}><Mic size={20} />{t.blow.allow}</Btn><p className="mt-3 text-[1rem] font-medium">{t.blow.hold}</p><p className="mt-1 text-[.8125rem] leading-snug opacity-85 text-balance">{t.blow.why}</p></div>}
      </Foot>
    </div>
  )
}
