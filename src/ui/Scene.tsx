// Le moment de la journée : il décide de ce que Pom propose. Le décor le suit, sauf si la personne préfère rester dans la nuit.
import { useEffect, useState } from 'react'
import { partOfDay } from '../lib/growth.js'
import { myHour, useStore } from '../lib/store'
export type Part = 'morning' | 'day' | 'evening' | 'night'
export function usePart(): Part {
  const shift = useStore((s) => s.shift); const [, hit] = useState(0)
  useEffect(() => { const f = () => hit((x) => x + 1); const i = setInterval(f, 60000); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, [shift])
  return partOfDay(myHour())
}
export const sombre = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches
/** Le décor à l'écran. Un téléphone réglé en sombre n'a jamais d'écran clair sans l'avoir demandé. */
export const useSky = (part: Part): Part => { const d = useStore((s) => s.decor); return d === 'night' || (!d && sombre()) ? 'night' : part }
