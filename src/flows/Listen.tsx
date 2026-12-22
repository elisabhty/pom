// L'écoute : les mots s'allument quand ils sont dits. On peut aussi fermer les yeux.
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { ambience, type Show } from '../voice/show'
import { set, useStore } from '../lib/store'
import { buzz } from '../lib/native'
import { stage } from '../ui/stage'
import { nb, Round, tap, useFocusTitle, useT } from '../ui/kit'
import { Lines, Next, Note, Pause, Play, X } from '../ui/Icons'
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
export function Listen({ show, label, why, art, photo, grow, onEnd, onExit, onSkip, own, voiced }: { show: Show; label: string; why?: string; art?: ReactNode; photo?: string | null; grow?: [number, number]; onEnd: () => void; onExit: () => void; onSkip?: () => void; own?: boolean; voiced?: boolean }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); useSyncExternalStore(show.sub, show.snap, show.snap); const cap = useStore((s) => s.captions), music = useStore((s) => s.music); const end = useRef(onEnd); end.current = onEnd
  const l = show.lines[Math.min(show.i, show.lines.length - 1)], over = show.state === 'end'; const pr = show.progress
  useEffect(() => { show.play() }, [show])
  useEffect(() => { if (over) { const i = setTimeout(() => end.current(), 350); return () => clearTimeout(i) } }, [over])
  useEffect(() => { const b = show.breath; stage({ breath: b, mood: 'breathe', ...(grow ? { puff: grow[0] + (grow[1] - grow[0]) * pr } : {}) }) })
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); if (show.state === 'pause') show.play(); else show.pause() } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f) }, [show])
  useEffect(() => { if (!('mediaSession' in navigator)) return; try { navigator.mediaSession.metadata = new MediaMetadata({ title: label, artist: 'Pom' }); navigator.mediaSession.setActionHandler('play', () => show.play()); navigator.mediaSession.setActionHandler('pause', () => show.pause()) } catch { /* pas partout */ } return () => { try { navigator.mediaSession.setActionHandler('play', null); navigator.mediaSession.setActionHandler('pause', null) } catch { /* idem */ } } }, [show, label])
  const w = l ? l.text.split(/\s+/).filter(Boolean) : [], paused = show.state === 'pause' && show.i >= 0, note = l?.kind === 'note', you = l?.kind === 'you'; const tag = you ? (own ? t.listen.yours : voiced || l.id ? null : t.listen.say) : note ? t.listen.note : null; const big = w.length <= 5 ? 'min(2.125rem, 42px)' : w.length <= 13 ? 'min(1.8125rem, 35px)' : 'min(1.5625rem, 30px)'
  return (
    <div className="absolute inset-0 text-white" role="dialog" aria-modal="true" aria-label={label}>
      {photo && <div aria-hidden className="fade absolute inset-0 overflow-hidden" style={{ maskImage: 'linear-gradient(180deg,#000 40%,transparent 78%)', WebkitMaskImage: 'linear-gradient(180deg,#000 40%,transparent 78%)' }}><img src={photo} alt="" className="h-full w-full object-cover" style={{ animation: 'zoomIn 80s linear both' }} /><div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(18,14,50,.62),rgba(18,14,50,.48))' }} /></div>}
      <header className="absolute inset-x-0 top-0 z-10 flex items-start gap-3 px-4" style={{ paddingTop: 'calc(var(--st) + 12px)' }}><Round label={t.listen.exit} onClick={onExit} className="!bg-white/18"><X size={20} /></Round><div className="min-w-0 flex-1 pt-0.5 text-center"><h1 ref={h} tabIndex={-1} className="truncate text-[1.0625rem] font-extrabold">{label}</h1>{why && <p className="mx-auto text-[.8125rem] leading-snug font-bold opacity-80 text-balance">{why}</p>}</div>{onSkip ? <Round label={t.listen.skip} onClick={onSkip} className="!bg-white/18"><Next size={19} /></Round> : <span className="w-11" />}</header>
      {art && <div className="absolute inset-x-0 flex justify-center" style={{ top: 'max(13%, calc(var(--st) + 72px))' }}>{art}</div>}
      <button type="button" tabIndex={-1} aria-hidden onClick={tap(() => (paused ? show.play() : show.pause()))} className="absolute inset-x-0 top-[12%] bottom-[24%]" />
      <div className="pointer-events-none absolute inset-x-0 flex flex-col items-center justify-center px-7 text-center" style={art ? { top: '45%', height: '34%' } : { top: '15%', height: '34%' }}>
        {l && (cap || note) && !(l.name && !show.clip) && <div key={show.i} className={note ? 'paper' : ''} style={note ? undefined : { animation: 'lineIn .7s var(--out) both' }}>
          <p className="story leading-[1.2]" style={{ fontSize: note ? 'min(1.5rem, 32px)' : big, color: you ? '#ffdc86' : undefined, textShadow: note ? undefined : '0 1px 18px rgba(16,12,46,.55)' }} aria-hidden>{w.map((x, i) => { const on = show.gap || show.t >= (show.words[i] ?? 0); return <span key={i} style={{ opacity: on ? 1 : note ? 0.18 : 0.26, transition: 'opacity .35s ease' }}>{nb(x)}{i < w.length - 1 ? ' ' : ''}</span> })}</p>
        </div>}
        {tag && <p className="rise mt-4 rounded-full bg-white/18 px-4 py-1.5 text-[.875rem] font-extrabold" style={{ animationDelay: '.25s' }}>{tag}</p>}
        {show.state === 'wait' && show.i >= 0 && !show.clip && <p className="fade mt-4 text-[.875rem] font-bold opacity-0" style={{ animationDelay: '1.2s', opacity: 0.75 }}>{t.listen.making}</p>}
        <p className="sr-only" aria-live="polite">{l?.text}</p>
      </div>
      <footer className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center gap-7 px-6" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 12px)' }}>
        <Round label={t.text} onClick={() => set({ captions: !cap })} className={cap ? '!bg-white/22' : '!bg-white/8 opacity-70'}><Lines size={21} /></Round>
        <button type="button" aria-label={paused ? t.play : t.pause} onClick={tap(() => { buzz('light'); if (paused) show.play(); else show.pause() })} className="press relative grid h-[76px] w-[76px] place-items-center rounded-full"><svg aria-hidden viewBox="0 0 76 76" className="absolute inset-0 -rotate-90"><circle cx="38" cy="38" r="35" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.26)" strokeWidth="4" /><circle cx="38" cy="38" r="35" fill="none" stroke="#ffc531" strokeWidth="4" strokeLinecap="round" strokeDasharray={220} strokeDashoffset={220 * (1 - pr)} style={{ transition: 'stroke-dashoffset .3s linear' }} /></svg><span className="relative">{paused ? <Play size={32} /> : <Pause size={32} />}</span></button>
        <Round label={t.music} onClick={() => { set({ music: !music }); show.o.music = !music; ambience(music ? 'off' : (show.o.amb ?? null)) }} className={music ? '!bg-white/22' : '!bg-white/8 opacity-70'}><Note size={21} on={music} /></Round>
      </footer>
    </div>
  )
}
