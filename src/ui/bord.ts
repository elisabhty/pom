// Safari prolonge la page sous sa barre d'état et sa barre d'outils avec la couleur du bord. On la lui donne : celle du décor, exactement.
import { useEffect, useId, useSyncExternalStore } from 'react'
type Couche = { haut?: string; bas?: string; voile?: number }
let l: [string, Couche][] = [], v = 0; const subs = new Set<() => void>(); const dit = () => { v++; subs.forEach((f) => f()) }
/** Un écran posé par-dessus le décor annonce ses propres bords, ou le voile qu'il ajoute. */
export function useBord(c: Couche) { const id = useId(); const { haut, bas, voile } = c; useEffect(() => { l = [...l.filter((x) => x[0] !== id), [id, { haut, bas, voile }]]; dit(); return () => { l = l.filter((x) => x[0] !== id); dit() } }, [id, haut, bas, voile]) }
const mele = (c: string, k: number) => (k > 0 ? `color-mix(in srgb, #120d2a ${Math.round(k * 100)}%, ${c})` : c)
export function useBords(haut: string, bas: string): [string, string] {
  useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => v, () => v)
  let h = haut, b = bas; for (const [, c] of l) { h = c.haut ?? mele(h, c.voile ?? 0); b = c.bas ?? mele(b, c.voile ?? 0) } return [h, b]
}
