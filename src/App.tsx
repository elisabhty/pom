import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useStore, get, set } from './lib/store'
import { startPlus } from './lib/plus'
import { planReminders } from './lib/native'
import { dayKey } from './lib/growth.js'
import { NavCtx, tap, useKeyboard, useT, type Over, type Tab } from './ui/kit'
import { usePart } from './ui/Scene'
import { Book, Ear, Leafy, Puff } from './ui/Icons'
import { Onboarding } from './screens/Onboarding'
import { Today } from './screens/Today'
import { Meadow } from './screens/Meadow'
import { Moments } from './screens/Moments'
import { Journal } from './screens/Journal'
import { Overlay } from './screens/Overlay'

export function App() {
  const onboarded = useStore((s) => s.onboarded), lang = useStore((s) => s.lang); const part = usePart(); const t = useT()
  const [tab, setTab] = useState<Tab>('today'); const [stack, setStack] = useState<{ id: number; o: Over }[]>([]); const [toast, setToast] = useState<{ msg: string; undo?: () => void; id: number } | null>(null); const n = useRef(0); const [seen, setSeen] = useState<Tab[]>(['today'])
  useKeyboard()
  useEffect(() => { document.documentElement.lang = lang; document.title = lang === 'fr' ? 'Pom, tes vœux qui poussent' : 'Pom, wishes that grow' }, [lang])
  // clair ou sombre : le réglage de l'iPhone
  useEffect(() => { const m = matchMedia('(prefers-color-scheme: dark)'); const f = () => { document.documentElement.dataset.dark = m.matches ? '1' : '0' }; f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  // taille du texte choisie dans iOS : 17 px par défaut pour « Corps »
  useEffect(() => { const f = () => { const p = document.createElement('p'); p.style.cssText = 'font:-apple-system-body;position:absolute;visibility:hidden'; document.body.append(p); const px = parseFloat(getComputedStyle(p).fontSize); p.remove(); const ios = /iPhone|iPad/.test(navigator.userAgent); document.documentElement.style.setProperty('--dt', ios && px ? String(Math.max(0.88, Math.min(2, px / 17))) : '1') }; f(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f) }, [])
  // un nouveau jour commence pendant que l'appli est ouverte
  const [day, setDay] = useState(dayKey()); useEffect(() => { const f = () => { setDay(dayKey()); if (!document.hidden) void planReminders() }; const i = setInterval(() => setDay(dayKey()), 30000); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, [])
  useEffect(() => { void startPlus() }, [])
  const open = useCallback((o: Over) => setStack((s) => [...s, { id: ++n.current, o }]), []); const close = useCallback(() => setStack((s) => s.slice(0, -1)), []); const swap = useCallback((o: Over) => setStack((s) => [...s.slice(0, -1), { id: ++n.current, o }]), [])
  const go = useCallback((x: Tab) => { setTab(x); setSeen((s) => (s.includes(x) ? s : [...s, x])) }, [])
  const say = useCallback((msg: string, undo?: () => void) => { const id = ++n.current; setToast({ msg, undo, id }); setTimeout(() => setToast((c) => (c?.id === id ? null : c)), undo ? 6000 : 2600) }, [])
  const nav = useMemo(() => ({ open, close, swap, tab: go, toast: say }), [open, close, swap, go, say])
  // liens profonds : pom://souffler, pom://ecouter, pom://voeu (widgets, rappels)
  useEffect(() => { const f = (u: string) => { if (!get().onboarded) return; const k = u.replace(/^pom:\/\//, '').replace(/^#/, '').split(/[/?]/)[0]; if (k === 'souffler') open({ k: 'blow' }); else if (k === 'ecouter') open({ k: 'player' }); else if (k === 'prairie') go('meadow') }; if (location.hash) f(location.hash); void import('@capacitor/app').then(({ App: A }) => A.addListener('appUrlOpen', (e) => f(e.url))).catch(() => {}) }, [open, go])
  const tabs: [Tab, typeof Puff][] = [['today', Puff], ['meadow', Leafy], ['moments', Ear], ['journal', Book]]
  const busy = stack.length > 0
  return (
    <NavCtx.Provider value={nav}>
      <div className="app bg-ground">
        {!onboarded ? <Onboarding part={part} onDone={() => { set({ onboarded: true }); go('today') }} /> : <>
          <main className="absolute inset-0 isolate z-0" inert={busy}>
            {seen.map((x) => <section key={x} aria-label={t.tabs[x]} className="absolute inset-0" style={{ visibility: x === tab ? 'visible' : 'hidden', opacity: x === tab ? 1 : 0, transition: 'opacity .22s ease' }}>
              {x === 'today' ? <Today key={day} part={part} active={x === tab && !busy} /> : x === 'meadow' ? <Meadow part={part} /> : x === 'moments' ? <Moments /> : <Journal />}
            </section>)}
          </main>
          <div aria-hidden className="tabfade absolute inset-x-0 bottom-0 z-10" style={{ height: 'calc(max(var(--sb), 16px) + 62px)' }} />
          <nav inert={busy} aria-label={lang === 'fr' ? 'Navigation' : 'Navigation'} className="glass absolute left-1/2 z-20 flex w-[calc(100%-32px)] max-w-[370px] -translate-x-1/2 rounded-full p-1.5" style={{ bottom: 'calc(max(var(--sb), 16px) - 2px)' }}>
            {tabs.map(([x, Ic]) => { const on = x === tab; return <button key={x} type="button" aria-current={on ? 'page' : undefined} onClick={tap(() => go(x))} className="relative flex min-w-0 flex-1 flex-col items-center gap-px rounded-full py-1.5 transition-colors" style={{ color: on ? 'var(--ink)' : 'var(--ink2)', background: on ? 'var(--fill)' : 'transparent' }}><Ic size={24} on={on} /><span className="max-w-full truncate px-1 text-[.6875rem] font-extrabold tracking-[-.01em]">{t.tabs[x]}</span></button> })}
          </nav>
        </>}
        {stack.map(({ id, o }, i) => <div key={id} className="absolute inset-0 z-30" inert={i < stack.length - 1}><Overlay o={o} part={part} /></div>)}
        <div aria-live="polite" role="status" className="pointer-events-none absolute inset-x-0 z-50 flex justify-center px-5" style={{ bottom: 'calc(max(var(--sb), 16px) + 78px)' }}>
          {toast && <div key={toast.id} className="rise pointer-events-auto flex min-h-12 items-center gap-3 rounded-full bg-[#2b1d3f] py-2 pr-2 pl-5 text-[.9375rem] font-bold text-white shadow-xl"><span className={toast.undo ? '' : 'pr-3'}>{toast.msg}</span>{toast.undo && <button type="button" onClick={tap(() => { toast.undo!(); setToast(null) }, 'light')} className="press min-h-9 rounded-full bg-white/16 px-4 font-extrabold text-[#ffd76a]">{t.undo}</button>}</div>}
        </div>
      </div>
    </NavCtx.Provider>
  )
}
