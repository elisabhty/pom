// L'écoute : les mots s'allument quand ils sont dits. On peut aussi fermer les yeux.
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { ambience, type Show } from '../voice/show'
import { set, useStore } from '../lib/store'
import { buzz } from '../lib/native'
import { stage } from '../ui/stage'
import { nb, Round, tap, useFocusTitle, useSortie, useT } from '../ui/kit'
import { Lines, Next, Note, Pause, Play, X } from '../ui/Icons'
/** Une phrase de l'écoute : la précédente s'élève et s'efface pendant qu'elle arrive. */
const Ligne = ({ note, children }: { note: boolean; children: ReactNode }) => <div ref={useSortie<HTMLDivElement>()} className={note ? 'paper' : ''} style={note ? undefined : { animation: 'lineIn .8s var(--out) backwards', animationDelay: 'var(--apres, 0s)' }}>{children}</div>
export function Listen({ show, label, why, art, photo, grow, onEnd, onExit, onSkip, saut, own, voiced, discret }: { show: Show; label: string; why?: string; art?: ReactNode; photo?: string | null; grow?: [number, number]; onEnd: () => void; onExit: () => void; onSkip?: () => void; /** un bouton pour sauter ce qui précède la ligne n */ saut?: { to: number; label: string }; own?: boolean; voiced?: boolean; /** le titre est seulement lu par VoiceOver */ discret?: boolean }) {
  const t = useT(); const h = useFocusTitle<HTMLHeadingElement>(); useSyncExternalStore(show.sub, show.snap, show.snap); const cap = useStore((s) => s.captions), music = useStore((s) => s.music); const end = useRef(onEnd); end.current = onEnd
  const l = show.lines[Math.min(show.i, show.lines.length - 1)], over = show.state === 'end'; const pr = show.progress
  useEffect(() => { show.play() }, [show])
  useEffect(() => { if (over) { const i = setTimeout(() => end.current(), 350); return () => clearTimeout(i) } }, [over])
  useEffect(() => { const b = show.breath; stage({ breath: b, mood: 'breathe', ...(grow ? { puff: grow[0] + (grow[1] - grow[0]) * pr } : {}) }) })
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); if (show.state === 'pause') show.play(); else show.pause() } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f) }, [show])
  useEffect(() => { if (!('mediaSession' in navigator)) return; try { navigator.mediaSession.metadata = new MediaMetadata({ title: label, artist: 'Pom' }); navigator.mediaSession.setActionHandler('play', () => show.play()); navigator.mediaSession.setActionHandler('pause', () => show.pause()) } catch { /* pas partout */ } return () => { try { navigator.mediaSession.setActionHandler('play', null); navigator.mediaSession.setActionHandler('pause', null) } catch { /* idem */ } } }, [show, label])
  const w = l ? nb(l.text).split(' ').filter(Boolean) : [], paused = show.state === 'pause' && show.i >= 0, note = l?.kind === 'note', you = l?.kind === 'you'; const tag = you ? (own ? t.listen.yours : voiced || l.id ? null : t.listen.say) : note ? t.listen.note : null; const big = w.length <= 5 ? 'min(12cqw,3.3rem)' : w.length <= 13 ? 'min(9.4cqw,2.6rem)' : 'min(7.9cqw,2.2rem)'
  // les mots s'allument sur le minutage de la phrase d'origine : une espace insécable compte comme une coupe
  const at = (() => { const r: number[] = []; let k = 0; for (const x of w) { r.push(k); k += x.split(/\s+/).filter(Boolean).length } return r })()
  return (
    <div className="nuit absolute inset-0" role="dialog" aria-modal="true" aria-label={label}>
      {photo && <div aria-hidden className="fade absolute inset-0 overflow-hidden" style={{ maskImage: 'linear-gradient(180deg,#000 40%,transparent 78%)', WebkitMaskImage: 'linear-gradient(180deg,#000 40%,transparent 78%)' }}><img src={photo} alt="" className="h-full w-full object-cover" style={{ animation: 'zoomIn 80s linear both' }} /><div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(18,14,50,.62),rgba(18,14,50,.48))' }} /></div>}
      <header className="absolute inset-x-0 top-0 z-10 flex items-center gap-3 px-5" style={{ paddingTop: 'calc(var(--st) + 10px)' }}><Round glass label={t.listen.exit} onClick={onExit}><X size={19} /></Round><div className="min-w-0 flex-1 text-center"><h1 ref={h} tabIndex={-1} className={discret ? 'sr-only' : 'truncate text-[1.0625rem] font-semibold'}>{label}</h1>{why && <p className="mx-auto text-[.8125rem] leading-snug opacity-70 text-balance">{why}</p>}</div>{onSkip ? <Round glass label={t.listen.skip} onClick={onSkip}><Next size={17} /></Round> : <span className="w-[46px]" />}</header>
      {art && <div className="absolute inset-x-0 flex justify-center" style={{ top: 'max(12.5%, calc(var(--st) + 72px))' }}>{art}</div>}
      <button type="button" tabIndex={-1} aria-hidden onClick={tap(() => (paused ? show.play() : show.pause()))} className="absolute inset-x-0 top-[12%] bottom-[22%]" />
      <div className="pointer-events-none absolute inset-x-0 flex flex-col items-center justify-center px-6 text-center" style={art ? { top: '47%', height: '33%' } : { top: '13%', height: '34%' }}>
        {/* ce que la voix ne peut pas dire s'affiche toujours, même texte coupé */ l && (cap || note || show.clip?.mute) && !(l.name && !show.clip) && <Ligne key={show.i} note={note}>
          <p className={you || note ? 'mots leading-[1.14]' : 'dire !leading-[1.12]'} style={{ fontSize: note ? 'min(1.625rem, 34px)' : big, color: you ? '#ffdf94' : undefined, textShadow: note ? undefined : '0 1px 26px rgba(16,12,46,.6)' }} aria-hidden>{w.map((x, i) => { const on = show.gap || show.t >= (show.words[at[i]] ?? 0); return <span key={i} style={{ opacity: on ? 1 : note ? 0.42 : 0.56, transition: 'opacity .45s ease' }}>{x}{i < w.length - 1 ? ' ' : ''}</span> })}</p>
        </Ligne>}
        {tag && <p className="glass rise mt-5 rounded-full px-4 py-2 text-[.875rem] font-semibold" style={{ animationDelay: '.25s' }}>{tag}</p>}
        {show.state === 'wait' && show.i >= 0 && !show.clip && <p className="fade mt-4 text-[.875rem] opacity-0" style={{ animationDelay: '1.2s', opacity: 0.75 }}>{t.listen.making}</p>}
        <p className="sr-only" aria-live="assertive">{l && show.clip?.mute ? l.text : ''}</p>
      </div>
      <footer className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center" style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 12px)' }}>{saut && show.i >= 0 && show.i < saut.to && <button type="button" onClick={tap(() => show.jump(saut.to), 'light')} className="glass press rise mb-4 min-h-[48px] rounded-full px-6 text-[1.0625rem] font-semibold" style={{ animationDelay: '.8s' }}>{saut.label}</button>}<div className="glass flex items-center gap-1.5 rounded-full p-2">
        <button type="button" aria-label={t.text} aria-pressed={cap} onClick={tap(() => set({ captions: !cap }))} className="press grid h-[56px] w-[60px] place-items-center rounded-full" style={{ opacity: cap ? 1 : 0.45 }}><Lines size={22} /></button>
        <button type="button" aria-label={paused ? t.play : t.pause} onClick={tap(() => { buzz('light'); if (paused) show.play(); else show.pause() })} className="press relative grid h-[72px] w-[72px] place-items-center rounded-full text-[#261a3b]"><svg aria-hidden viewBox="0 0 76 76" className="absolute inset-0 -rotate-90"><circle cx="38" cy="38" r="30.5" fill="#fff8ec" /><circle cx="38" cy="38" r="35.6" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="3" /><circle cx="38" cy="38" r="35.6" fill="none" stroke="#ffc44d" strokeWidth="3" strokeLinecap="round" strokeDasharray={223.7} strokeDashoffset={223.7 * (1 - pr)} style={{ transition: 'stroke-dashoffset .3s linear' }} /></svg><span className="relative">{paused ? <Play size={27} className="ml-0.5" /> : <Pause size={27} />}</span></button>
        <button type="button" aria-label={t.music} aria-pressed={music} onClick={tap(() => { set({ music: !music }); show.o.music = !music; ambience(music ? 'off' : (show.o.amb ?? null)) })} className="press grid h-[56px] w-[60px] place-items-center rounded-full" style={{ opacity: music ? 1 : 0.45 }}><Note size={22} on={music} /></button>
      </div></footer>
    </div>
  )
}
