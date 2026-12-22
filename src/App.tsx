import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ago, dayOf, get, mainWish, on, patchDay, set, streak, today, useStore } from './lib/store'
import { startPlus } from './lib/plus'
import { buzz, planReminders } from './lib/native'
import { puff } from './brain/brain'
import { NavCtx, tap, useKeyboard, useT, type Flow, type Over, type Tab } from './ui/kit'
import { World, type WorldHandle } from './ui/World'
import { stage, useStage } from './ui/stage'
import { usePart } from './ui/Scene'
import { Leafy, Puff, Sky } from './ui/Icons'
import { pop } from './lib/sfx'
import { wake } from './voice/voice'
import { Home, phaseOf } from './screens/Home'
import { orderWishes, Terre } from './screens/Terre'
import { Ciel } from './screens/Ciel'
import { Minute } from './flows/Minute'
import { Night } from './flows/Night'
import { Doubt } from './flows/Doubt'
import { Ring } from './flows/Ring'
import { Did, Plant, Seen } from './flows/Small'
import { Welcome } from './flows/Welcome'
import { PomSheet } from './sheets/Voice'
import { PickSheet } from './sheets/Plan'
import { BookSheet, CloudSheet, FearSheet, ProofSheet, ReadSheet } from './sheets/Proofs'
import { ArrivedSheet, AskSheet, NewWishSheet, RecordSheet, WishSheet } from './sheets/Wish'
import { YouSheet } from './sheets/You'
import { Settings } from './sheets/Settings'
import { Paywall } from './sheets/Paywall'
import { ShareSheet } from './sheets/Share'
export function App() {
  const st = useStore((s) => s); const { onboarded, lang } = st; const part = usePart(), t = useT(); const light = part === 'night' || part === 'evening'
  const [tab, setTab] = useState<Tab>('pom'), [flow, setFlow] = useState<Flow | null>(null), [stack, setStack] = useState<{ id: number; o: Over }[]>([]), [toast, setToast] = useState<{ msg: string; undo?: () => void; id: number } | null>(null), [tickle, setTickle] = useState(0); const n = useRef(0), world = useRef<WorldHandle>(null)
  useKeyboard()
  useEffect(() => { document.documentElement.lang = lang; document.title = lang === 'fr' ? 'Pom, l’appli qui apprend ce qui te fait avancer' : 'Pom, the app that learns what moves you'; void wake(lang) }, [lang])
  useEffect(() => { const m = matchMedia('(prefers-color-scheme: dark)'); const f = () => { document.documentElement.dataset.dark = m.matches ? '1' : '0' }; f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  // taille du texte choisie dans iOS : 17 px par défaut pour « Corps »
  useEffect(() => { const f = () => { const p = document.createElement('p'); p.style.cssText = 'font:-apple-system-body;position:absolute;visibility:hidden'; document.body.append(p); const px = parseFloat(getComputedStyle(p).fontSize); p.remove(); const ios = /iPhone|iPad/.test(navigator.userAgent); document.documentElement.style.setProperty('--dt', ios && px ? String(Math.max(0.88, Math.min(2, px / 17))) : '1') }; f(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f) }, [])
  const [day, setDay] = useState(today()); useEffect(() => { const f = () => { setDay(today()); if (!document.hidden) void planReminders() }; const i = setInterval(() => setDay(today()), 30000); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, [])
  useEffect(() => { void startPlus() }, [])
  const open = useCallback((o: Over) => setStack((s) => [...s, { id: ++n.current, o }]), []), close = useCallback(() => setStack((s) => s.slice(0, -1)), []), swap = useCallback((o: Over) => setStack((s) => [...s.slice(0, -1), { id: ++n.current, o }]), [])
  const say = useCallback((msg: string, undo?: () => void) => { const id = ++n.current; setToast({ msg, undo, id }); setTimeout(() => setToast((c) => (c?.id === id ? null : c)), undo ? 6000 : 3200) }, [])
  const go = useCallback((x: Tab) => setTab(x), []); const fl = useCallback((f: Flow | null) => setFlow(f), [])
  const nav = useMemo(() => ({ open, close, swap, tab: go, flow: fl, toast: say, world }), [open, close, swap, go, fl, say])
  // la caméra et l'humeur de Pom quand on n'est dans aucun parcours
  const d = dayOf(st, day), ph = phaseOf(st, part), fluff = 0.52 + (d.blown ? 0.16 : 0) + (d.seen?.length ? 0.1 : 0) + (d.done ? 0.12 : 0) + (d.night ? 0.1 : 0)
  useEffect(() => { if (!onboarded || flow) return; stage({ view: tab, mood: part === 'night' && ph === 'done' ? 'sleep' : ph === 'done' || d.done ? 'happy' : 'calm', puff: Math.min(1, fluff), gone: 0, wind: 0, breath: null, dim: 0, night: false, follow: true }) }, [onboarded, flow, tab, part, ph, d.done, fluff])
  // l'appel de soi : quand les deux derniers pas sont restés en plan, au plus une fois par semaine
  useEffect(() => { const s = get(); if (!onboarded || !s.call || !on(s, 'future') || (s.called && ago(s.called) < 7)) return; const l = Object.keys(s.days).filter((k) => k < today() && s.days[k].step).sort().slice(-2); if (l.length < 2 || l.some((k) => s.days[k].done) || ago(l[1]) > 3) return; const i = setTimeout(() => setFlow((f) => f ?? { k: 'ring' }), 1800); return () => clearTimeout(i) }, [onboarded, day])
  useEffect(() => { const f = (u: string) => { if (!get().onboarded) return; const k = u.replace(/^pom:\/\//, '').replace(/^#/, '').split(/[/?]/)[0]; if (k === 'prairie') go('terre'); else if (k === 'ciel') go('ciel') }; if (location.hash) f(location.hash); void import('@capacitor/app').then(({ App: A }) => A.addListener('appUrlOpen', (e) => f(e.url))).catch(() => {}) }, [go])
  const wishes = orderWishes(st.wishes, mainWish(st)?.id), p = puff(st), busy = !!flow || !onboarded, view = useStage((s) => s.view); const tabs: [Tab, typeof Puff][] = [['terre', Leafy], ['pom', Puff], ['ciel', Sky]]
  // glisser vers le haut ou le bas change d'étage
  const drag = useRef<{ x: number; y: number } | null>(null); const down = (e: React.PointerEvent) => { drag.current = busy || stack.length ? null : { x: e.clientX, y: e.clientY } }, up = (e: React.PointerEvent) => { const a = drag.current; drag.current = null; if (!a || tab === 'ciel') return; const dy = e.clientY - a.y, dx = e.clientX - a.x; if (Math.abs(dy) < 70 || Math.abs(dx) > Math.abs(dy) * 0.7) return; const o: Tab[] = ['terre', 'pom', 'ciel'], i = o.indexOf(tab) + (dy > 0 ? 1 : -1); if (o[i]) { buzz('light'); setTab(o[i]) } }
  return (
    <NavCtx.Provider value={nav}>
      <div className="app" onPointerDown={down} onPointerUp={up}>
        <World ref={world} part={part} wishes={wishes} proofs={p.list} size={p.size} label={t.home.say.plain[0]} skyLabel={t.ciel.n(p.filled, p.size)} onPom={() => { world.current?.poke(); pop(440 + Math.random() * 160); buzz('light'); setTickle((x) => x + 1) }} onPlant={(i) => { if (get().wishes.length > i) { if (i === focusNow()) open({ k: 'wish', id: wishes[i].id }); else stage({ focus: i }) } }} onPick={(x) => { if (x && !flow) open({ k: 'read', id: x.id }) }} />
        {onboarded && <main className="pointer-events-none absolute inset-0" inert={busy || stack.length > 0}>
          <Level on={!flow && tab === 'terre' && view === 'terre'} label={t.nav.terre} from={40}><Terre part={part} /></Level><Level on={!flow && tab === 'pom' && view === 'pom'} label={t.nav.pom} from={30}><Home key={day} part={part} tickle={tickle} /></Level><Level on={!flow && tab === 'ciel' && view === 'ciel'} label={t.nav.ciel} from={-40}><Ciel /></Level>
        </main>}
        {onboarded && <nav inert={busy || stack.length > 0} aria-label="Navigation" className="glass absolute left-1/2 z-20 flex w-[calc(100%-48px)] max-w-[340px] rounded-full p-1.5" style={{ background: 'var(--bar)', bottom: 'calc(max(var(--sb), 16px) - 2px)', transform: `translate(-50%, ${flow ? '160%' : '0'})`, transition: 'transform .6s var(--out)' }}>{tabs.map(([x, Ic]) => { const a = x === tab; return <button key={x} type="button" aria-current={a ? 'page' : undefined} onClick={tap(() => setTab(x))} className="relative flex min-w-0 flex-1 flex-col items-center gap-px rounded-full py-1.5 transition-colors" style={{ color: a ? 'var(--ink)' : 'var(--ink2)', background: a ? 'var(--fill)' : 'transparent' }}><Ic size={24} on={a} /><span className="max-w-full truncate px-1 text-[.6875rem] font-extrabold tracking-[-.01em]">{t.nav[x]}</span></button> })}</nav>}
        <div className="absolute inset-0 z-30" style={{ pointerEvents: busy ? 'auto' : 'none' }} inert={stack.length > 0}>
          {!onboarded ? <Welcome light={light} onDone={() => { set({ onboarded: true }); setTab('pom') }} /> : flow?.k === 'minute' ? <Minute light={light} /> : flow?.k === 'night' ? <Night again={flow.again} /> : flow?.k === 'doubt' ? <Doubt light={light} /> : flow?.k === 'ring' ? <Ring /> : flow?.k === 'seen' ? <Seen light={light} /> : flow?.k === 'did' ? <Did /> : flow?.k === 'plant' ? <Plant text={flow.text} theme={flow.theme} light={light} /> : null}
        </div>
        {stack.map(({ id, o }, i) => <div key={id} className="absolute inset-0 z-40" inert={i < stack.length - 1}><Sheets o={o} /></div>)}
        <div aria-live="polite" role="status" className="pointer-events-none absolute inset-x-0 z-50 flex justify-center px-5" style={{ bottom: 'calc(max(var(--sb), 16px) + 78px)' }}>{toast && <div key={toast.id} className="rise pointer-events-auto flex min-h-12 items-center gap-3 rounded-full bg-[#2b1d3f] py-2 pr-2 pl-5 text-[.9375rem] leading-tight font-bold text-white shadow-xl"><span className={toast.undo ? '' : 'pr-3'}>{toast.msg}</span>{toast.undo && <button type="button" onClick={tap(() => { toast.undo!(); setToast(null) }, 'light')} className="press min-h-9 rounded-full bg-white/16 px-4 font-extrabold text-[#ffd76a]">{t.undo}</button>}</div>}</div>
      </div>
    </NavCtx.Provider>
  )
}
import { stageNow } from './ui/stage'
const focusNow = () => stageNow().focus
/** Un étage : son contenu arrive quand la caméra y est. */
function Level({ on: a, label, from, children }: { on: boolean; label: string; from: number; children: React.ReactNode }) { const [was, setWas] = useState(a); useEffect(() => { if (a) setWas(true) }, [a]); return <section aria-label={label} inert={!a} className="absolute inset-0" style={{ opacity: a ? 1 : 0, transform: a ? 'none' : `translateY(${from}px)`, transition: a ? 'opacity .5s .38s ease, transform .75s .3s var(--out)' : 'opacity .2s ease, transform .3s ease, visibility 0s .3s', visibility: a ? 'visible' : 'hidden' }}>{(a || was) && children}</section> }
function Sheets({ o }: { o: Over }) {
  switch (o.k) { case 'wish': return <WishSheet id={o.id} />; case 'newWish': return <NewWishSheet />; case 'arrived': return <ArrivedSheet id={o.id} />; case 'proof': return <ProofSheet q={o.q} />; case 'read': return <ReadSheet id={o.id} />; case 'book': return <BookSheet />; case 'fear': return <FearSheet text={o.text} />; case 'cloud': return <CloudSheet id={o.id} />; case 'ask': return <AskSheet ask={o.ask} />; case 'pick': return <PickSheet what={o.what} />; case 'you': return <YouSheet />; case 'pom': return <PomSheet />; case 'settings': return <Settings />; case 'plus': return <Paywall />; case 'share': return <ShareSheet what={o.what} id={o.id} />; case 'record': return <RecordSheet /> }
}
export { patchDay, streak }
