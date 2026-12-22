// Tes preuves : une aigrette dans le ciel, une graine par chose vraie. Les peurs passent en nuage.
import { useRef, useState } from 'react'
import { blowPuff, today, useStore } from '../lib/store'
import { puff } from '../brain/brain'
import { buzz } from '../lib/native'
import { chime, windSet, windStart, windStop } from '../lib/sfx'
import { stage, useFit } from '../ui/stage'
import { Art, Btn, Round, Say, Sous, tap, useDate, useNav, useT } from '../ui/kit'
import { Lines, Plus, Wind } from '../ui/Icons'
import type { Part } from '../ui/Scene'
export function Ciel({ part }: { part: Part }) {
  const t = useT(), nav = useNav(), date = useDate(); const st = useStore((s) => s); const p = puff(st); const full = p.filled >= p.size; const [go, setGo] = useState(false); const open = st.fears.filter((f) => !f.result).sort((a, b) => (a.due < b.due ? -1 : 1)).slice(0, 3)
  const blow = () => { setGo(true); stage({ burst: Date.now() }); windStart(); windSet(0.8); buzz('success'); setTimeout(() => windSet(0), 1500); setTimeout(() => { windStop(); chime(); blowPuff(); setGo(false) }, 3300) }
  const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head, `${p.filled}${full}`, 'ciel')
  const POS = [['3%', '27%', 92], ['72%', '23%', 104], ['66%', '62%', 88]] as const
  return (
    <div className="pointer-events-none absolute inset-0">
      <header className="nuit absolute inset-x-0 top-0 flex items-center justify-between px-5" style={{ paddingTop: 'calc(var(--st) + 10px)' }}><span className="w-[46px]" /><h1 className="vu halo text-[1.0625rem] font-extrabold">{t.ciel.t}</h1><Round glass label={t.ciel.list} onClick={() => nav.open({ k: 'book' })} className="pointer-events-auto"><Lines size={20} /></Round></header>
      <div ref={head} className="vu nuit halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 66px)' }}><Say key={full ? 'f' : p.filled} tag="p" className="dire" text={full ? t.ciel.full : t.ciel.n(p.filled, p.size)} /><Sous delay={0.35} className="mt-1.5 text-[1rem] opacity-85">{st.puffs > 0 ? t.ciel.star(st.puffs) : <span aria-hidden>{t.ciel.hint}</span>}</Sous><p className="sr-only">{t.ciel.vo}</p></div>
      {open.map((f, i) => <button key={f.id} type="button" onClick={tap(() => nav.open({ k: 'cloud', id: f.id }), 'light')} aria-label={`${f.text}. ${t.fear.open(date(f.due))}`} className="vu flotte pointer-events-auto absolute" style={{ left: POS[i][0], top: POS[i][1], width: POS[i][2], animationDelay: `${-i * 1.7}s` }}><Art k="cloud" className="w-full drop-shadow-[0_10px_14px_rgba(30,30,90,.28)]" /><span className="absolute inset-x-0 top-[47%] text-center text-[.78125rem] font-extrabold text-[#4a3d7d]">{f.due <= today() ? '?' : date(f.due, { day: 'numeric', month: 'short' }).replace(/^(le|on) /, '')}</span></button>)}
      <div ref={low} className={`${part === 'night' || part === 'evening' ? 'nuit' : 'jour'} absolute inset-x-0 bottom-0 px-5`} style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 72px)' }}>
        {full ? <Btn className="pointer-events-auto" disabled={go} onClick={blow}><Wind size={21} />{t.ciel.blow}</Btn> : <Btn kind="glass" className="pointer-events-auto" onClick={() => nav.open({ k: 'proof' })}><Plus size={19} />{t.ciel.add}</Btn>}
      </div>
    </div>
  )
}
