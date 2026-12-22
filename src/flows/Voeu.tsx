// Choisir ou écrire un vœu, sans formulaire : une bulle éclate et sa phrase s'écrit dans le ciel, ou bien on l'écrit soi-même.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { today, useStore } from '../lib/store'
import { hash } from '../brain/brain'
import { BANK } from '../story/compose'
import { clean, distress, present, themeOf } from '../story/words'
import { THEMES, type Theme } from '../story/types'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { stage, useFit } from '../ui/stage'
import { Btn, Foot, Fuite, nb, Round, Say, Sous, tap, ThemeIcon, useFocusTitle, useNav, useSortie, useT } from '../ui/kit'
import { Bulles, grain } from '../ui/Bulles'
import { poser } from '../ui/Lettres'
import { useSpot } from '../ui/World'
import { Again, Back, Pen, X } from '../ui/Icons'
import { Sos } from './Doubt'
type M = 'pick' | 'write' | 'said' | 'about'
/** Le champ où l'on écrit dans le ciel : pas de cadre, juste ses mots en grand. */
export function Ecrire({ value, onChange, placeholder, label, max, rows = 3 }: { value: string; onChange: (s: string) => void; placeholder: string; label: string; max: number; rows?: number }) {
  const r = useRef<HTMLTextAreaElement>(null); useLayoutEffect(() => { const e = r.current; if (!e) return; e.focus({ preventScroll: true }); e.setSelectionRange(e.value.length, e.value.length) }, [])
  return <textarea ref={r} rows={rows} value={value} onChange={(e) => onChange(e.target.value.replace(/\n/g, ' ').slice(0, max))} placeholder={placeholder} aria-label={label} enterKeyHint="done" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }} className="mots block w-full bg-transparent text-center text-[clamp(1.9rem,9.2cqw,2.75rem)] leading-[1.1] placeholder:text-current placeholder:opacity-30" style={{ outline: 'none' }} />
}
const Dit = ({ r, on, onClick, children }: { r: RefObject<HTMLButtonElement | null>; on: boolean; onClick: () => void; children: ReactNode }) => { const s = useSortie<HTMLButtonElement>(); return <button ref={(e) => { r.current = e; s.current = e }} type="button" onClick={onClick} className="mots block w-full text-[clamp(1.9rem,9.2cqw,2.75rem)] leading-[1.1]" style={{ opacity: on ? 1 : 0, transition: on ? 'opacity .45s' : 'none' }}>{children}</button> }
export function Voeu({ ask, light, top, first, shut, onBack, onDone }: { ask: string; light: boolean; top?: ReactNode; first?: { text: string; theme: Theme }; shut?: boolean; onBack: () => void; onDone: (text: string, theme: Theme) => void }) {
  const t = useT(), nav = useNav(); const lang = useStore((s) => s.lang); const [m, setM] = useState<M>(first ? 'said' : 'pick'); const [wish, setWish] = useState(first?.text ?? ''); const [th, setTh] = useState<Theme | null>(first?.theme ?? null); const [nth, setNth] = useState(0); const [lu, setLu] = useState(true); const [sos, setSos] = useState(false)
  const h = useFocusTitle<HTMLHeadingElement>(m === 'pick'); const low = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null), mots = useRef<HTMLButtonElement>(null); useFit(low, head, `${m}${wish.length > 3}`); const spot = useSpot(); const was = useRef(first?.text)
  const auto = useMemo(() => themeOf(wish, lang), [wish, lang]); const better = present(wish, lang), ready = clean(wish).length >= 4
  useEffect(() => { stage({ view: 'bet', mood: m === 'said' ? 'happy' : 'calm', dim: 0, gone: 0, follow: true }) }, [m])
  const said = (k: Theme, i: number) => { const l = BANK[lang].wishes[k]; setTh(k); setNth(i); setWish(l[i % l.length]); setM('said') }
  // la phrase se pose lettre par lettre, avec les graines de Pom
  useEffect(() => { if (m !== 'said' || was.current === wish) return; was.current = wish; const ms = poser(mots.current, nav.world.current?.head(), light); if (!ms) return; setLu(false); buzz('light'); nav.world.current?.burst(9, 0.8); const i = setTimeout(() => { setLu(true); buzz('success') }, ms); return () => { clearTimeout(i); setLu(true) } }, [m, wish]) // eslint-disable-line
  const ok = (k: Theme) => { if (distress(wish)) setSos(true); else onDone(clean(wish), k) }; const back = () => { if (m === 'pick') onBack(); else { setM('pick'); setWish(''); setTh(null); was.current = undefined } }
  if (sos) return <Sos onBack={() => setSos(false)} />
  const bulles = m === 'pick' || m === 'about', tard = first ? '0s' : '.7s'
  return (
    <div className={`${light ? 'nuit' : 'jour'} absolute inset-0`} role="dialog" aria-modal="true" aria-label={ask}>
      <header className="absolute inset-x-0 z-10 flex items-center justify-between px-5" style={{ top: 'calc(var(--st) + 10px)' }}><Round glass label={shut && m === 'pick' ? t.close : t.back} onClick={back}>{shut && m === 'pick' ? <X size={19} /> : <Back size={22} />}</Round>{top}<span className="w-[46px]" /></header>
      <div ref={head} className="halo absolute inset-x-0 px-7 text-center" style={{ top: 'calc(var(--st) + 72px)' }}>
        {bulles ? <><Say ref={h} key={m} text={m === 'about' ? t.hello.about : ask} className="h1" /><span aria-hidden className="block" style={{ height: grain(innerWidth, innerHeight) * 0.78 }} /></>
          : <><Sous delay={0} className="mb-2.5 text-[1rem] font-semibold opacity-70">{t.hello.yours}</Sous>{m === 'said' ? <Dit r={mots} on={lu} onClick={() => setM('write')}>{nb(wish)}</Dit> : <Ecrire value={wish} onChange={(x) => { setWish(x); setTh(null) }} placeholder={t.wish.ph} label={t.wish.t} max={120} />}
            {better && <button type="button" onClick={tap(() => { setWish(better); setM('said') }, 'light')} className="glass nacre rise press mx-auto mt-3 block max-w-full rounded-[24px] px-5 py-3 text-center"><span className="block text-[.875rem] opacity-75">{t.wish.try}</span><span className="mots mt-0.5 block text-[1.25rem] leading-snug">{better}</span></button>}</>}
      </div>
      {bulles && <Bulles key={m} label={t.wish.theme} items={THEMES.map((x) => ({ k: x, label: t.theme[x], art: <ThemeIcon th={x} size={64} className="h-auto w-full" /> }))} onPick={(k) => { if (m === 'about') { setTh(k); chime(); ok(k) } else said(k, hash(k + today()) % 3) }} />}
      {m === 'said' && (th ?? auto) && <span aria-hidden key={th ?? auto} className="pop absolute grid place-items-center" style={{ left: spot.x - spot.tall * 0.125, top: spot.feet - spot.tall * 0.315, width: spot.tall * 0.25, animationDelay: '.15s' }}><ThemeIcon th={(th ?? auto)!} size={96} className="h-auto w-full drop-shadow-[0_10px_12px_rgba(40,24,80,.32)]" /></span>}
      <Foot ref={low} style={{ bottom: 'var(--kb)' }}>
        {m === 'pick' && <Fuite><Btn kind="glass" className="rise" onClick={() => { setWish(''); setTh(null); setM('write') }}><Pen size={19} />{t.hello.mine}</Btn></Fuite>}
        {m === 'about' && <div className="h-6" />}
        {m === 'said' && <div className="flex gap-3">{th && BANK[lang].wishes[th].includes(wish) ? <Round glass size={56} label={t.hello.other} onClick={() => said(th, nth + 1)} className="nacre rise" style={{ animationDelay: tard }}><Again size={22} /></Round> : <Round glass size={56} label={t.hello.mine} onClick={() => setM('write')} className="nacre rise" style={{ animationDelay: tard }}><Pen size={21} /></Round>}<Btn className="rise" style={{ animationDelay: tard }} onClick={() => { const k = th ?? auto; if (k) ok(k); else setM('about') }}>{t.cont}</Btn></div>}
        {m === 'write' && <Btn disabled={!ready} onClick={() => { (document.activeElement as HTMLElement | null)?.blur(); if (auto) ok(auto); else setM('about') }}>{t.cont}</Btn>}
      </Foot>
    </div>
  )
}
