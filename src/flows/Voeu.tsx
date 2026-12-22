// Choisir ou écrire un vœu, sans formulaire : une bulle éclate et sa phrase s'écrit dans le ciel, ou bien on l'écrit soi-même.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { today, useStore } from '../lib/store'
import { checking, hash } from '../brain/brain'
import { BANK } from '../story/compose'
import { clean, distress, heavy, loin, pourQui, present, themeOf } from '../story/words'
import { compris as dire } from '../story/compris'
import { softOf, TOPIC_BY_THEME, topicOf, TOPICS, type Topic } from '../story/topics'
import { THEMES, type Theme } from '../story/types'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { stage, useFit } from '../ui/stage'
import { Btn, Foot, Fuite, nb, Round, Say, Sous, tap, ThemeIcon, TopicIcon, useFocusTitle, useNav, usePousse, useSortie, useT } from '../ui/kit'
import { Bulles, grain } from '../ui/Bulles'
import { poser } from '../ui/Lettres'
import { useSpot } from '../ui/World'
import { Again, Back, Pen, X } from '../ui/Icons'
import { Sujets } from '../sheets/Sujets'
import { Lourd, Sos } from './Filet'
type M = 'pick' | 'write' | 'said' | 'about' | 'soft' | 'loin'
export type Dit = { text: string; theme: Theme; topic?: Topic | null }
/** Le champ où l'on écrit dans le ciel : pas de cadre, juste ses mots en grand. */
export function Ecrire({ value, onChange, placeholder, label, max, rows = 3 }: { value: string; onChange: (s: string) => void; placeholder: string; label: string; max: number; rows?: number }) {
  const r = useRef<HTMLTextAreaElement>(null); useLayoutEffect(() => { const e = r.current; if (!e) return; e.focus({ preventScroll: true }); e.setSelectionRange(e.value.length, e.value.length) }, []); usePousse(r, value)
  return <textarea ref={r} rows={rows} value={value} onChange={(e) => onChange(e.target.value.replace(/\n/g, ' ').slice(0, max))} placeholder={placeholder} aria-label={label} enterKeyHint="done" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }} className={`mots -mt-[.24em] block w-full overflow-hidden bg-transparent pt-[.24em] pb-[.08em] text-center leading-[1.1] placeholder:text-current placeholder:opacity-30 ${value.length > 70 ? 'text-[clamp(1.6rem,7.4cqw,2.2rem)]' : 'text-[clamp(1.9rem,9.2cqw,2.75rem)]'}`} style={{ outline: 'none' }} />
}
const Phrase = ({ r, on, onClick, children }: { r: RefObject<HTMLButtonElement | null>; on: boolean; onClick: () => void; children: ReactNode }) => { const s = useSortie<HTMLButtonElement>(); return <button ref={(e) => { r.current = e; s.current = e }} type="button" onClick={onClick} className="mots block w-full text-[clamp(1.9rem,9.2cqw,2.75rem)] leading-[1.1]" style={{ opacity: on ? 1 : 0, transition: on ? 'opacity .45s' : 'none' }}>{children}</button> }
/** Un vœu qui ne dépend pas que d'elle, ou une absence : Pom dit ce qu'il ne fera pas, jamais ce qu'elle est. */
export function Fragile({ k, light, top, onBack, onOk, onNo }: { k: 'wait' | 'loss'; light: boolean; top?: ReactNode; onBack: () => void; onOk: () => void; onNo: () => void }) {
  const t = useT(), x = t.soft[k]; return <Doux titre={x.t} p={x.p} light={light} top={top} onBack={onBack}><Btn onClick={onOk}>{x.ok}</Btn><Btn kind="glass" onClick={onNo}>{x.no}</Btn></Doux>
}
/** Un écran calme : une phrase, ce que Pom fera, deux réponses. */
function Doux({ titre, p, light, top, onBack, children }: { titre: string; p: string; light: boolean; top?: ReactNode; onBack: () => void; children: ReactNode }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null); useFit(low, head, titre); useEffect(() => { stage({ view: 'bet', mood: 'calm', dim: 0, gone: 0, follow: true }) }, [])
  return <div className={`${light ? 'nuit' : 'jour'} absolute inset-0`} role="dialog" aria-modal="true" aria-label={titre}>
    <header className="absolute inset-x-0 z-10 flex items-center justify-between px-5" style={{ top: 'calc(var(--st) + 10px)' }}><Round glass label={t.back} onClick={onBack}><Back size={22} /></Round>{top}<span className="w-[46px]" /></header>
    <div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 72px)' }}><Say ref={h} text={titre} className="h1" /><Sous delay={0.45} className="mx-auto mt-3.5 max-w-[21rem] text-[1.125rem] leading-[1.42] text-balance opacity-90">{nb(p)}</Sous></div>
    <Foot ref={low}><div className="rise flex flex-col gap-2" style={{ animationDelay: '.7s' }}>{children}</div></Foot>
  </div>
}
/** Une valeur qui attend qu'on ait fini d'écrire. */
function useTard<T>(v: T, ms: number) { const [x, set] = useState(v); useEffect(() => { const i = setTimeout(() => set(v), ms); return () => clearTimeout(i) }, [v, ms]); return x }
export function Voeu({ ask, light, top, first, shut, onBack, onDone }: { ask: string; light: boolean; top?: ReactNode; first?: Dit; shut?: boolean; onBack: () => void; onDone: (d: Dit) => void }) {
  const t = useT(), nav = useNav(); const lang = useStore((s) => s.lang); const [m, setM] = useState<M>(first ? 'said' : 'pick'); const [wish, setWish] = useState(first?.text ?? ''); const [th, setTh] = useState<Theme | null>(first?.theme ?? null); const [mine, setMine] = useState<Topic | null | undefined>(first?.topic); const [nth, setNth] = useState(0); const [lu, setLu] = useState(true); const [filet, setFilet] = useState<'sos' | 'lourd' | null>(null), [liste, setListe] = useState(false)
  const h = useFocusTitle<HTMLHeadingElement>(m === 'pick'); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null), mots = useRef<HTMLButtonElement>(null); const spot = useSpot(); const was = useRef(first?.text)
  // le sujet : celui qu'elle a corrigé, sinon celui qu'on lit dans ses mots
  const auto = useMemo(() => topicOf(wish, lang), [wish, lang]); const sujet = mine !== undefined ? mine : auto; const banque = THEMES.some((k) => BANK[lang].wishes[k].includes(wish)); const theme = sujet ? TOPICS[sujet].th : (th ?? themeOf(wish, lang))
  const lent = useTard(wish, 650), fini = lent === wish && clean(wish).length >= 6; const soft = softOf(sujet), verifie = checking({ text: wish }); const better = m === 'write' && fini && !banque && !soft && !verifie ? present(wish, lang) : null, compris = m === 'write' && fini && !!sujet && !soft && !verifie; const ready = clean(wish).length >= 4
  useFit(low, head, `${m}${wish.length > 3}${!!better}${compris}`)
  useEffect(() => { stage({ view: 'bet', mood: m === 'said' ? 'happy' : 'calm', dim: 0, gone: 0, follow: true }) }, [m])
  const said = (k: Theme, i: number) => { const l = BANK[lang].wishes[k]; setTh(k); setMine(undefined); setNth(i); setWish(l[i % l.length]); setM('said') }
  // la phrase se pose lettre par lettre, avec les graines de Pom
  useEffect(() => { if (m !== 'said' || was.current === wish) return; was.current = wish; const ms = poser(mots.current, nav.world.current?.head(), light); if (!ms) return; setLu(false); buzz('light'); nav.world.current?.burst(9, 0.8); const i = setTimeout(() => { setLu(true); buzz('success') }, ms); return () => { clearTimeout(i); setLu(true) } }, [m, wish]) // eslint-disable-line
  const fin = (k: Theme, x: Topic | null) => onDone({ text: clean(wish), theme: k, topic: x })
  /** Ce qu'on fait de ses mots : le filet d'abord, puis les vœux fragiles, puis le sujet ; on ne demande que si on n'a pas compris. */
  const go = () => { (document.activeElement as HTMLElement | null)?.blur(); if (distress(wish)) { setFilet('sos'); return } if (heavy(wish, lang)) { setFilet('lourd'); return } if (soft) { setM('soft'); return } /* « Reparler à maman » : une brouille, ou une absence ? */ if (mine === undefined && loin(wish, lang)) { setM('loin'); return } if (sujet) fin(TOPICS[sujet].th, sujet); else if (mine === null) fin(theme ?? 'self', null); else if (theme && (th || banque)) fin(theme, TOPIC_BY_THEME[theme]); else setM('about') }
  const back = () => { if (m === 'pick') onBack(); else if (m === 'soft' || m === 'about' || m === 'loin') setM('write'); else { setM('pick'); setWish(''); setTh(null); setMine(undefined); was.current = undefined } }
  if (filet === 'sos') return <Sos onBack={() => setFilet(null)} />
  if (filet === 'lourd') return <Lourd onBack={() => setFilet(null)} onGo={() => setFilet(null)} />
  if (m === 'loin') return <Doux titre={t.loin.t} p={t.loin.p} light={light} top={top} onBack={back}><Btn kind="glass" onClick={() => { const k = sujet ?? 'family'; fin(TOPICS[k].th, k) }}>{t.loin.away}</Btn><Btn kind="glass" onClick={() => { setMine('grief'); setM('soft') }}>{t.loin.gone}</Btn></Doux>
  if (m === 'soft') return <Fragile k={soft ?? 'wait'} light={light} top={top} onBack={back} onOk={() => (soft === 'loss' ? onDone({ text: pourQui(wish, lang) ?? clean(wish), theme: 'love', topic: 'grief' }) : fin(theme ?? 'self', sujet ?? null))} onNo={() => { if (soft === 'loss') { setWish(''); setTh(null); setMine(undefined); setM('write') } else fin(theme ?? 'self', null) }} />
  const bulles = m === 'pick' || m === 'about', tard = first ? '0s' : '.7s'
  return <>
    <div className={`${light ? 'nuit' : 'jour'} absolute inset-0`} role="dialog" aria-modal="true" aria-label={ask} inert={liste}>
      <header className="absolute inset-x-0 z-10 flex items-center justify-between px-5" style={{ top: 'calc(var(--st) + 10px)' }}><Round glass label={shut && m === 'pick' ? t.close : t.back} onClick={back}>{shut && m === 'pick' ? <X size={19} /> : <Back size={22} />}</Round>{top}<span className="w-[46px]" /></header>
      <div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 72px)' }}>
        {bulles ? <><Say ref={h} key={m} text={m === 'about' ? t.got.none : ask} className="h1" /><span aria-hidden className="block" style={{ height: grain(innerWidth, innerHeight) * 0.78 }} /></>
          : <>{soft !== 'loss' && <Sous delay={0} className="mb-2.5 text-[1rem] font-semibold opacity-70">{t.hello.yours}</Sous>}{m === 'said' ? <Phrase r={mots} on={lu} onClick={() => setM('write')}>{nb(wish)}</Phrase> : <Ecrire rows={wish.length > 24 ? 2 : 1} value={wish} onChange={(x) => { setWish(x); if (!x.trim()) setMine(undefined) }} placeholder={t.wish.ph} label={t.wish.t} max={140} />}
            {better && <button type="button" onClick={tap(() => setWish(better), 'light')} aria-label={`${t.wish.prend} : ${better}`} className="glass nacre rise press mx-auto mt-3 flex max-w-full items-center gap-3 rounded-[27px] py-2 pr-2 pl-5 text-left"><span className="min-w-0 flex-1"><span className="block text-[.875rem] opacity-75">{t.wish.try}</span><span className="mots mt-0.5 block text-[1.1875rem] leading-snug">{nb(better)}</span></span><span className="shrink-0 rounded-full bg-ink/9 px-4 py-2.5 text-[.9375rem] font-semibold">{t.wish.use}</span></button>}
            {compris && <button type="button" onClick={tap(() => setListe(true), 'light')} aria-label={`${t.got.t(dire(sujet!, wish, lang))} ${t.got.fix}`} className="glass nacre rise press mx-auto mt-2.5 flex min-h-[52px] max-w-full items-center gap-2.5 rounded-[27px] py-1.5 pr-4 pl-2 text-left"><TopicIcon k={sujet} th={theme ?? 'self'} x={wish} size={40} className="shrink-0" /><span className="min-w-0 flex-1"><span className="block text-[1rem] leading-[1.18] font-medium">{nb(t.got.t(dire(sujet!, wish, lang)))}</span><span className="mt-0.5 block text-[.8125rem] leading-[1.2] opacity-75">{TOPICS[sujet!][lang].name}</span></span><span className="shrink-0 text-[.875rem] font-semibold underline underline-offset-3 opacity-75">{t.got.fix}</span></button>}</>}
      </div>
      {bulles && <Bulles key={m} label={t.wish.theme} items={THEMES.map((x) => ({ k: x, label: t.theme[x], art: <ThemeIcon th={x} size={64} className="h-auto w-full" /> }))} onPick={(k) => { if (m === 'about') { setTh(k); chime(); fin(k, TOPIC_BY_THEME[k]) } else said(k, k === 'love' ? 0 : hash(k + today()) % 3) }} />}
      {m === 'said' && theme && <span aria-hidden key={sujet ?? theme} className="pop absolute grid place-items-center" style={{ left: spot.x - spot.tall * 0.125, top: spot.feet - spot.tall * 0.315, width: spot.tall * 0.25, animationDelay: '.15s' }}><TopicIcon k={sujet} th={theme} x={wish} size={96} className="h-auto w-full drop-shadow-[0_10px_12px_rgba(40,24,80,.32)]" /></span>}
      <Foot ref={low} style={{ bottom: 'var(--kb)' }}>
        {m === 'pick' && <Fuite><Btn kind="glass" className="rise" onClick={() => { setWish(''); setTh(null); setMine(undefined); setM('write') }}><Pen size={19} />{t.hello.mine}</Btn></Fuite>}
        {m === 'about' && <Fuite><Btn kind="glass" className="rise" onClick={() => fin('self', null)}>{t.got.other}</Btn></Fuite>}
        {m === 'said' && <div className="flex gap-3">{th && banque && <Round glass size={56} label={t.hello.other} onClick={() => said(th, nth + 1)} className="nacre rise" style={{ animationDelay: tard }}><Again size={22} /></Round>}<Round glass size={56} label={t.hello.mine} onClick={() => setM('write')} className="nacre rise" style={{ animationDelay: tard }}><Pen size={21} /></Round><Btn className="rise" style={{ animationDelay: tard }} onClick={go}>{t.cont}</Btn></div>}
        {m === 'write' && <Btn disabled={!ready} onClick={go}>{t.cont}</Btn>}
      </Foot>
    </div>
    {/* hors du décor : la feuille garde ses propres couleurs, même le soir */}
    {liste && <Sujets on={sujet} onClose={() => setListe(false)} onPick={(k) => { setMine(k); setListe(false) }} />}
  </>
}
