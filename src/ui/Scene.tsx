// Le moment de la journée : il décide du décor et de ce que Pom propose.
import { useEffect, useState } from 'react'
import { partOfDay } from '../lib/growth.js'
import { hour } from '../lib/clock'
export type Part = 'morning' | 'day' | 'evening' | 'night'
export function usePart(): Part { const [p, set] = useState<Part>(() => partOfDay(hour())); useEffect(() => { const f = () => set(partOfDay(hour())); const i = setInterval(f, 60000); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, []); return p }
