import { useEffect, useRef, useState } from 'react'
import { get, mainWish, useStore } from '../lib/store'
import { phraseOf, shareFile } from '../lib/native'
import { stageOf } from '../lib/growth.js'
import { Scene, type Part } from '../ui/Scene'
import { base, Btn, Pose, Sheet, tap, useFocusTitle, useNav, useT } from '../ui/kit'
import { Share } from '../ui/Icons'
import { Seeds, type SeedsHandle } from '../ui/Seeds'
const img = (u: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = base + u })
/** Image 1080 × 1920 pour les stories. */
async function paint(c: HTMLCanvasElement, text: string, night: boolean, by: string, stage: number | null) {
  const g = c.getContext('2d')!; c.width = 1080; c.height = 1920; const [bg, pom, pl] = await Promise.all([img(`art/${night ? 'night' : 'dawn'}.webp`), img('pom/wave.webp'), stage == null ? null : img(`art/plant${stage}.webp`)]); await document.fonts.load('500 80px "Newsreader Variable"').catch(() => {}); await document.fonts.load('800 44px "Nunito Variable"').catch(() => {})
  g.drawImage(bg, 0, 0, 1080, 1920); const ink = night ? '#fff' : '#2b1d3f'; g.fillStyle = ink; g.textAlign = 'center'; let fs = text.length > 80 ? 76 : text.length > 45 ? 90 : 106; let lines: string[] = []
  for (;;) { g.font = `500 ${fs}px ui-serif, "New York", "Newsreader Variable", Georgia, serif`; lines = []; let l = ''; for (const w of text.split(' ')) { const n = l ? l + ' ' + w : w; if (g.measureText(n).width > 880 && l) { lines.push(l); l = w } else l = n } lines.push(l); if (lines.length <= 5 || fs < 60) break; fs -= 6 }
  const lh = fs * 1.16; const top = 470 - (lines.length * lh) / 2 + fs * 0.8; lines.forEach((l, i) => g.fillText(l, 540, Math.max(250, top) + i * lh))
  const sh = (x: number, y: number, w: number) => { g.save(); g.filter = 'blur(16px)'; g.fillStyle = 'rgba(24,52,26,.4)'; g.beginPath(); g.ellipse(x, y, w, w * 0.16, 0, 0, 7); g.fill(); g.restore() }
  if (pl) { sh(250, 1560, 120); g.drawImage(pl, 250 - 165, 1560 - 560, 330, 571); sh(640, 1590, 190); g.drawImage(pom, 640 - 400, 1590 - 740, 800, 800) } else { sh(540, 1590, 220); g.drawImage(pom, 540 - 450, 1590 - 836, 900, 900) }
  g.font = '800 42px ui-rounded, "SF Pro Rounded", "Nunito Variable", sans-serif'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(20,40,20,.45)'; g.shadowBlur = 14; g.fillText(by, 540, 1770); g.shadowBlur = 0
}
export function ShareSheet({ what, id }: { what: 'wish' | 'phrase'; id?: string }) {
  const t = useT(), nav = useNav(); const c = useRef<HTMLCanvasElement>(null); const st = useStore((s) => s); const [night, setN] = useState(false); const w = id ? st.wishes.find((x) => x.id === id) : mainWish(st); const text = what === 'wish' ? (w?.text ?? '') : phraseOf(st); const [ok, setOk] = useState(false)
  useEffect(() => { let on = true; setOk(false); void paint(c.current!, text, night, t.shareCard.by, what === 'wish' && w ? (w.arrived ? 4 : stageOf(w.days)) : null).then(() => on && setOk(true)); return () => { on = false } }, [text, night, t, what, w])
  const send = () => c.current?.toBlob((b) => b && void shareFile('pom.png', b, 'Pom'), 'image/png')
  return <Sheet title={t.shareCard.t} sub={t.shareCard.sub} onClose={nav.close} foot={<Btn disabled={!ok} onClick={send}><Share size={20} />{t.shareCard.save}</Btn>}><canvas ref={c} role="img" aria-label={text} className="mx-auto mt-2 block aspect-[9/16] h-[min(54vh,470px)] rounded-[26px] shadow-(--shadow)" /><div className="mt-4 flex justify-center gap-3 pb-1">{[false, true].map((x) => <button key={String(x)} type="button" aria-pressed={night === x} aria-label={x ? t.onb.evening : t.onb.morning} onClick={tap(() => setN(x))} className="press h-12 w-12 overflow-hidden rounded-full" style={{ boxShadow: night === x ? '0 0 0 3px var(--ground), 0 0 0 6px #ffc531' : 'none' }}><img src={`${base}art/${x ? 'night' : 'dawn'}.webp`} alt="" className="h-full w-full object-cover" /></button>)}</div></Sheet>
}
export function DoneScreen({ part }: { part: Part }) {
  const t = useT(), nav = useNav(); const h = useFocusTitle<HTMLHeadingElement>(); const s = useRef<SeedsHandle>(null), b = useRef<HTMLDivElement>(null); const w = mainWish(get()); const light = part === 'night' || part === 'evening'
  useEffect(() => { const i = setTimeout(() => { const r = b.current?.getBoundingClientRect(); if (r) s.current?.burst(r, 34, 1) }, 350); return () => clearTimeout(i) }, [])
  return <div className="fade absolute inset-0 flex flex-col overflow-hidden" role="dialog" aria-modal="true" aria-label={t.today.allDone}><Scene part={part} className="absolute inset-0" y={78} /><div className={`relative px-7 text-center ${light ? 'text-white' : 'text-[#2b1d3f]'}`} style={{ paddingTop: 'calc(var(--st) + 64px)' }}><h1 ref={h} tabIndex={-1} className="h1 rise">{t.today.allDone}</h1><p className="rise mt-2 text-[1.125rem] leading-snug font-bold text-balance" style={{ animationDelay: '.12s' }}>{t.today.allDoneSub}</p></div><div ref={b} className="absolute bottom-[17%] left-1/2 aspect-square w-[min(104%,440px)] -translate-x-1/2"><Pose n="joy" className="pop h-full w-full" />{w && <img src={`${base}art/plant${stageOf(w.days)}.webp`} alt="" className="absolute bottom-[4%] left-[2%] h-[34%]" style={{ animation: 'growIn .9s .5s var(--spring) both', transformOrigin: '50% 100%' }} />}</div><Seeds ref={s} ambient={0.6} /><div className="absolute inset-x-0 bottom-0 px-5" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 8px)' }}><Btn onClick={nav.close}>{t.cont}</Btn></div></div>
}
