// L'appel de soi, un an plus tard : sa propre voix, d'abord comme au téléphone, puis tout près.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { get, mainWish, set, today } from '../lib/store'
import { inAYear, ambFor } from '../lib/story'
import { sentence } from '../story/words'
import { Show, unlock } from '../voice/show'
import { stage } from '../ui/stage'
import { buzz } from '../lib/native'
import { ringStart } from '../lib/sfx'
import { usePhoto } from '../lib/photo'
import { nb, Pose, tap, useFocusTitle, useLocale, useNav, useT } from '../ui/kit'
import { Phone } from '../ui/Icons'
export const CALL = ['call-0', 'call-1', 'call-2', 'call-3']
export function Ring() {
  const t = useT(), nav = useNav(), loc = useLocale(); const h = useFocusTitle<HTMLHeadingElement>(); const st = useRef(get()).current; const w = mainWish(st); const photo = usePhoto(w?.photo ? w.id : null); const [on, setOn] = useState(false); const show = useRef<Show | null>(null)
  const [y, m, d] = inAYear(today()).split('-').map(Number); const date = new Date(y, m - 1, d).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' })
  useEffect(() => { stage({ view: 'away', night: true, dim: 0.35 }); const stop = ringStart(); const i = setInterval(() => buzz('medium'), 1600); if (on) { stop(); clearInterval(i) } return () => { stop(); clearInterval(i) } }, [on])
  useEffect(() => () => { show.current?.stop(); stage({ night: false, dim: 0 }) }, [])
  const end = () => { set({ called: today() }); nav.flow(null) }
  const take = () => { unlock(); const lines = t.call.lines(sentence(w?.text ?? '')).map((x, i) => ({ text: x, id: null, kind: i === 1 ? ('you' as const) : ('pom' as const), pause: i === 3 ? 2.4 : i === 0 ? 1.6 : 1.3 })); const s = new Show(lines, { lang: st.lang, call: CALL, amb: ambFor(st), music: st.music }); s.prepare(); show.current = s; setOn(true) }
  return (
    <div className="nuit absolute inset-0 overflow-hidden" role="dialog" aria-modal="true" aria-label={t.call.t}>
      {photo && <><img src={photo} alt="" className="fade absolute inset-0 h-full w-full object-cover" style={{ filter: on ? undefined : 'blur(18px) brightness(.7)', transform: on ? 'scale(1.02)' : 'scale(1.12)', transition: 'filter 2.4s ease, transform 6s ease' }} /><div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(14,10,40,.55),rgba(14,10,40,.25) 45%,rgba(14,10,40,.7))' }} /></>}
      <div className="absolute inset-x-0 flex flex-col items-center px-7 text-center" style={{ top: 'calc(var(--st) + 9%)' }}>
        <p className="text-[1.0625rem] opacity-80">{t.call.from(date)}</p><h1 ref={h} tabIndex={-1} className="h1 mt-1 !text-[4.2rem] !leading-none">{t.call.me}</h1>
        {!on && <span className="relative mt-12 grid h-52 w-52 place-items-center">{[0, 1, 2].map((i) => <span key={i} aria-hidden className="absolute inset-0 rounded-full border border-white/60" style={{ animation: `ring 2.4s ${i * 0.8}s ease-out infinite` }} />)}<span className="grid h-40 w-40 place-items-center overflow-hidden rounded-full bg-white/14"><Pose n="wave" className="mt-3 h-[112%]" /></span></span>}
      </div>
      {on && show.current && <Talk show={show.current} onEnd={end} />}
      <div className="absolute inset-x-0 bottom-0 flex justify-around px-10" style={{ paddingBottom: 'calc(max(var(--sb), 20px) + 34px)' }}>
        <button type="button" onClick={tap(end, 'medium')} className="press flex flex-col items-center gap-3 text-[.9375rem] font-medium"><span className="grid h-[78px] w-[78px] place-items-center rounded-full bg-[#e5463a]"><Phone size={34} className="rotate-[135deg]" /></span>{on ? t.call.end : t.call.not}</button>
        {!on && <button type="button" onClick={tap(take, 'medium')} className="press flex flex-col items-center gap-3 text-[.9375rem] font-medium"><span className="shake grid h-[78px] w-[78px] place-items-center rounded-full bg-[#3fae58]"><Phone size={34} /></span>{t.call.take}</button>}
      </div>
    </div>
  )
}
function Talk({ show, onEnd }: { show: Show; onEnd: () => void }) {
  useSyncExternalStore(show.sub, show.snap, show.snap); const e = useRef(onEnd); e.current = onEnd; useEffect(() => { show.play() }, [show]); const over = show.state === 'end'; useEffect(() => { if (over) { const i = setTimeout(() => e.current(), 900); return () => clearTimeout(i) } }, [over]); const l = show.lines[Math.min(show.i, show.lines.length - 1)]; const w = l?.text.split(/\s+/) ?? []
  return <div className="absolute inset-x-0 flex flex-col items-center px-7 text-center" style={{ top: '32%' }}><div aria-hidden className="mb-7 flex h-14 items-center gap-[5px]">{Array.from({ length: 21 }, (_, i) => <span key={i} className="w-[5px] rounded-full bg-white/85" style={{ height: `${show.gap || show.state !== 'play' ? 9 : 14 + 74 * Math.abs(Math.sin(show.t * 6.1 + i * 0.9) * Math.sin(show.t * 2.3 + i * 0.37))}%`, transition: 'height .09s linear' }} />)}</div>{l && <p key={show.i} className={`${l.kind === 'you' ? 'mots' : 'dire'} !text-[min(9cqw,2.5rem)] !leading-[1.12]`} style={{ animation: 'lineIn .7s var(--out) backwards', color: l.kind === 'you' ? '#ffdf94' : undefined, textShadow: '0 1px 18px rgba(16,12,46,.6)' }}>{w.map((x, i) => <span key={i} style={{ opacity: show.gap || show.t >= (show.words[i] ?? 0) ? 1 : 0.3, transition: 'opacity .3s' }}>{nb(x)}{i < w.length - 1 ? ' ' : ''}</span>)}</p>}</div>
}
