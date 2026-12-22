// L'accueil : trois réponses, et tout de suite une écoute à soi. Le reste s'apprend jour après jour.
import { useEffect, useMemo, useRef, useState } from 'react'
import { get, plant, prove, set, today, useStore } from '../lib/store'
import { hash } from '../brain/brain'
import { BANK, first } from '../story/compose'
import { clean, distress, obstOf, present, sentence, themeOf } from '../story/words'
import { OBSTS, THEMES, type Obst, type Theme } from '../story/types'
import { context, firstPlan } from '../lib/story'
import { openLegal } from '../lib/native'
import { Show, unlock } from '../voice/show'
import { stage, useFit } from '../ui/stage'
import { Btn, Chip, nb, Round, tap, ThemeIcon, TINT, useFocusTitle, useT } from '../ui/kit'
import { Back } from '../ui/Icons'
import { Blow } from './Blow'
import { Listen } from './Listen'
import { Sos } from './Doubt'
import { VoicePanel } from '../sheets/Voice'
type S = 'hi' | 'name' | 'wish' | 'obst' | 'listen' | 'blow' | 'two' | 'voice'
export function Welcome({ light, onDone }: { light: boolean; onDone: () => void }) {
  const t = useT(); const lang = useStore((s) => s.lang); const st0 = useRef(get()).current; const [s, setS] = useState<S>('hi'); const [name, setName] = useState(st0.name); const [wish, setWish] = useState(''); const [th, setTh] = useState<Theme | null>(null); const [obst, setObst] = useState<Obst | null>(st0.obst); const [txt, setTxt] = useState(st0.obstText ?? ''); const show = useRef<Show | null>(null); const [sos, setSos] = useState(false); const h = useFocusTitle<HTMLHeadingElement>(s); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head, s)
  const auto = useMemo(() => themeOf(wish, lang), [wish, lang]); const theme: Theme = th ?? auto ?? 'self'; const better = present(wish, lang); const ideas = useMemo(() => THEMES.map((x) => BANK[lang].wishes[x][hash(x + today()) % 3]), [lang])
  useEffect(() => { stage(s === 'hi' ? { view: 'bet', mood: 'happy', puff: 1, gone: 0, dim: 0, follow: true, night: false } : s === 'listen' ? { view: 'listen', dim: 0.46, follow: false } : s === 'two' || s === 'voice' ? { view: 'ciel', dim: 0, breath: null, gone: 0, puff: 0.7 } : s === 'blow' ? { dim: 0, breath: null } : { view: 'bet', mood: 'calm', dim: 0, follow: true }) }, [s])
  useEffect(() => () => { show.current?.stop(); stage({ breath: null, dim: 0 }) }, [])
  const listen = () => {
    if (distress(wish) || distress(txt)) { setSos(true); return } unlock(); const o = obst ?? (txt ? obstOf(txt, lang) : null); set({ name: clean(name).slice(0, 24), obst: o, obstText: txt && !obst ? clean(txt) : undefined }); const st = get()
    const c = context(st, { wish, theme, name: clean(name), obst: o, obstText: txt && !obst ? clean(txt) : undefined, seed: hash(name + wish + today()), voice: false, own: false }); const p = first(c); const x = new Show(p.lines, { lang, music: true, amb: null }); x.prepare(); show.current = x; setS('listen')
  }
  const gone = () => { const w = plant(sentence(wish), theme); set((x) => ({ main: w.id })); prove(t.hello.p1, 'start'); prove(t.hello.p2, 'start'); firstPlan() }
  const step = (['name', 'wish', 'obst'] as S[]).indexOf(s)
  if (sos) return <Sos onBack={() => setSos(false)} />
  if (s === 'listen') return <Listen show={show.current!} label={t.home.minute} why={t.listen.plain} grow={[0.5, 1]} onExit={() => { show.current?.stop(false); setS('blow') }} onSkip={() => { show.current?.stop(false); setS('blow') }} onEnd={() => setS('blow')} />
  if (s === 'blow') return <Blow wish text={sentence(wish)} light={light} onGone={gone} onDone={() => { show.current?.stop(); setS('two') }} />
  if (s === 'two') return <div className="absolute inset-0 text-white" role="dialog" aria-modal="true" aria-label={t.hello.two}><div className="absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 22px)', textShadow: '0 1px 16px rgba(30,30,90,.5)' }}><h1 ref={h} tabIndex={-1} className="h1 rise">{t.hello.two}</h1><p className="rise mx-auto mt-2 max-w-[20rem] text-[1.0625rem] leading-snug font-bold text-balance" style={{ animationDelay: '.3s' }}>{t.hello.twoP}</p></div><div className="rise absolute inset-x-0 bottom-0 px-4" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 8px)', animationDelay: '.9s' }}><Btn onClick={() => setS('voice')}>{t.cont}</Btn></div></div>
  if (s === 'voice') return <div className="absolute inset-0" role="dialog" aria-modal="true" aria-label={t.pom.firstT}><div className="rise absolute inset-x-0 bottom-0 rounded-t-[34px] bg-ground px-5 pt-6" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 6px)' }}><h1 ref={h} tabIndex={-1} className="h2 mb-3 text-center">{t.pom.firstT}</h1><VoicePanel onLater={onDone} onReady={onDone} laterLabel={t.pom.later} /></div></div>
  if (s === 'hi') return (
    <div className="absolute inset-0"><div ref={head} className="absolute inset-x-0 flex justify-center" style={{ top: 'calc(var(--st) + 14px)' }}><div className="glass flex rounded-full p-1">{(['fr', 'en'] as const).map((l) => <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={tap(() => set({ lang: l }))} className="min-h-10 rounded-full px-4 text-[.9375rem] font-extrabold" style={{ background: lang === l ? 'var(--card)' : 'transparent', color: 'var(--ink)', boxShadow: lang === l ? '0 1px 5px rgba(30,20,60,.18)' : 'none' }}>{l === 'fr' ? 'Français' : 'English'}</button>)}</div></div>
      <div ref={low} className="rise absolute inset-x-0 bottom-0 rounded-t-[36px] bg-ground px-6 pt-6 text-center" style={{ paddingBottom: 'calc(max(var(--sb), 12px) + 6px)' }}><h1 ref={h} tabIndex={-1} className="h1">{t.hello.t}</h1><p className="mx-auto mt-2 mb-5 max-w-[20rem] text-[1.125rem] leading-snug text-ink2 text-balance">{t.hello.p}</p><Btn onClick={() => setS('name')}>{t.hello.go}</Btn><button type="button" onClick={() => openLegal(lang === 'fr', 'terms')} className="mt-2 min-h-9 text-[.8125rem] font-semibold text-ink2 underline underline-offset-2">{t.hello.legal}</button></div></div>)
  return (
    <div className="absolute inset-0 flex flex-col justify-end">
      <div ref={head} className="absolute inset-x-0 top-0" style={{ height: 'calc(var(--st) + 8px)' }} />
      <div ref={low} className="rise flex max-h-[calc(100%-var(--st)-64px)] flex-col rounded-t-[36px] bg-ground" key={s} style={{ marginBottom: 'var(--kb)' }}>
        <div className="flex shrink-0 items-center gap-3 px-4 pt-4"><Round label={t.back} onClick={() => setS(s === 'name' ? 'hi' : s === 'wish' ? 'name' : 'wish')}><Back /></Round><div aria-hidden className="flex flex-1 gap-1.5 pr-11">{[0, 1, 2].map((i) => <span key={i} className="h-1.5 flex-1 rounded-full transition-colors duration-500" style={{ background: i <= step ? '#ffc531' : 'var(--fill)' }} />)}</div></div>
        <div className="scroll min-h-0 flex-1 px-5 pt-4">
          {s === 'name' && <><h1 ref={h} tabIndex={-1} className="h1">{t.hello.name}</h1><input value={name} onChange={(e) => setName(e.target.value.slice(0, 24))} placeholder={t.hello.namePh} aria-label={t.hello.name} autoComplete="given-name" enterKeyHint="next" onKeyDown={(e) => { if (e.key === 'Enter') setS('wish') }} className="mt-5 mb-3 min-h-16 w-full rounded-[24px] bg-card px-5 text-[1.5rem] font-extrabold shadow-(--shadow) placeholder:text-ink3" /></>}
          {s === 'wish' && <><h1 ref={h} tabIndex={-1} className="h1">{t.hello.wish(clean(name))}</h1><p className="mt-1.5 text-[1.0625rem] leading-snug text-ink2">{t.hello.wishSub}</p><textarea rows={2} value={wish} onChange={(e) => { setWish(e.target.value.replace(/\n/g, ' ').slice(0, 120)); setTh(null) }} placeholder={t.wish.ph} aria-label={t.wish.t} enterKeyHint="done" className="story mt-4 w-full rounded-[26px] bg-card px-5 py-4 text-[1.5rem] leading-[1.22] shadow-(--shadow) placeholder:text-ink3" />
            {better && <button type="button" onClick={tap(() => setWish(better), 'light')} className="rise press mt-2.5 w-full rounded-[22px] bg-[#ffe7a8] px-5 py-3 text-left text-[#3a2300]"><span className="block text-[.875rem] font-bold opacity-80">{t.wish.try}</span><span className="story mt-0.5 block text-[1.25rem] leading-snug">{better}</span></button>}
            {clean(wish).length > 3 && !auto ? <><p className="mt-4 mb-2 text-[.9375rem] font-extrabold text-ink2">{t.wish.theme}</p><div role="radiogroup" aria-label={t.wish.theme} className="grid grid-cols-3 gap-2 pb-2">{THEMES.map((x) => <button key={x} type="button" role="radio" aria-checked={th === x} onClick={tap(() => setTh(x), 'light')} className="press flex flex-col items-center rounded-[20px] pt-2 pb-1.5 text-[.875rem] font-extrabold text-[#2b1d3f]" style={{ background: `linear-gradient(160deg,${TINT[x][0]},${TINT[x][1]})`, boxShadow: th === x ? '0 0 0 3px var(--ground), 0 0 0 5.5px #ffc531' : 'none' }}><ThemeIcon th={x} size={42} />{t.theme[x]}</button>)}</div></>
              : <div className="mt-4 flex flex-col gap-2 pb-2">{!wish && ideas.map((x, i) => <button key={x} type="button" onClick={tap(() => { setWish(x); setTh(THEMES[i]) }, 'light')} className="press flex min-h-[52px] items-center gap-3 rounded-[20px] bg-card px-3.5 py-1.5 text-left text-[1rem] leading-snug font-bold shadow-(--shadow)"><ThemeIcon th={THEMES[i]} size={34} />{nb(x)}</button>)}</div>}</>}
          {s === 'obst' && <><h1 ref={h} tabIndex={-1} className="h1">{nb(t.hello.obst)}</h1><p className="mt-1.5 text-[1.0625rem] leading-snug text-ink2">{t.hello.obstSub}</p><div className="mt-4 flex flex-wrap gap-2">{OBSTS.map((x) => <Chip key={x} on={obst === x} onClick={() => { setObst(obst === x ? null : x); setTxt('') }}>{t.obst[x]}</Chip>)}</div><input value={txt} onChange={(e) => { setTxt(e.target.value.slice(0, 80)); setObst(null) }} placeholder={t.hello.obstPh} aria-label={t.hello.obst} enterKeyHint="done" className="mt-3 mb-2 min-h-14 w-full rounded-[22px] bg-card px-5 text-[1.0625rem] font-bold shadow-(--shadow) placeholder:text-ink3" /></>}
        </div>
        <div className="shrink-0 px-5 pt-3" style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 4px)' }}><Btn disabled={s === 'wish' ? clean(wish).length < 4 || (!auto && !th) : s === 'obst' ? !obst && clean(txt).length < 3 : false} onClick={() => (s === 'name' ? (set({ name: clean(name) }), setS('wish')) : s === 'wish' ? setS('obst') : listen())}>{s === 'obst' ? t.hello.listen : t.cont}</Btn></div>
      </div>
    </div>
  )
}
