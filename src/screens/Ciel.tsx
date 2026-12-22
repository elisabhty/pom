// Tes preuves : une aigrette dans le ciel, une graine par chose vraie. Les peurs passent en nuage.
import { useState } from 'react'
import { blowPuff, today, useStore } from '../lib/store'
import { puff } from '../brain/brain'
import { buzz } from '../lib/native'
import { chime, windSet, windStart, windStop } from '../lib/sfx'
import { stage } from '../ui/stage'
import { Art, Btn, Round, tap, useDate, useNav, useT } from '../ui/kit'
import { Cloud, Lines, Plus, Wind } from '../ui/Icons'
export function Ciel() {
  const t = useT(), nav = useNav(), date = useDate(); const st = useStore((s) => s); const p = puff(st); const full = p.filled >= p.size; const [go, setGo] = useState(false); const open = st.fears.filter((f) => !f.result).sort((a, b) => (a.due < b.due ? -1 : 1)).slice(0, 3)
  const blow = () => { setGo(true); stage({ burst: Date.now() }); windStart(); windSet(0.8); buzz('success'); setTimeout(() => windSet(0), 1500); setTimeout(() => { windStop(); chime(); blowPuff(); setGo(false) }, 3300) }
  const POS = [['4%', '15.5%', 92], ['70%', '12%', 104], ['62%', '55%', 84]] as const
  return (
    <div className="pointer-events-none absolute inset-0 text-white">
      <header className="absolute inset-x-0 top-0 flex items-start justify-between px-5" style={{ paddingTop: 'calc(var(--st) + 10px)', textShadow: '0 1px 14px rgba(24,24,80,.45)' }}><div><h1 className="text-[1.625rem] leading-tight font-extrabold tracking-tight">{t.ciel.t}</h1><p className="text-[1.0625rem] font-bold">{full ? t.ciel.full : t.ciel.n(p.filled, p.size)}</p></div><Round glass label={t.ciel.list} onClick={() => nav.open({ k: 'book' })} className="pointer-events-auto text-ink"><Lines size={21} /></Round></header>
      {open.map((f, i) => <button key={f.id} type="button" onClick={tap(() => nav.open({ k: 'cloud', id: f.id }), 'light')} aria-label={`${f.text}. ${t.fear.open(date(f.due))}`} className="float pointer-events-auto absolute" style={{ left: POS[i][0], top: POS[i][1], width: POS[i][2], animationDelay: `${-i * 1.7}s` }}><Art k="cloud" className="w-full drop-shadow-[0_8px_12px_rgba(30,30,90,.25)]" /><span className="absolute inset-x-0 top-[47%] text-center text-[.75rem] font-extrabold text-[#4a3d7d]">{f.due <= today() ? '?' : date(f.due, { day: 'numeric', month: 'short' }).replace(/^(le|on) /, '')}</span></button>)}
      <div className="absolute inset-x-0 bottom-0 px-4" style={{ paddingBottom: 'calc(max(var(--sb), 12px) + 74px)' }}>
        <p className="mb-3 text-center text-[.9375rem] font-bold opacity-90" style={{ textShadow: '0 1px 10px rgba(24,24,80,.5)' }}>{st.puffs > 0 ? t.ciel.star(st.puffs) : t.ciel.hint}</p>
        {full ? <Btn className="pointer-events-auto" disabled={go} onClick={blow}><Wind size={22} />{t.ciel.blow}</Btn> : <div className="pointer-events-auto flex gap-2.5"><Btn onClick={() => nav.open({ k: 'proof' })}><Plus size={20} />{t.ciel.add}</Btn><button type="button" aria-label={t.ciel.fear} onClick={tap(() => nav.open({ k: 'fear' }), 'light')} className="press glass grid h-[54px] w-[62px] shrink-0 place-items-center rounded-full text-ink"><Cloud size={26} on /></button></div>}
      </div>
    </div>
  )
}
