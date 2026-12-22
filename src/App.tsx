import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ago, canPlant, dayOf, get, mainWish, on, patchWish, set, today, useStore } from './lib/store'
import { amount, goalOf } from './story/words'
import { startPlus } from './lib/plus'
import { buzz, planReminders } from './lib/native'
import { puff } from './brain/brain'
import { dejaParti, depart, NavCtx, Pose, Sort, tap, useKeyboard, useNav, useT, type Flow, type Over, type Tab } from './ui/kit'
import { eveil, World, type WorldHandle } from './ui/World'
import { Lettres } from './ui/Lettres'
import { stage, useStage } from './ui/stage'
import { useBord } from './ui/bord'
import { usePart, useSky } from './ui/Scene'
import { Cloud, Frimousse, Leafy, Plus, Sky, Wind } from './ui/Icons'
import { pop } from './lib/sfx'
import { wake } from './voice/voice'
import { Home, phaseOf } from './screens/Home'
import { orderWishes, Terre } from './screens/Terre'
import { Ciel } from './screens/Ciel'
import { Minute } from './flows/Minute'
import { Night } from './flows/Night'
import { Doubt } from './flows/Doubt'
import { Ring } from './flows/Ring'
import { Did, NewWish, Plant, Seen } from './flows/Small'
import { Welcome } from './flows/Welcome'
import { PomSheet } from './sheets/Voice'
import { ClinSheet, PickSheet, SoirSheet, WhenSheet } from './sheets/Plan'
import { TopicSheet } from './sheets/Sujets'
import { LegalSheet } from './sheets/Legal'
import { Sos } from './flows/Filet'
import { BookSheet, CloudSheet, FearSheet, ProofSheet, ReadSheet } from './sheets/Proofs'
import { ArrivedSheet, AskSheet, RecordSheet, WishSheet } from './sheets/Wish'
import { YouSheet } from './sheets/You'
import { PebbleSheet, Settings, WipeSheet } from './sheets/Settings'
import { Paywall } from './sheets/Paywall'
import { ShareSheet } from './sheets/Share'
export function App() {
  const st = useStore((s) => s); const { onboarded, lang } = st; const part = usePart(), sky = useSky(part), t = useT(); const light = sky === 'night' || sky === 'evening'
  const [tab, setTab] = useState<Tab>('pom'), [flow, setFlow] = useState<Flow | null>(null), [stack, setStack] = useState<{ id: number; o: Over; out?: boolean }[]>([]), [toast, setToast] = useState<{ msg: string; undo?: () => void; label?: string; haut?: boolean; id: number } | null>(null), [tickle, setTickle] = useState(0); const n = useRef(0), world = useRef<WorldHandle>(null)
  useKeyboard(); const [pret, setPret] = useState(false); useEffect(() => { void eveil(sky).then(() => setPret(true)) }, []) // eslint-disable-line
  useEffect(() => { document.documentElement.lang = lang; document.title = lang === 'fr' ? 'Pom, l’appli qui apprend ce qui te fait avancer' : 'Pom, the app that learns what moves you'; void wake(lang) }, [lang])
  useEffect(() => { const m = matchMedia('(prefers-color-scheme: dark)'); const f = () => { document.documentElement.dataset.dark = m.matches ? '1' : '0' }; f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  // taille du texte choisie dans iOS : 17 px par défaut pour « Corps »
  useEffect(() => { const f = () => { const p = document.createElement('p'); p.style.cssText = 'font:-apple-system-body;position:absolute;visibility:hidden'; document.body.append(p); const px = parseFloat(getComputedStyle(p).fontSize); p.remove(); const ios = /iPhone|iPad/.test(navigator.userAgent); document.documentElement.style.setProperty('--dt', ios && px ? String(Math.max(0.88, Math.min(2, px / 17))) : '1') }; f(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f) }, [])
  const [day, setDay] = useState(today()); useEffect(() => { const f = () => { setDay(today()); if (!document.hidden) void planReminders() }; const i = setInterval(() => setDay(today()), 30000); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, [])
  useEffect(() => { void startPlus() }, [])
  const open = useCallback((o: Over) => setStack((s) => [...s, { id: ++n.current, o }]), []), retire = useCallback((id: number, ms: number) => setTimeout(() => setStack((s) => s.filter((x) => x.id !== id)), ms), [])
  // une feuille fermée par un choix redescend elle aussi ; une feuille remplacée descend pendant que la suivante monte
  const close = useCallback(() => { const joue = dejaParti(); setStack((s) => { const k = s.findLastIndex((x) => !x.out); if (k < 0) return s; if (joue) return s.filter((_, i) => i !== k); retire(s[k].id, 330); return s.map((x, i) => (i === k ? { ...x, out: true } : x)) }) }, [retire])
  const swap = useCallback((o: Over) => setStack((s) => { const k = s.findLastIndex((x) => !x.out); if (k >= 0) retire(s[k].id, 330); return [...s.map((x, i) => (i === k ? { ...x, out: true } : x)), { id: ++n.current, o }] }), [retire])
  const say = useCallback((msg: string, undo?: () => void, label?: string, haut?: boolean) => { const id = ++n.current; setToast({ msg, undo, label, haut, id }); setTimeout(() => setToast((c) => (c?.id === id ? null : c)), haut ? 11000 : undo ? 6500 : 3400) }, [])
  const go = useCallback((x: Tab) => setTab(x), []); const fl = useCallback((f: Flow | null) => { depart(); setFlow(f) }, [])
  const nav = useMemo(() => ({ open, close, swap, tab: go, flow: fl, toast: say, world }), [open, close, swap, go, fl, say])
  useEffect(() => { if (import.meta.env.DEV) (window as unknown as { __pom: typeof nav }).__pom = nav }, [nav])
  // la caméra et l'humeur de Pom quand on n'est dans aucun parcours
  const d = dayOf(st, day), ph = phaseOf(st, part), fluff = 0.52 + (d.blown ? 0.16 : 0) + (d.seen?.length ? 0.1 : 0) + (d.done ? 0.12 : 0) + (d.night ? 0.1 : 0)
  useEffect(() => { if (!onboarded || flow) return; stage({ view: tab, mood: part === 'night' && ph === 'done' ? 'sleep' : ph === 'done' || d.done ? 'happy' : 'calm', puff: Math.min(1, fluff), gone: 0, wind: 0, breath: null, dim: 0, night: false, follow: true }) }, [onboarded, flow, tab, part, ph, d.done, fluff])
  // l'appel de soi : quand les deux derniers pas sont restés en plan, au plus une fois par semaine
  useEffect(() => { const s = get(); if (!onboarded || !s.call || !on(s, 'future') || (s.called && ago(s.called) < 7)) return; const l = Object.keys(s.days).filter((k) => k < today() && s.days[k].step).sort().slice(-2); if (l.length < 2 || l.some((k) => s.days[k].done) || ago(l[1]) > 3) return; const i = setTimeout(() => setFlow((f) => f ?? { k: 'ring' }), 1800); return () => clearTimeout(i) }, [onboarded, day])
  useEffect(() => { const f = (u: string) => { if (!get().onboarded) return; const k = u.replace(/^pom:\/\//, '').replace(/^#/, '').split(/[/?]/)[0]; if (k === 'prairie') go('terre'); else if (k === 'ciel') go('ciel') }; if (location.hash) f(location.hash); void import('@capacitor/app').then(({ App: A }) => A.addListener('appUrlOpen', (e) => f(e.url))).catch(() => {}) }, [go])
  // un téléphone réglé en sombre : Pom commence dans la nuit, et propose une fois de suivre le soleil
  useEffect(() => { if (!onboarded || flow || stack.length || get().decor || !matchMedia('(prefers-color-scheme: dark)').matches) return; const i = setTimeout(() => { if (get().decor) return; set({ decor: 'night' }); say(t.set.dark, () => set({ decor: 'sun' }), t.yes, true) }, 3500); return () => clearTimeout(i) }, [onboarded, flow, stack.length, say, t])
  // un vœu chiffré : on propose une fois de compter, et rien ne compte sans un oui
  const wm = mainWish(st), but = wm && !wm.goal && !st.asked.includes('goal:' + wm.id) ? goalOf(wm.text) : null
  useEffect(() => { if (!onboarded || flow || stack.length || !but || !wm || toast || /* sur la prairie, le bocal est déjà là */ tab !== 'pom') return; const i = setTimeout(() => { set((s) => ({ asked: [...s.asked, 'goal:' + wm.id] })); say(t.wish.goal(amount(but.n, but.unit, lang)) + (lang === 'fr' ? '\u00a0?' : '?'), () => { patchWish(wm.id, { goal: { ...but, at: 0, on: true } }); open({ k: 'wish', id: wm.id }) }, t.yes, true) }, 4500); return () => clearTimeout(i) }, [onboarded, flow, stack.length, wm?.id, !!but, !!toast, tab]) // eslint-disable-line
  const wishes = orderWishes(st.wishes, mainWish(st)?.id), p = puff(st), busy = !!flow || !onboarded, view = useStage((s) => s.view)
  const pile = stack.filter((x) => !x.out).length
  // glisser vers le haut ou le bas change d'étage
  const drag = useRef<{ x: number; y: number } | null>(null); const down = (e: React.PointerEvent) => { drag.current = busy || pile ? null : { x: e.clientX, y: e.clientY } }, up = (e: React.PointerEvent) => { const a = drag.current; drag.current = null; if (!a || tab === 'ciel') return; const dy = e.clientY - a.y, dx = e.clientX - a.x; if (Math.abs(dy) < 70 || Math.abs(dx) > Math.abs(dy) * 0.7) return; const o: Tab[] = ['terre', 'pom', 'ciel'], i = o.indexOf(tab) + (dy > 0 ? 1 : -1); if (o[i]) { buzz('light'); setTab(o[i]) } }
  return (
    <NavCtx.Provider value={nav}>
      <div className="app" onPointerDown={down} onPointerUp={up} onScroll={(e) => { if (e.target === e.currentTarget) e.currentTarget.scrollTop = 0 }}>
        <World ref={world} calme={pile > 0} pret={pret} part={sky} wishes={wishes} proofs={p.list} size={p.size} label="Pom" onPom={() => { world.current?.poke(); pop(440 + Math.random() * 160); buzz('light'); setTickle((x) => x + 1) }} onPlant={(i) => { if (get().wishes.length > i) { if (i === focusNow()) open({ k: 'wish', id: wishes[i].id }); else stage({ focus: i }) } }} onPick={(x) => { if (x && !flow) open({ k: 'read', id: x.id }) }} />
        {!pret && <b aria-hidden className="eveil" />}
        {pret && onboarded && <main className="pointer-events-none absolute inset-0" inert={busy || pile > 0}>
          <Level on={!flow && tab === 'terre' && view === 'terre'} label={t.nav.terre} from={40}><Terre part={sky} /></Level><Level on={!flow && tab === 'pom' && view === 'pom'} label={t.nav.pom} from={30}><Home key={day} part={part} light={light} tickle={tickle} /></Level><Level on={!flow && tab === 'ciel' && view === 'ciel'} label={t.nav.ciel} from={-40}><Ciel part={sky} /></Level>
        </main>}
        {pret && onboarded && <Barre tab={tab} setTab={setTab} busy={busy || pile > 0} away={!!flow} light={light} />}
        <div className="absolute inset-0 z-30" style={{ pointerEvents: busy ? 'auto' : 'none' }} inert={pile > 0}>
          {!pret ? null : !onboarded ? <Welcome light={light} onDone={() => { set({ onboarded: true }); setTab('pom') }} /> : flow?.k === 'wish' ? <NewWish light={light} /> : flow?.k === 'minute' ? <Minute light={light} short={flow.short} /> : flow?.k === 'night' ? <Night again={flow.again} only={flow.only} /> : flow?.k === 'doubt' ? <Doubt light={light} /> : flow?.k === 'ring' ? <Ring /> : flow?.k === 'seen' ? <Seen light={light} /> : flow?.k === 'did' ? <Did /> : flow?.k === 'plant' ? <Plant text={flow.text} theme={flow.theme} topic={flow.topic} light={light} /> : null}
        </div>
        <Lettres />
        {stack.map(({ id, o, out }, i) => <Sort.Provider key={id} value={!!out}><div className="absolute inset-0 z-40" inert={out || stack.some((x, k) => k > i && !x.out)} style={out ? { pointerEvents: 'none' } : undefined}><Sheets o={o} /></div></Sort.Provider>)}
        <div aria-live="polite" role="status" className="pointer-events-none absolute inset-x-0 z-50 flex justify-center px-5" style={toast?.haut || stack.length > 0 ? { top: 'calc(var(--st) + 9px)' } : { bottom: 'calc(max(var(--sb), 16px) + 78px)' }}>{toast && <div key={toast.id} className="rise pointer-events-auto flex min-h-12 items-center gap-3 rounded-full bg-[#2b1d3f] py-2 pr-2 pl-5 text-[.9375rem] leading-tight font-bold text-white shadow-xl"><span className={toast.undo ? '' : 'pr-3'}>{toast.msg}</span>{toast.undo && <button type="button" onClick={tap(() => { toast.undo!(); setToast(null) }, 'light')} className="press min-h-9 rounded-full bg-white/16 px-4 font-extrabold whitespace-nowrap text-[#ffd76a]">{toast.label ?? t.undo}</button>}</div>}</div>
        <div className="debout nuit"><Pose n="wave" className="h-[62%]" /><p className="dire max-w-[17rem]">{t.turn}</p></div>
      </div>
    </NavCtx.Provider>
  )
}
import { stageNow } from './ui/stage'
const focusNow = () => stageNow().focus
/** La barre flottante, et le bouton rond qui ajoute : une preuve, un doute, une peur, un vœu. */
function Barre({ tab, setTab, busy, away, light }: { tab: Tab; setTab: (t: Tab) => void; busy: boolean; away: boolean; light: boolean }) {
  const t = useT(), nav = useNav(); const [open, setOpen] = useState(false); const st = useStore((s) => s); useEffect(() => { if (busy) setOpen(false) }, [busy]); const tabs: [Tab, typeof Sky][] = [['terre', Leafy], ['pom', Frimousse], ['ciel', Sky]]; const night = light; useBord({ voile: open ? 0.3 : 0 })
  const L: [string, typeof Sky, () => void][] = [[t.ciel.add, Sky, () => nav.open({ k: 'proof' })], [t.home.doubt, Cloud, () => nav.flow({ k: 'doubt' })], [t.ciel.fear, Wind, () => nav.open({ k: 'fear' })], [t.terre.add, Leafy, () => canPlant(st) ? nav.flow({ k: 'wish' }) : nav.open({ k: 'plus' })]]
  return <div inert={busy} className={`${night ? 'nuit' : 'jour'} absolute inset-0 z-20`} style={{ pointerEvents: open ? 'auto' : 'none', transform: away ? 'translateY(150px)' : 'none', transition: 'transform .7s var(--out)' }}>
    {open && <button type="button" aria-label={t.close} className="fade absolute inset-0 bg-[#120d2a]/30" onClick={() => setOpen(false)} />}
    {open && <ul className="glass nacre dense !absolute right-5 z-10 w-[min(17.5rem,78%)] overflow-hidden rounded-[32px] p-2" style={{ bottom: 'calc(max(var(--sb), 14px) + 74px)', transformOrigin: '92% 104%', animation: 'pop .42s var(--spring) backwards' }}>{L.map(([l, Ic, f], i) => <li key={l} style={{ animation: `rise .45s ${0.05 + i * 0.035}s var(--out) backwards` }}><button type="button" onClick={tap(() => { setOpen(false); f() }, 'light')} className="press flex min-h-[54px] w-full items-center gap-3.5 rounded-[24px] px-4 text-left text-[1.0625rem] font-medium active:bg-ink/6"><Ic size={22} />{l}</button></li>)}</ul>}
    <div className="pointer-events-auto absolute inset-x-5 flex gap-2.5" style={{ bottom: 'calc(max(var(--sb), 14px) - 2px)', animation: 'barre .9s .5s var(--out) backwards' }}>
      <nav aria-label="Navigation" className="glass nacre flex min-w-0 flex-1 rounded-full p-1"><span aria-hidden className="absolute inset-y-1 left-1 rounded-full" style={{ width: 'calc((100% - 8px) / 3)', background: night ? 'rgba(255,255,255,.17)' : 'rgba(38,26,59,.085)', transform: `translateX(${tabs.findIndex(([x]) => x === tab) * 100}%)`, transition: 'transform .6s cubic-bezier(.3,1.3,.45,1)' }} />{tabs.map(([x, Ic]) => { const a = x === tab; return <button key={x} type="button" aria-current={a ? 'page' : undefined} onClick={tap(() => { setOpen(false); setTab(x) })} className="relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-1.5 transition-opacity duration-300" style={{ opacity: a ? 1 : 0.72 }}><Ic size={23} on={a} /><span className="max-w-full truncate px-1 text-[.6875rem] font-semibold tracking-[-.005em]">{t.nav[x]}</span></button> })}</nav>
      <button type="button" aria-label={t.more} aria-expanded={open} onClick={tap(() => setOpen(!open), 'light')} className="glass nacre press grid h-[60px] w-[60px] shrink-0 place-items-center rounded-full"><Plus size={24} className="transition-transform duration-300" style={{ transform: open ? 'rotate(45deg)' : 'none' }} /></button>
    </div>
  </div>
}
/** Un étage : son contenu arrive quand la caméra y est. */
function Level({ on: a, label, from, children }: { on: boolean; label: string; from: number; children: React.ReactNode }) { const [was, setWas] = useState(a); useEffect(() => { if (a) setWas(true) }, [a]); return <section aria-label={label} inert={!a} className="niveau absolute inset-0" style={{ '--vu': a ? 1 : 0, transform: a ? 'none' : `translateY(${from}px)`, transition: a ? '--vu .5s .38s ease, transform .75s .3s var(--out)' : '--vu .2s ease, transform .3s ease, visibility 0s .3s', visibility: a ? 'visible' : 'hidden' } as React.CSSProperties}>{(a || was) && children}</section> }
/** « Parler à quelqu'un », depuis les réglages. */
function Aide() { const t = useT(), nav = useNav(); return <Sos title={t.set.help} p={t.set.helpP} onBack={nav.close} /> }
function Sheets({ o }: { o: Over }) {
  switch (o.k) { case 'wish': return <WishSheet id={o.id} />; case 'arrived': return <ArrivedSheet id={o.id} />; case 'proof': return <ProofSheet q={o.q} />; case 'read': return <ReadSheet id={o.id} />; case 'book': return <BookSheet />; case 'fear': return <FearSheet text={o.text} />; case 'cloud': return <CloudSheet id={o.id} />; case 'ask': return <AskSheet ask={o.ask} />; case 'pick': return <PickSheet what={o.what} />; case 'you': return <YouSheet />; case 'pom': return <PomSheet />; case 'settings': return <Settings />; case 'pebble': return <PebbleSheet />; case 'wipe': return <WipeSheet />; case 'plus': return <Paywall />; case 'share': return <ShareSheet what={o.what} id={o.id} />; case 'record': return <RecordSheet />; case 'topic': return <TopicSheet id={o.id} />; case 'when': return <WhenSheet />; case 'clin': return <ClinSheet />; case 'soir': return <SoirSheet />; case 'legal': return <LegalSheet what={o.what} />; case 'help': return <Aide /> }
}
