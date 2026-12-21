// La prairie, du petit matin à la nuit : deux images fondues et une teinte selon l'heure.
import { useEffect, useState } from 'react'
import { partOfDay } from '../lib/growth.js'
import { base } from './kit'
export type Part = 'morning' | 'day' | 'evening' | 'night'
const forced = () => new URLSearchParams(location.search).get('heure')
export const hourNow = () => { const f = forced(); return f ? Number(f) : new Date().getHours() }
export function usePart(): Part { const [p, set] = useState<Part>(() => partOfDay(hourNow())); useEffect(() => { const i = setInterval(() => set(partOfDay(hourNow())), 60000); return () => clearInterval(i) }, []); return p }
export function Scene({ part, className = '', y = 50, dim = 0 }: { part: Part; className?: string; y?: number; dim?: number }) {
  const st = { objectPosition: `50% ${y}%` }
  return (
    <div aria-hidden className={`overflow-hidden ${className}`}>
      <img src={`${base}art/dawn.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ ...st, filter: part === 'day' ? 'saturate(1.05) brightness(1.04)' : part === 'evening' ? 'saturate(1.12) brightness(.9)' : undefined }} />
      {part === 'day' && <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#5aa8ff 0%,#9fd0ff 34%,#dff0ff 50%,rgba(220,240,255,0) 62%)', mixBlendMode: 'multiply', opacity: .62 }} />}
      {part === 'day' && <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(130,190,255,.85) 0%,rgba(190,222,255,.7) 34%,rgba(240,248,255,.5) 50%,rgba(255,255,255,0) 60%)', mixBlendMode: 'color', opacity: .9 }} />}
      {part === 'evening' && <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#7a6fd0 0%,#e79bb0 40%,#ffb27a 54%,#b98a86 100%)', mixBlendMode: 'multiply', opacity: .6 }} />}
      <img src={`${base}art/night.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-opacity duration-1000" style={{ ...st, opacity: part === 'night' ? 1 : 0 }} />
      {part === 'evening' && <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(60,32,92,.62),rgba(60,32,92,0) 52%)' }} />}
      {dim > 0 && <div className="absolute inset-0 bg-[#14123a]" style={{ opacity: dim }} />}
    </div>
  )
}
