// Le geste de Pom : souffler pour de vrai. Micro (rien n'est enregistré), ou doigt maintenu sur Pom.
import { useCallback, useEffect, useRef, useState } from 'react'
import { listenBreath, micPossible } from '../lib/mic'
import { buzz } from '../lib/native'
import { chime, windSet, windStart, windStop } from '../lib/sfx'
import { Pom, reduced, type Mood, type PomHandle } from '../ui/Pom'
import { Seeds, type SeedsHandle } from '../ui/Seeds'
import { Scene, type Part } from '../ui/Scene'
import { Btn, Round, useFocusTitle, useT } from '../ui/kit'
import { Back, Mic, X } from '../ui/Icons'

export function Blow({ part, text, daily, onGone, onDone, onClose, back }: { part: Part; text: string; daily?: boolean; onGone?: () => void; onDone: () => void; onClose?: () => void; back?: boolean }) {
  const t = useT(); const title = useFocusTitle<HTMLHeadingElement>(); const pom = useRef<PomHandle>(null), seeds = useRef<SeedsHandle>(null)
  const [mic, setMic] = useState<'ask' | 'wait' | 'on' | 'no'>(micPossible() ? 'ask' : 'no'); const [p, setP] = useState(0); const [lv, setLv] = useState(0); const [gone, setGone] = useState(false); const [ready, setReady] = useState(false)
  const L = useRef({ mic: 0, hold: false, auto: 0, p: 0, gone: false, acc: 0, hap: 0 }); const stop = useRef<(() => void) | null>(null); const alive = useRef(true)
  const start = useCallback(async () => { setMic('wait'); try { const s = await listenBreath((v) => { L.current.mic = v }); if (!alive.current) { s(); return } stop.current = s; setMic('on') } catch { setMic('no') } }, [])
  useEffect(() => { alive.current = true; if (micPossible()) void navigator.permissions?.query({ name: 'microphone' as PermissionName }).then((r) => { if (r.state === 'granted' && alive.current) void start(); if (r.state === 'denied') setMic('no') }).catch(() => {}); return () => { alive.current = false; stop.current?.(); windStop() } }, [start])
  useEffect(() => {
    let raf = 0, last = performance.now()
    const f = (now: number) => {
      raf = requestAnimationFrame(f); const dt = Math.min(0.05, (now - last) / 1000); last = now; const s = L.current; if (s.gone) return
      if (s.auto > 0) s.auto -= dt
      const v = Math.max(s.mic, s.hold || s.auto > 0 ? 0.85 : 0); setLv((o) => (Math.abs(o - v) > 0.02 ? v : o)); windSet(v)
      if (v > 0.05) {
        windStart(); s.p = Math.min(1, s.p + (v * dt) / 1.3); setP(s.p); s.acc += v * dt * 46; s.hap += dt; if (s.hap > 0.11) { s.hap = 0; buzz('light') }
        const b = pom.current?.box(); if (b && s.acc >= 1) { seeds.current?.burst(b, Math.floor(s.acc), 0.7 + v * 0.7); s.acc %= 1 }
      }
      if (s.p >= 1) { s.gone = true; s.hold = false; setLv(0); setGone(true); windSet(0); windStop(); stop.current?.(); buzz('success'); chime(); const b = pom.current?.box(); if (b) { seeds.current?.wish(b); seeds.current?.burst(b, 14, 1.2) } onGone?.(); setTimeout(() => alive.current && setReady(true), 1500) }
    }
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf)
  }, []) // eslint-disable-line
  const mood: Mood = gone ? (ready ? 'happy' : 'wow') : lv > 0.05 ? 'squeeze' : 'calm'; const light = part === 'night' || part === 'evening'; const words = text.split(/\s+/)
  const down = (e: React.PointerEvent) => { (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); L.current.hold = true }; const up = () => { L.current.hold = false }
  return (
    <div className="absolute inset-0 overflow-hidden" role="dialog" aria-modal="true" aria-label={daily ? t.blow.titleDaily : t.blow.title}>
      <Scene part={part} className="absolute inset-0" y={62} />
      <div className={`absolute inset-x-0 top-0 z-10 flex flex-col items-center px-6 text-center ${light ? 'text-white' : 'text-[#2b1d3f]'}`} style={{ paddingTop: 'calc(var(--st) + 14px)' }}>
        <div className="flex h-11 w-full items-center justify-between">{onClose && !gone ? <Round label={back ? t.back : t.close} glass onClick={onClose} className="text-ink">{back ? <Back /> : <X size={20} />}</Round> : <span className="w-11" />}<span className="w-11" /></div>
        <h1 ref={title} tabIndex={-1} className="mt-1 text-[1.0625rem] font-extrabold opacity-90">{gone ? (daily ? t.blow.goneDaily : t.blow.gone) : daily ? t.blow.titleDaily : t.blow.title}</h1>
        <p className="story mt-3 text-[1.75rem] leading-[1.18]" aria-label={text}>
          {words.map((w, i) => { const k = Math.max(0, Math.min(1, (p * 1.35 - (i / words.length) * 0.6) / 0.6)); const r = reduced(); return <span key={i} aria-hidden className="inline-block whitespace-pre" style={{ opacity: 1 - k, transform: r ? undefined : `translate(${-k * k * (50 + (i % 3) * 26)}px, ${-k * k * (34 + (i % 4) * 14)}px) rotate(${-k * (i % 2 ? 9 : -6)}deg)`, filter: r || k === 0 ? undefined : `blur(${k * 5}px)` }}>{w + (i < words.length - 1 ? ' ' : '')}</span> })}
        </p>
        {gone && <p className="rise -mt-6 text-[1.375rem] font-extrabold" style={{ animationDelay: '.5s' }}>{daily ? '' : t.blow.goneSub}</p>}
      </div>
      <button type="button" aria-label={t.blow.holdBtn} disabled={gone} onPointerDown={down} onPointerUp={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()} onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); L.current.hold = true } }} onKeyUp={up} onClick={(e) => { if (e.detail === 0 && !L.current.hold) L.current.auto = 1.7 }} className="absolute left-1/2 z-[5] w-[min(94%,400px)] -translate-x-1/2 rounded-full" style={{ bottom: 'max(21%, 176px)', touchAction: 'none' }}>
        {lv > 0.05 && !reduced() && <span aria-hidden className="absolute top-[12%] left-[16%] h-[62%] w-[68%] rounded-full border-2 border-white/70" style={{ animation: 'ring .9s ease-out infinite' }} />}
        <Pom ref={pom} mood={mood} puff={1} gone={p} wind={lv} shadow night={part === 'night'} className="w-full" />
      </button>
      <Seeds ref={seeds} ambient={0.25} />
      <div className="absolute inset-x-0 bottom-0 z-10 px-5" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 6px)' }}>
        {gone ? <div className={ready ? 'rise' : 'invisible'}><Btn onClick={onDone}>{t.cont}</Btn></div>
          : <div className="glass rounded-[28px] p-4 text-center">
            {mic === 'on' ? <><p className="text-[1.0625rem] leading-snug font-extrabold text-balance">{p > 0.05 ? t.blow.keep : t.blow.near}</p><div aria-hidden className="mx-auto mt-3 h-2 w-40 overflow-hidden rounded-full bg-fill"><div className="h-full rounded-full bg-sun" style={{ width: `${p * 100}%`, transition: 'width .12s linear' }} /></div><p className="mt-2.5 text-[.875rem] font-semibold text-ink2">{t.blow.hold}</p></>
              : mic === 'no' ? <p className="py-1 text-[1rem] leading-snug font-bold text-balance">{micPossible() ? t.blow.denied : t.blow.holdOnly}</p>
                : <><Btn onClick={() => void start()} disabled={mic === 'wait'}><Mic size={20} />{t.blow.allow}</Btn><p className="mt-2.5 text-[.8125rem] leading-snug font-semibold text-ink2 text-balance">{t.blow.why}</p><p className="mt-1.5 text-[.8125rem] font-bold">{t.blow.hold}</p></>}
          </div>}
      </div>
    </div>
  )
}
