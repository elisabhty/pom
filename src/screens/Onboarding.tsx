import { useEffect, useRef, useState } from 'react'
import { CONTENT, FEELS, THEMES, type Feel, type Theme } from '../data/content'
import { complete, get, plant, set, useStore } from '../lib/store'
import { sayWant } from '../lib/growth.js'
import { planReminders } from '../lib/native'
import { Pom, type Mood, type PomHandle } from '../ui/Pom'
import { Seeds } from '../ui/Seeds'
import { Scene, type Part } from '../ui/Scene'
import { base, Btn, Plant, Round, Switch, tap, ThemeIcon, TINT, useT } from '../ui/kit'
import { Back, Check } from '../ui/Icons'
import { Blow } from './Blow'

type S = 'hi' | 'name' | 'themes' | 'feel' | 'wish' | 'blow' | 'when' | 'plan'
const ORDER: S[] = ['hi', 'name', 'themes', 'feel', 'wish', 'blow', 'when', 'plan']
export function Onboarding({ part, onDone }: { part: Part; onDone: () => void }) {
  const t = useT(); const st = useStore((s) => s); const [i, setI] = useState(0); const s = ORDER[i]; const [name, setName] = useState(st.name); const [th, setTh] = useState<Theme[]>(st.themes); const [fe, setFe] = useState<Feel[]>(st.feel); const [wish, setWish] = useState(''); const [wt, setWt] = useState<Theme | null>(null); const [slot, setSlot] = useState<'morning' | 'noon' | 'evening'>('morning'); const [rem, setRem] = useState(true)
  const h = useRef<HTMLHeadingElement>(null); const pom = useRef<PomHandle>(null); const planted = useRef(false)
  useEffect(() => { if (i > 0) h.current?.focus({ preventScroll: true }) }, [i])
  const next = () => setI((x) => x + 1), prev = () => setI((x) => Math.max(0, x - 1)); const theme = wt ?? th[0] ?? 'self'; const ideas = (th.length ? th : (['self'] as Theme[])).flatMap((x) => CONTENT[st.lang][x].wish.map((w) => [w, x] as const)).filter((_, k, a) => (a.length <= 5 ? true : k % 3 < 2)).slice(0, 6)
  if (s === 'blow') return <Blow part={part} text={wish} onClose={prev} back onGone={() => { if (planted.current) return; planted.current = true; plant(wish, theme); complete('breathe') }} onDone={next} />
  const mood: Mood = s === 'hi' ? 'happy' : s === 'plan' ? 'joy' : s === 'when' ? 'calm' : 'calm'
  const light = part === 'night' || part === 'evening'
  if (s === 'hi') return (
    <div className="absolute inset-0"><Scene part={part} className="absolute inset-0" y={70} /><Seeds ambient={0.35} />
      <div className="absolute inset-x-0 flex justify-center" style={{ top: 'calc(var(--st) + 12px)' }}><div className="glass flex rounded-full p-1 text-[.875rem] font-extrabold">{(['fr', 'en'] as const).map((l) => <button key={l} type="button" lang={l} aria-pressed={st.lang === l} onClick={tap(() => set({ lang: l }))} className="min-h-9 rounded-full px-4" style={{ background: st.lang === l ? 'var(--card)' : 'transparent' }}>{l === 'fr' ? 'Français' : 'English'}</button>)}</div></div>
      <button type="button" aria-label="Pom" onClick={() => pom.current?.poke()} className="absolute left-1/2 w-[min(100%,430px)] -translate-x-1/2" style={{ bottom: '30%' }}><Pom ref={pom} mood={mood} follow shadow night={part === 'night'} className="w-full" /></button>
      <div className="absolute inset-x-0 bottom-0 rounded-t-[34px] bg-ground px-6 pt-7 text-center" style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 8px)' }}><h1 className="h1">{t.onb.hi}</h1><p className="mx-auto mt-2 max-w-[21rem] text-[1.0625rem] leading-snug text-ink2 text-balance">{t.onb.hiSub}</p><Btn className="mt-5" onClick={next}>{t.onb.start}</Btn><p className="mt-3 text-[.75rem] leading-snug text-ink3"><a className="underline underline-offset-2" href={`${base}legal/${st.lang === 'fr' ? 'conditions' : 'terms'}.html`} target="_blank" rel="noreferrer">{t.onb.legal}</a></p></div>
    </div>)
  const can = s === 'name' ? true : s === 'themes' ? th.length > 0 : s === 'feel' ? fe.length > 0 : s === 'wish' ? wish.trim().length > 3 : true
  const go = () => {
    if (s === 'name') set({ name: name.trim() }); if (s === 'themes') set({ themes: th }); if (s === 'feel') set({ feel: fe }); if (s === 'wish') setWish(wish.trim())
    if (s === 'when') { const r = { on: rem, h: slot === 'morning' ? 8 : slot === 'noon' ? 12 : 21, m: slot === 'noon' ? 30 : 0 }; set({ remind: r }); if (rem) void planReminders({ ...get(), remind: r }).then((x) => { if (x === 'denied') set({ remind: { ...r, on: false } }) }) }
    if (s === 'plan') onDone(); else next()
  }
  const step = i > 5 ? i - 1 : i
  return (
    <div className="absolute inset-0 flex flex-col bg-ground" style={{ paddingTop: 'calc(var(--st) + 8px)', paddingBottom: 'var(--kb)' }}>
      <div className="flex h-12 shrink-0 items-center gap-3 px-4">{s !== 'when' ? <Round label={t.back} onClick={prev} size={40}><Back size={22} /></Round> : <span className="w-10" />}<div className="h-1.5 flex-1 overflow-hidden rounded-full bg-fill" role="progressbar" aria-valuemin={0} aria-valuemax={6} aria-valuenow={step}><div className="h-full rounded-full bg-sun transition-[width] duration-500" style={{ width: `${(step / 6) * 100}%` }} /></div><span className="w-10" /></div>
      <div key={s} className="scroll min-h-0 flex-1 px-5 pt-3 pb-4">
        <div className="rise">
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1 pb-2"><h1 ref={h} tabIndex={-1} className="h1">{s === 'name' ? t.onb.name : s === 'themes' ? t.onb.themes(name.trim()) : s === 'feel' ? t.onb.feel : s === 'wish' ? t.onb.wish : s === 'when' ? t.onb.when : t.onb.planT(name.trim())}</h1>
              {s !== 'name' && s !== 'plan' && <p className="mt-2 text-[1.0625rem] leading-snug text-ink2">{s === 'themes' ? t.onb.themesSub : s === 'feel' ? t.onb.feelSub : s === 'wish' ? t.onb.wishSub : t.onb.whenSub}</p>}</div>
            {s !== 'name' && s !== 'plan' && <Pom mood={mood} follow gone={i > 5 ? 1 : 0} className="-mr-3 -mb-2 w-28 shrink-0" />}
          </div>
          {s === 'name' && <><Pom mood={name.trim() ? 'happy' : 'calm'} follow className="mx-auto mt-2 w-64" /><input autoFocus value={name} onChange={(e) => setName(e.target.value.slice(0, 24))} onKeyDown={(e) => e.key === 'Enter' && go()} placeholder={t.onb.namePh} aria-label={t.onb.namePh} autoComplete="given-name" autoCapitalize="words" enterKeyHint="next" className="mt-1 h-16 w-full rounded-[22px] bg-card px-5 text-center text-[1.5rem] font-extrabold shadow-(--shadow) placeholder:text-ink3 placeholder:font-bold" /></>}
          {s === 'themes' && <div className="mt-4 grid grid-cols-2 gap-3">{THEMES.map((x) => { const on = th.includes(x); return <button key={x} type="button" aria-pressed={on} onClick={tap(() => setTh((a) => (on ? a.filter((y) => y !== x) : [...a, x])), 'light', true)} className="press relative flex flex-col items-center rounded-[26px] pt-4 pb-3 text-[#2b1d3f]" style={{ background: `linear-gradient(160deg,${TINT[x][0]},${TINT[x][1]})`, boxShadow: on ? '0 0 0 3px var(--ground), 0 0 0 6px #ffc531' : 'none' }}><ThemeIcon th={x} size={84} /><span className="mt-1.5 text-[1.0625rem] font-extrabold">{t.theme[x]}</span>{on && <span className="pop absolute top-2.5 right-2.5 grid h-7 w-7 place-items-center rounded-full bg-sun text-sunink"><Check size={17} /></span>}</button> })}</div>}
          {s === 'feel' && <div className="mt-5 flex flex-col gap-2.5">{FEELS.map((x) => { const on = fe.includes(x); return <button key={x} type="button" aria-pressed={on} onClick={tap(() => setFe((a) => (on ? a.filter((y) => y !== x) : [...a, x].slice(-2))), 'light', true)} className="press card flex min-h-[3.75rem] items-center justify-between px-5 text-left text-[1.125rem] font-extrabold" style={{ boxShadow: on ? 'inset 0 0 0 3px #ffc531, var(--shadow)' : undefined }}>{t.feel[x]}<span className="grid h-7 w-7 place-items-center rounded-full" style={{ background: on ? '#ffc531' : 'var(--fill)', color: '#3a2300' }}>{on && <Check size={17} />}</span></button> })}</div>}
          {s === 'wish' && <><textarea autoFocus rows={3} value={wish} onChange={(e) => { setWish(e.target.value.replace(/\n/g, ' ').slice(0, 120)); setWt(null) }} placeholder={t.onb.wishPh} aria-label={t.onb.wish} aria-describedby="hint" enterKeyHint="done" className="story mt-4 w-full rounded-[26px] bg-card px-5 py-4 text-[1.5rem] leading-[1.25] shadow-(--shadow) placeholder:text-ink3" />{sayWant(wish) && <p id="hint" className="rise mt-2 px-1 text-[.9375rem] leading-snug font-bold text-blush">{t.onb.tense}</p>}<p className="mt-5 mb-2 px-1 text-[.9375rem] font-extrabold text-ink2">{t.onb.ideas}</p><div className="flex flex-col gap-2">{ideas.map(([w, x]) => <button key={w} type="button" onClick={tap(() => { setWish(w); setWt(x) }, 'light')} className="press flex min-h-14 items-center gap-3 rounded-[20px] bg-card py-2 pr-4 pl-2.5 text-left text-[1rem] leading-snug font-bold shadow-(--shadow)"><ThemeIcon th={x} size={38} className="shrink-0" />{w}</button>)}</div></>}
          {s === 'when' && <><div role="radiogroup" aria-label={t.onb.when} className="mt-6 grid grid-cols-3 gap-2.5">{([['morning', '8:00'], ['noon', '12:30'], ['evening', '21:00']] as const).map(([k, hh]) => { const on = slot === k; return <button key={k} type="button" role="radio" aria-checked={on} onClick={tap(() => setSlot(k), 'light')} className="press relative h-44 overflow-hidden rounded-[26px]" style={{ boxShadow: on ? '0 0 0 3px var(--ground), 0 0 0 6px #ffc531' : 'none' }}><Scene part={k === 'morning' ? 'morning' : k === 'noon' ? 'day' : 'night'} className="absolute inset-0" y={58} /><span className={`absolute inset-x-0 top-3.5 text-[1rem] font-extrabold ${k === 'evening' ? 'text-white' : 'text-[#2b1d3f]'}`}>{t.onb[k]}<span className="block text-[.875rem] font-bold opacity-80">{hh}</span></span></button> })}</div><div className="card mt-5 flex items-center gap-4 p-4 pl-5"><div className="flex-1"><p className="text-[1.0625rem] font-extrabold">{t.onb.remind}</p><p className="mt-0.5 text-[.9375rem] leading-snug text-ink2">{t.onb.remindSub}</p></div><Switch on={rem} set={setRem} label={t.onb.remind} /></div></>}
          {s === 'plan' && <><div className="relative mt-4 h-60 overflow-hidden rounded-[30px]"><Scene part={part === 'night' ? 'night' : 'morning'} className="absolute inset-0" y={76} /><Pose2 /></div><ol className="mt-5 flex flex-col">{t.onb.plan.map(([a, b], k) => <li key={a} className="rise relative flex items-center gap-4 pb-3" style={{ animationDelay: `${0.12 + k * 0.1}s` }}>{k < 3 && <span aria-hidden className="absolute top-14 bottom-0 left-[27px] w-[2px] bg-line" />}<span className="grid h-14 w-14 shrink-0 place-items-end justify-center rounded-full pb-1" style={{ background: k === 0 ? '#ffe9b0' : 'var(--leafsoft)' }}><Plant stage={k} chip className="h-12 w-12" /></span><span><span className="block text-[.9375rem] font-extrabold text-ink2">{a}</span><span className="block text-[1.125rem] leading-snug font-extrabold">{b}</span></span></li>)}</ol></>}
        </div>
      </div>
      <div className="shrink-0 px-5 pt-2" style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 8px)', color: light ? undefined : undefined }}>
        <Btn disabled={!can} onClick={go}>{s === 'plan' ? t.onb.planCta : s === 'wish' ? t.blow.title : t.cont}</Btn>
      </div>
    </div>
  )
}
const Pose2 = () => <><img src={`${base}pom/joy.webp`} alt="" className="absolute bottom-[-6%] left-1/2 h-[104%] -translate-x-1/2" /></>
