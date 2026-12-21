import { useEffect, useMemo, useRef, useState } from 'react'
import type { Theme } from '../data/content'
import { complete, get, mainWish, set, useStore } from '../lib/store'
import { loadVoice } from '../lib/db'
import { momentTrack, Player, storyTrack, type Track } from '../lib/player'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'

import { Scene, type Part } from '../ui/Scene'
import { Btn, Pose, Round, tap, useFocusTitle, useNav, useT } from '../ui/kit'
import { Lines, Note, Pause, Play, Skip10, X } from '../ui/Icons'
const mm = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
export function PlayerScreen({ theme, story, part }: { theme?: Theme; story?: string; part: Part }) {
  const t = useT(), nav = useNav(); const h = useFocusTitle<HTMLHeadingElement>(); const st = useStore((s) => s); const w = mainWish(st); const th = theme ?? w?.theme ?? st.themes[0] ?? 'self'; const sto = story ? st.stories.find((x) => x.id === story) : null
  const [track, setTrack] = useState<Track | null>(null); const pl = useRef<Player | null>(null); const [, force] = useState(0); const url = useRef<string | null>(null); const counted = useRef(false)
  useEffect(() => { let dead = false; void (async () => {
    let tr: Track; if (sto) tr = storyTrack(sto.lines, sto.audio, sto.marks, sto.dur); else { const s = get(), m = mainWish(s); const b = m?.voice ? await loadVoice(m.id) : null; if (b) url.current = URL.createObjectURL(b); tr = momentTrack(s.lang, th, m?.text ?? '', b && m?.voice ? { url: url.current!, dur: m.voice } : null) }
    if (dead) return; setTrack(tr); const p = new Player(tr, () => force((x) => x + 1)); pl.current = p; p.play()
  })(); return () => { dead = true; pl.current?.stop(); if (url.current) URL.revokeObjectURL(url.current) } }, []) // eslint-disable-line
  const p = pl.current; const pos = p?.t ?? 0, dur = track?.dur ?? 1, playing = !!p?.playing, ended = !!p?.ended
  // écouté : à la fin, ou presque
  useEffect(() => { if (!counted.current && track && pos > track.dur * 0.88) { counted.current = true; if (!sto) set((s) => ({ heard: { ...s.heard, [th]: (s.heard[th] ?? 0) + 1 } })) } }, [pos, track, th, sto])
  useEffect(() => { if (ended) { buzz('success'); chime([587.33, 880, 1174.66]) } }, [ended])
  const i = useMemo(() => { if (!track) return -1; let k = -1; track.lines.forEach((l, j) => { if (pos >= l.at) k = j }); return k }, [track, pos]); const cur = track?.lines[i], nxt = track?.lines[i + 1]
  // Pom respire avec la voix pendant l'introduction, puis tranquillement
  const br = useMemo(() => { const b = track?.breath.findIndex(([a, z]) => pos >= a && pos < z) ?? -1; if (track && b >= 0) { const [a, z] = track.breath[b]; const k = (pos - a) / (z - a), e = k * k * (3 - 2 * k); return b % 2 === 0 ? e : 1 - e } return 0.35 + 0.35 * Math.sin(pos * 1.05) }, [track, pos])
  const own = track?.own && pos >= track.own.at && pos < track.own.at + track.own.dur; const leave = () => { nav.close(); if (counted.current) setTimeout(() => complete('listen'), 280) }
  return (
    <div className="fade absolute inset-0 flex flex-col overflow-hidden text-white" role="dialog" aria-modal="true" aria-label={sto ? t.story.t : t.moments.names[th]}>
      <Scene part={part === 'night' ? 'night' : 'evening'} className="absolute inset-0" y={70} dim={0.34} />
      <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(22,18,62,.5) 0%,rgba(22,18,62,.15) 38%,rgba(22,18,62,.62) 100%)' }} />
      <header className="relative z-10 flex items-center justify-between px-4" style={{ paddingTop: 'calc(var(--st) + 12px)' }}><Round label={t.close} onClick={leave} className="!bg-white/18"><X size={20} /></Round><h1 ref={h} tabIndex={-1} className="min-w-0 truncate px-3 text-[1.0625rem] font-extrabold">{sto ? t.story.t : t.moments.names[th]}</h1><span className="w-11" /></header>
      {ended ? <div className="relative flex flex-1 flex-col items-center justify-center px-7 text-center"><Pose n="joy" className="pop h-[44%] max-h-80" /><h2 className="h1 rise">{t.player.end}</h2><p className="rise mt-2 text-[1.0625rem] leading-snug opacity-85 text-balance">{t.player.endSub}</p></div> : <>
        <div className="relative flex min-h-0 flex-[1.12] items-end justify-center"><div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 aspect-square h-[104%] rounded-full" style={{ background: 'radial-gradient(circle,rgba(255,226,170,.42),rgba(255,226,170,0) 66%)', transform: `translate(-50%,-50%) scale(${0.86 + br * 0.26})`, transition: 'transform .25s linear' }} /><Pose n="listen" className="relative h-[92%] max-h-[400px]" /></div>
        <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-7 text-center" aria-live="polite">
          {st.captions && cur && <p key={i} className="rise story text-[1.625rem] leading-[1.22]" style={{ color: cur.kind === 'you' ? '#ffd76a' : '#fff', textShadow: '0 1px 14px rgba(20,14,50,.5)' }}>{cur.text}</p>}
          {st.captions && !own && nxt && nxt.kind === 'pom' && cur?.kind !== 'you' && <p aria-hidden className="story mt-3 line-clamp-2 text-[1.0625rem] leading-[1.25] opacity-45">{nxt.text}</p>}
          {own && <p className="rise mt-3 rounded-full bg-white/16 px-4 py-1.5 text-[.9375rem] font-extrabold">{track!.own!.has ? t.player.you : t.player.say}</p>}
        </div></>}
      <div className="relative px-6 pt-3" style={{ paddingBottom: 'calc(max(var(--sb), 16px) + 10px)' }}>
        {ended ? <Btn onClick={leave}>{t.player.finish}</Btn> : <>
          <input type="range" min={0} max={dur} step={0.5} value={pos} aria-label={t.player.pos} aria-valuetext={`${mm(pos)} / ${mm(dur)}`} onChange={(e) => p?.seek(Number(e.target.value))} className="seek w-full" style={{ '--k': `${(pos / dur) * 100}%` } as React.CSSProperties} />
          <div className="mt-1 flex justify-between text-[.8125rem] font-bold tabular-nums opacity-80"><span>{mm(pos)}</span><span>-{mm(Math.max(0, dur - pos))}</span></div>
          <div className="mt-1.5 flex items-center justify-between"><Round label={t.player.music} onClick={() => { const v = !st.music; set({ music: v }); p?.music(v) }} className={st.music ? '!bg-white/22' : '!bg-transparent opacity-65'}><Note size={21} on={st.music} /></Round><button type="button" aria-label={t.player.back} onClick={tap(() => p?.seek(pos - 10))} className="press grid h-13 w-13 place-items-center"><Skip10 /></button><button type="button" aria-label={playing ? t.player.pause : t.player.play} onClick={tap(() => (playing ? p?.pause() : p?.play()), 'light')} className="press grid h-[74px] w-[74px] place-items-center rounded-full bg-sun text-sunink shadow-lg">{playing ? <Pause size={34} /> : <Play size={34} />}</button><button type="button" aria-label={t.player.fwd} onClick={tap(() => p?.seek(pos + 10))} className="press grid h-13 w-13 place-items-center"><Skip10 fwd /></button><Round label={t.player.text} onClick={() => set({ captions: !st.captions })} className={st.captions ? '!bg-white/22' : '!bg-transparent opacity-65'}><Lines size={21} /></Round></div>

        </>}
      </div>
    </div>
  )
}
