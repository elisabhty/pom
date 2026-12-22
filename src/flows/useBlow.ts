// Souffler pour de vrai : le micro (rien n'est enregistré), ou le doigt maintenu. La houppe de Pom part au rythme du souffle.
import { useCallback, useEffect, useRef, useState } from 'react'
import { listenBreath, micPossible } from '../lib/mic'
import { buzz } from '../lib/native'
import { chime, windSet, windStart, windStop } from '../lib/sfx'
import { stage } from '../ui/stage'
import { useNav } from '../ui/kit'
export function useBlow(active: boolean, onGone: () => void) {
  const nav = useNav(); const [mic, setMic] = useState<'ask' | 'wait' | 'on' | 'no'>(micPossible() ? 'ask' : 'no'); const [p, setP] = useState(0); const [lv, setLv] = useState(0); const [gone, setGone] = useState(false)
  const L = useRef({ mic: 0, hold: false, auto: 0, p: 0, gone: false, acc: 0, hap: 0 }); const stop = useRef<(() => void) | null>(null); const alive = useRef(true); const cb = useRef(onGone); cb.current = onGone
  const start = useCallback(async () => { setMic('wait'); try { const s = await listenBreath((v) => { L.current.mic = v }); if (!alive.current || L.current.gone) { s(); return } stop.current = s; setMic('on') } catch { setMic('no') } }, [])
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop.current?.(); windStop(); stage({ wind: 0 }) } }, [])
  useEffect(() => { if (active && micPossible()) void navigator.permissions?.query({ name: 'microphone' as PermissionName }).then((r) => { if (!alive.current) return; if (r.state === 'granted') void start(); if (r.state === 'denied') setMic('no') }).catch(() => {}) }, [active, start])
  useEffect(() => {
    if (!active) return; let raf = 0, last = performance.now()
    const f = (now: number) => {
      raf = requestAnimationFrame(f); const dt = Math.min(0.12, (now - last) / 1000); last = now; const s = L.current; if (s.gone) return; if (s.auto > 0) s.auto -= dt
      const v = Math.max(s.mic, s.hold || s.auto > 0 ? 0.85 : 0); setLv((o) => (Math.abs(o - v) > 0.02 ? v : o)); windSet(v); stage({ wind: v, mood: v > 0.05 ? 'squeeze' : 'calm' })
      if (v > 0.05) { windStart(); s.p = Math.min(1, s.p + (v * dt) / 1.35); setP(s.p); stage({ gone: s.p }); s.acc += v * dt * 46; s.hap += dt; if (s.hap > 0.11) { s.hap = 0; buzz('light') } if (s.acc >= 1) { nav.world.current?.burst(Math.floor(s.acc), 0.7 + v * 0.7); s.acc %= 1 } }
      if (s.p >= 1) { s.gone = true; s.hold = false; setLv(0); setGone(true); windSet(0); windStop(); stop.current?.(); stage({ wind: 0, mood: 'wow' }); buzz('success'); chime(); nav.world.current?.wish(); nav.world.current?.burst(16, 1.2); cb.current() }
    }
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf)
  }, [active, nav.world])
  // VoiceOver et le clavier : un seul geste suffit. Au doigt : garder, ou tapoter, chaque petit coup est un petit souffle.
  const bas = useRef({ t: 0, vo: false })
  const hold = { onPointerDown: (e: React.PointerEvent) => { bas.current = { t: performance.now(), vo: e.width === 0 && e.height === 0 }; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); L.current.hold = true }, onPointerUp: () => { L.current.hold = false }, onPointerCancel: () => { L.current.hold = false }, onContextMenu: (e: React.MouseEvent) => e.preventDefault(), onKeyDown: (e: React.KeyboardEvent) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); L.current.hold = true } }, onKeyUp: () => { L.current.hold = false }, onClick: (e: React.MouseEvent) => { if (L.current.hold) return; if (e.detail === 0 || bas.current.vo) L.current.auto = 1.8; else if (performance.now() - bas.current.t < 260) L.current.auto = Math.max(L.current.auto, 0.5) } }
  /** Un seul geste, pour VoiceOver : Pom souffle jusqu'au bout. */
  const seul = () => { L.current.auto = 1.8 }
  return { mic, start, p, lv, gone, hold, seul }
}
