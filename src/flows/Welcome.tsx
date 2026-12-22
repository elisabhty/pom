// L'accueil : trois réponses, et tout de suite une écoute à soi. Aucun panneau : tout se passe dans le décor.
import { useEffect, useRef, useState } from 'react'
import { get, plant, prove, set, today, useStore } from '../lib/store'
import { hash } from '../brain/brain'
import { first, near } from '../story/compose'
import { now } from '../lib/clock'
import { clean, distress, heavy, obstOf, pourQui, sentence } from '../story/words'
import { softOf, topicOf } from '../story/topics'
import { OBSTS, type Obst } from '../story/types'
import { context, firstPlan } from '../lib/story'
import { Show, unlock } from '../voice/show'
import { stage, useFit } from '../ui/stage'
import { Btn, Foot, Round, Say, Sous, tap, useFocusTitle, useNav, useT } from '../ui/kit'
import { Galets } from '../ui/Galets'
import { Back, Pen } from '../ui/Icons'
import { Blow } from './Blow'
import { Listen } from './Listen'
import { Lourd, Sos } from './Filet'
import { Ecrire, Fragile, Voeu, type Dit } from './Voeu'
import { VoicePanel } from '../sheets/Voice'
type S = 'hi' | 'name' | 'wish' | 'obst' | 'listen' | 'blow' | 'two' | 'voice'
/** Trois graines qui s'allument : une par réponse. */
export const Pas = ({ n, i, lit }: { n: number; i: number; lit?: boolean[] }) => <span aria-hidden className="flex items-center gap-2.5">{Array.from({ length: n }, (_, k) => { const on = lit ? lit[k] : k <= i; return <span key={k} className="relative grid h-2.5 w-2.5 place-items-center">{on && <span className="absolute h-7 w-7 rounded-full" style={{ background: 'radial-gradient(circle,rgba(255,206,92,.75),rgba(255,206,92,0) 68%)', animation: k === i ? 'graine 2.2s ease-in-out infinite' : undefined }} />}<span className="relative rounded-full transition-all duration-500" style={on ? { width: 9, height: 9, background: '#fff6dc', boxShadow: '0 0 0 1.5px #ffc044' } : { width: 7, height: 7, background: 'currentColor', opacity: 0.28 }} /></span> })}</span>
export function Welcome({ light, onDone }: { light: boolean; onDone: () => void }) {
  const t = useT(), nav = useNav(); const lang = useStore((s) => s.lang); const st0 = useRef(get()).current; /* fermée en route : on reprend au vœu déjà écrit */ const repris = st0.draft ?? null; const [s, setS] = useState<S>(repris ? (softOf(repris.topic) ? 'wish' : 'obst') : 'hi'); const [name, setName] = useState(st0.name); const [w, setW] = useState<Dit | null>(st0.draft ?? null)
  const [obst, setObst] = useState<Obst | null>(st0.obst); const [txt, setTxt] = useState(st0.obstText ?? ''); const [own, setOwn] = useState(false); const show = useRef<Show | null>(null); const [filet, setFilet] = useState<'sos' | 'lourd' | 'perte' | null>(null)
  const h = useFocusTitle<HTMLHeadingElement>(s); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null); useFit(low, head, `${s}${own}${!!obst}${clean(name).length > 0}`)
  useEffect(() => { stage(s === 'hi' ? { view: 'bet', mood: 'happy', puff: 1, gone: 0, dim: 0, follow: true, night: false } : s === 'listen' ? { view: 'listen', dim: 0.46, follow: false } : s === 'two' || s === 'voice' ? { view: 'aigrette', dim: 0, breath: null, gone: 0, puff: 0.7 } : s === 'blow' ? { dim: 0, breath: null } : { view: 'bet', mood: 'calm', dim: 0, follow: true }) }, [s])
  useEffect(() => () => { show.current?.stop(); stage({ breath: null, dim: 0 }) }, [])
  const wish = w?.text ?? '', theme = w?.theme ?? 'self', topic = w?.topic, soft = softOf(topic)
  const listen = (d: Dit = w!, garde = true) => {
    const { text: wish, theme, topic } = d, soft = softOf(topic); if (garde && distress(txt)) { setFilet('sos'); return } if (garde && heavy(txt, lang)) { setFilet('lourd'); return } /* « maman est morte » écrit à la place du caillou */ if (garde && !soft && txt && topicOf(wish, lang, txt) === 'grief') { setFilet('perte'); return } unlock(); const o = soft ? null : obst ?? (txt ? obstOf(txt, lang) : null); const mots = !soft && txt && !obst ? clean(txt) : undefined; set({ name: clean(name).slice(0, 24), obst: o, obstText: mots }); const st = get()
    const c = context(st, { wish, theme, topic, soft, near: near(wish, lang, now()), name: clean(name), obst: o, obstText: mots, seed: hash(name + wish + today()), voice: false, own: false }); const p = first(c); const x = new Show(p.lines, { lang, music: true, amb: null }); x.prepare(); show.current = x; setS('listen')
  }
  const gone = () => { const x = plant(sentence(wish), theme, topic); set({ main: x.id, draft: undefined }); if (soft !== 'loss') prove(t.hello.p1, 'start'); if (!soft) prove(t.hello.p2, 'start'); firstPlan() }
  const step = (['name', 'wish', 'obst'] as S[]).indexOf(s), tone = light ? 'nuit' : 'jour'
  if (filet === 'sos') return <Sos onBack={() => setFilet(null)} />
  if (filet === 'perte') return <Fragile k="loss" light={light} onBack={() => setFilet(null)} onOk={() => { const d: Dit = { text: pourQui(w!.text, lang) ?? pourQui(txt, lang) ?? w!.text, theme: 'love', topic: 'grief' }; setW(d); set({ draft: d }); setFilet(null); listen(d, false) }} onNo={() => { setFilet(null); setTxt(''); setW(null); set({ draft: undefined }); setS('wish') }} />
  if (filet === 'lourd') return <Lourd onBack={() => setFilet(null)} onGo={() => { setFilet(null); listen(undefined, false) }} />
  if (s === 'wish') return <Voeu ask={t.hello.wish(clean(name))} light={light} top={<Pas n={3} i={1} />} first={w ?? undefined} onBack={() => setS('name')} onDone={(d) => { setW(d); set({ draft: d }); /* un vœu fragile : on ne demande pas ce qui coince */ if (softOf(d.topic)) { setObst(null); setTxt(''); listen(d) } else setS('obst') }} />
  if (s === 'listen') return <Listen show={show.current!} label={t.home.minute} why={t.listen.plain} grow={[0.5, 1]} onExit={() => { show.current?.stop(false); setS('blow') }} onSkip={() => { show.current?.stop(false); setS('blow') }} onEnd={() => setS('blow')} />
  if (s === 'blow') return <Blow wish={soft !== 'loss'} text={sentence(wish)} light={light} onGone={gone} onDone={() => { show.current?.stop(); if (soft) onDone(); else setS('two') }} />
  if (s === 'two') return <div key="two" className="nuit absolute inset-0" role="dialog" aria-modal="true" aria-label={t.hello.two}><div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 30px)' }}><Say ref={h} text={t.hello.two} delay={0.4} /><Sous delay={1} className="mx-auto mt-3 max-w-[20rem] text-[1.0625rem] leading-[1.4] text-balance">{t.hello.twoP}</Sous></div><Foot ref={low} className="rise" style={{ animationDelay: '1.5s' }}><Btn onClick={() => setS('voice')}>{t.cont}</Btn></Foot></div>
  if (s === 'voice') return <div key="voice" className="absolute inset-0" role="dialog" aria-modal="true" aria-label={t.pom.firstT}><div ref={head} className="nuit halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 30px)' }}><Say ref={h} text={t.pom.firstT} /></div><Foot ref={low} className="!px-3"><div className="glass nacre jour rise rounded-[38px] p-5" style={{ animationDelay: '.3s' }}><VoicePanel onLater={onDone} onReady={onDone} laterLabel={t.pom.later} /></div></Foot></div>
  const hi = s === 'hi', nm = s === 'name'
  return (
    <div className={`${tone} absolute inset-0`}>
      {hi ? <button type="button" lang={lang === 'fr' ? 'en' : 'fr'} onClick={tap(() => set({ lang: lang === 'fr' ? 'en' : 'fr' }))} className="glass press fade !absolute right-5 z-10 min-h-10 rounded-full px-4 text-[.9375rem] font-semibold" style={{ top: 'calc(var(--st) + 12px)', animationDelay: '.9s' }}>{lang === 'fr' ? 'English' : 'Français'}</button>
        : <header className="absolute inset-x-0 z-10 flex items-center justify-between px-5" style={{ top: 'calc(var(--st) + 10px)' }}><Round glass label={t.back} onClick={() => { if (own) { setOwn(false); setTxt('') } else setS(nm ? 'hi' : 'wish') }}><Back size={22} /></Round><Pas n={3} i={step} /><span className="w-[46px]" /></header>}
      <div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: hi ? 'calc(var(--st) + 9.5cqh)' : 'calc(var(--st) + 72px)' }}>
        {hi && <><Say key={lang} ref={h} text={t.hello.t} className="h1 !text-[clamp(2.7rem,13.4cqw,3.9rem)]" delay={0.35} step={0.09} /><Sous key={lang + 'p'} delay={0.8} className="mx-auto mt-3.5 max-w-[18rem] text-[1.125rem] leading-[1.38] text-balance opacity-85">{t.hello.p}</Sous></>}
        {nm && <Say text={t.hello.name} tag="p" className="dire" />}
        {(hi || nm) && <input ref={field} value={name} tabIndex={nm ? 0 : -1} aria-hidden={hi} onChange={(e) => setName(e.target.value.slice(0, 24))} placeholder={t.hello.namePh} aria-label={t.hello.name} autoComplete="given-name" autoCapitalize="words" autoCorrect="off" spellCheck={false} enterKeyHint="next" onKeyDown={(e) => { if (e.key === 'Enter') { e.currentTarget.blur(); set({ name: clean(name) }); setS('wish') } }} className="mots w-full bg-transparent text-center placeholder:text-current placeholder:opacity-30" style={{ fontSize: `min(4.4rem, ${Math.max(9, 17 - Math.max(0, name.length - 6) * 0.9)}cqw)`, lineHeight: 1.15, outline: 'none', ...(hi ? { position: 'absolute', opacity: 0, pointerEvents: 'none', left: 0, top: 60 } : { marginTop: '.35rem', animation: 'rise .7s .42s var(--out) backwards' }) }} />}
        {s === 'obst' && <>{repris && w === repris && <Sous delay={0} className="mb-1.5 text-[1rem] font-semibold opacity-75">{t.hello.again}</Sous>}<Say ref={h} text={t.hello.obst} className={own ? 'dire' : 'h1'} />{own ? <div className="mt-4"><Ecrire rows={2} max={80} value={txt} onChange={(x) => { setTxt(x); setObst(null) }} placeholder={t.hello.obstPh} label={t.hello.obst} /></div> : <Sous delay={0.45} className="mx-auto mt-2.5 max-w-[23rem] text-[1rem] leading-[1.35] text-balance opacity-80">{t.hello.obstSub}</Sous>}</>}
      </div>
      <Foot ref={low} style={{ bottom: 'var(--kb)' }} className={s === 'obst' && !own ? '!px-0' : ''}>
        {hi && <div className="rise text-center" style={{ animationDelay: '1.15s' }}><Btn onClick={() => { field.current?.focus({ preventScroll: true }); setS('name') }}>{t.hello.go}</Btn><p className="mx-auto mt-2.5 -mb-1 text-[.8125rem] leading-[1.5] text-[#fff8ec]" style={{ textShadow: '0 1px 6px rgba(20,34,10,.7)' }}><span className="block">{t.hello.care}</span>{t.hello.legal.map(([x, l], i) => <span key={l} className="block">{x}<span className="whitespace-nowrap"><button type="button" onClick={tap(() => nav.open({ k: 'legal', what: i ? 'privacy' : 'terms' }))} className={`relative font-semibold underline underline-offset-3 after:absolute after:-inset-x-1.5 after:content-[''] ${i ? 'after:top-0 after:-bottom-3.5' : 'after:-top-3.5 after:bottom-0'}`}>{l}</button>.</span></span>)}</p></div>}
        {nm && <Btn kind={clean(name) ? 'sun' : 'glass'} onClick={() => { set({ name: clean(name) }); field.current?.blur(); setS('wish') }}>{clean(name) ? t.cont : t.skip}</Btn>}
        {s === 'obst' && !own && <><Galets label={t.hello.obst} items={OBSTS.map((x) => ({ k: x, label: t.obst[x] }))} on={obst} onPick={(x) => { setObst(obst === x ? null : x); setTxt('') }} /><div className="mt-5 px-6">{obst ? <Btn key="go" className="pop" onClick={() => listen()}>{t.hello.listen}</Btn> : <Btn key="own" kind="glass" onClick={() => setOwn(true)}><Pen size={19} />{t.hello.own}</Btn>}</div></>}
        {s === 'obst' && own && <Btn disabled={clean(txt).length < 3} onClick={() => listen()}>{t.hello.listen}</Btn>}
      </Foot>
    </div>
  )
}
