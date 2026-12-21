import { useEffect, useRef, useState } from 'react'
import { addEntry, complete, doneOn, lastDays, mainWish, set, streak, useStore, type StepId } from '../lib/store'
import { dayKey, nextStage, pick, stageOf } from '../lib/growth.js'
import { buzz, phraseOf, stepOf } from '../lib/native'
import { chime, pop } from '../lib/sfx'
import { momentDur } from '../lib/player'
import { Pom, type PomHandle } from '../ui/Pom'
import { Seeds, type SeedsHandle } from '../ui/Seeds'
import { Scene, type Part } from '../ui/Scene'
import { Btn, Plant, Round, tap, TINT, useLocale, useNav, useT } from '../ui/kit'
import { Again, Check, Chev, Ear, Person, Puff, Share, Step, Wind } from '../ui/Icons'

export function Today({ part, active }: { part: Part; active: boolean }) {
  const t = useT(), nav = useNav(), loc = useLocale(); const st = useStore((s) => s); const day = dayKey(); const done = doneOn(st, day); const w = mainWish(st); const th = w?.theme ?? st.themes[0] ?? 'self'; const n = streak(st)
  const pom = useRef<PomHandle>(null), seeds = useRef<SeedsHandle>(null); const [say, setSay] = useState<string | null>(null); const [glad, setGlad] = useState(false); const prev = useRef(done.length)
  const pool = part === 'night' && done.length === 3 ? t.today.sayNight : [t.today.say0, t.today.say1, t.today.say2, t.today.say3][done.length]; const bubble = say ?? pool[pick(day + done.length, pool.length)]
  // un geste vient d'être fait : Pom se remplume, puis fête la journée complète
  useEffect(() => { if (!active || done.length === prev.current) return; prev.current = done.length; setGlad(true); pom.current?.poke(); const a = setTimeout(() => setGlad(false), 1800); const b = done.length === 3 ? setTimeout(() => nav.open({ k: 'done' }), 1100) : 0; return () => { clearTimeout(a); clearTimeout(b as number) } }, [active, done.length, nav])
  const poke = () => { buzz('light'); pop(460 + Math.random() * 120); pom.current?.poke(); const b = pom.current?.box(); if (b) seeds.current?.burst(b, 4, 0.5); setSay(t.today.tap[Math.floor(Math.random() * t.today.tap.length)]); setTimeout(() => setSay(null), 2000) }
  const light = part === 'night' || part === 'evening'; const hello = t.today[part]; const phrase = phraseOf(st), small = stepOf(st)
  const doStep = () => { if (done.includes('step')) return; complete('step'); addEntry({ kind: 'step', text: small }); buzz('success'); chime([739.99, 880, 1174.66]) }
  const mood = glad ? 'joy' : part === 'night' && done.length === 3 ? 'sleep' : done.length === 3 ? 'happy' : 'calm'
  const wk = lastDays(7); const nx = w ? nextStage(w.days) : null
  return (
    <div className="absolute inset-0">
      <div className="scroll absolute inset-0" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 96px)' }}>
        <div className="relative" style={{ height: 'min(62vh, 520px)', minHeight: '400px' }}>
          <Scene part={part} className="absolute inset-x-0 -top-44 -bottom-3" y={96} />
          <header className={`relative z-10 flex items-center gap-2 px-5 ${light ? 'text-white' : 'text-[#2b1d3f]'}`} style={{ paddingTop: 'calc(var(--st) + 12px)' }}>
            <h1 className="h2 min-w-0 flex-1 truncate" style={{ textWrap: 'nowrap' }}>{hello}{st.name && <>, {st.name}</>}</h1>
            <div className="glass flex h-11 items-center gap-1.5 rounded-full px-3.5 text-[1rem] font-extrabold text-ink" role="img" aria-label={t.today.streakA(n)}><Puff size={20} on={done.length > 0} />{n}</div>
            <Round glass label={t.set.title} onClick={() => nav.open({ k: 'settings' })} className="text-ink"><Person size={22} /></Round>
          </header>
          <div key={bubble} className="pop pointer-events-none absolute inset-x-0 z-10 flex justify-center px-8" style={{ top: 'calc(var(--st) + 72px)', transformOrigin: '50% 130%' }}><p aria-live="polite" className="glass relative max-w-[15.5rem] rounded-[22px] px-4 py-2.5 text-center text-[1.0625rem] leading-snug font-bold text-balance text-ink">{bubble}</p></div>
          <button type="button" aria-label="Pom" onClick={poke} className="absolute bottom-[26px] left-1/2 w-[min(88%,365px,46vh)] -translate-x-1/2"><Pom ref={pom} mood={mood} puff={done.length / 3} follow shadow night={part === 'night'} className="w-full" /></button>
          <div className="pointer-events-none absolute inset-0"><Seeds ref={seeds} ambient={part === 'night' ? 0.12 : 0.3} /></div>
        </div>
        <div className="relative -mt-6 rounded-t-[34px] bg-ground px-4 pt-6 pb-2">
          <div className="flex items-baseline justify-between gap-3 px-1.5"><h2 className="h3">{t.today.ritual}</h2><p className="text-[.9375rem] font-bold text-ink2">{t.today.left(3 - done.length)}</p></div>
          <div className="mt-3.5 flex flex-col gap-2.5">
            <Row ok={t.today.doneAt} id="listen" done={done} icon={<Ear size={25} />} bg="#dbe8ff" fg="#2f4f9a" title={t.today.listen} sub={t.today.listenSub(t.moments.dur(momentDur(st.lang, th)))} onClick={() => nav.open({ k: 'player' })} />
            <Row ok={t.today.doneAt} id="breathe" done={done} icon={<Wind size={25} />} bg="#ffe7a8" fg="#7a4d00" title={t.today.breathe} sub={phrase} onClick={() => nav.open({ k: 'blow' })} />
            <div className="card flex items-center gap-3.5 p-3 pr-3.5"><Disc bg="#dff0dc" fg="#2f6a37"><Step size={25} /></Disc><div className="min-w-0 flex-1"><p className="text-[.875rem] font-bold text-ink2">{t.today.step}</p><p className={`text-[1.0625rem] leading-snug font-extrabold ${done.includes('step') ? 'text-ink2' : ''}`}>{small}</p>{!done.includes('step') && <button type="button" onClick={tap(() => set({ extra: { ...st.extra, [day]: (st.extra[day] ?? 0) + 1 } }))} className="press -ml-1 flex min-h-8 items-center gap-1.5 px-1 text-[.875rem] font-bold text-ink2"><Again size={15} />{t.today.other}</button>}</div><button type="button" aria-pressed={done.includes('step')} aria-label={`${t.done} : ${small}`} onClick={doStep} className="press -m-1 grid h-13 w-13 shrink-0 place-items-center"><Tick on={done.includes('step')} /></button></div>
          </div>

          {w ? <button type="button" onClick={tap(() => nav.open({ k: 'wish', id: w.id }))} className="press relative mt-6 block w-full overflow-hidden rounded-[30px] text-left text-[#2b1d3f]" style={{ background: `linear-gradient(150deg,${TINT[w.theme][0]},${TINT[w.theme][1]})` }}>
            <Plant stage={stageOf(w.days)} className="sway absolute right-3 bottom-2 h-[88%]" />
            <div className="min-h-44 w-[66%] p-5"><p className="flex items-center gap-1.5 text-[.9375rem] font-extrabold opacity-75">{t.today.wish}</p><p className="story mt-1.5 text-[1.4375rem] leading-[1.18]">{w.text}</p><p className="mt-3 text-[.9375rem] font-extrabold">{t.stage[stageOf(w.days)]}<span className="block font-bold opacity-75">{nx ? t.meadow.next(nx.left, t.stage[nx.stage]) : t.meadow.ripe}</span></p></div></button>
            : <div className="card mt-6 flex items-center gap-4 p-5"><Plant stage={0} className="h-20" /><div className="flex-1"><p className="text-[1.0625rem] font-extrabold">{t.today.noWish}</p><Btn className="mt-3 !min-h-11" onClick={() => nav.open({ k: 'newWish' })}>{t.today.noWishBtn}</Btn></div></div>}

          <div className="card mt-3 p-5"><div className="flex items-start gap-3"><div className="flex-1"><p className="text-[.9375rem] font-extrabold text-ink2">{t.today.phrase}</p><p className="story mt-1.5 text-[1.4375rem] leading-[1.2]">{phrase}</p></div><Round label={`${t.share} : ${phrase}`} onClick={() => nav.open({ k: 'share', what: 'phrase' })}><Share size={20} /></Round></div></div>

          <div className="card mt-3 p-5"><p className="text-[.9375rem] font-extrabold text-ink2">{t.today.week}</p>
            <ul className="mt-3 flex justify-between">{wk.map((d) => { const k = st.done[d]?.length ?? 0; const [y, m, dd] = d.split('-').map(Number); const dt = new Date(y, m - 1, dd); return <li key={d} className="flex flex-col items-center gap-1.5" aria-label={`${dt.toLocaleDateString(loc, { weekday: 'long' })} : ${k}/3`}><span aria-hidden className="grid h-9 w-9 place-items-center rounded-full" style={{ background: k ? '#ffc531' : 'var(--fill)', color: '#3a2300', opacity: k ? 0.45 + k * 0.183 : 1, boxShadow: d === day ? '0 0 0 2px var(--card), 0 0 0 4px var(--ink3)' : undefined }}>{k === 3 ? <Check size={18} /> : k ? <span className="text-[.8125rem] font-extrabold">{k}</span> : null}</span><span aria-hidden className="text-[.8125rem] font-bold text-ink2">{dt.toLocaleDateString(loc, { weekday: 'narrow' })}</span></li> })}</ul>
            <p className="mt-3 text-[.9375rem] text-ink2">{t.today.forgive}</p></div>
        </div>
      </div>
    </div>
  )
}
function Row({ id, done, icon, bg, fg, title, sub, ok, onClick }: { id: StepId; done: StepId[]; icon: React.ReactNode; bg: string; fg: string; title: string; sub: string; ok: string; onClick: () => void }) {
  const on = done.includes(id)
  return <button type="button" onClick={tap(onClick, 'light')} className="press card flex w-full items-center gap-3.5 p-3 pr-3.5 text-left"><Disc bg={bg} fg={fg}>{icon}</Disc><span className="min-w-0 flex-1"><span className={`block text-[1.0625rem] leading-snug font-extrabold ${on ? 'text-ink2' : ''}`}>{title}</span><span className="mt-0.5 line-clamp-2 block text-[.9375rem] leading-snug text-ink2">{on ? ok : sub}</span></span>{on ? <Tick on /> : <span className="text-ink3"><Chev size={22} /></span>}</button>
}
const Disc = ({ bg, fg, children }: { bg: string; fg: string; children: React.ReactNode }) => <span aria-hidden className="grid h-13 w-13 shrink-0 place-items-center rounded-full" style={{ background: bg, color: fg }}>{children}</span>
export const Tick = ({ on }: { on: boolean }) => <span aria-hidden className={`grid h-8 w-8 place-items-center rounded-full ${on ? 'pop' : ''}`} style={{ background: on ? '#4f9e57' : 'transparent', boxShadow: on ? 'none' : 'inset 0 0 0 2.5px color-mix(in srgb, var(--ink) 26%, transparent)', color: '#fff' }}>{on && <Check size={19} />}</span>
