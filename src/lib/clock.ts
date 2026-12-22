// L'heure de l'appli. ?jour=2026-12-24&heure=21 permet de voir un autre moment (démonstration, captures).
const q = () => (typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search))
const shift = (() => { const j = q().get('jour'), h = q().get('heure'); if (!j && !h) return 0; const n = new Date(), d = j ? new Date(j + 'T12:00:00') : new Date(n); const [hh, mm] = (h ?? '').split(/[h:]/).map(Number); d.setHours(h ? hh || 0 : n.getHours(), h ? mm || 0 : n.getMinutes(), n.getSeconds()); return d.getTime() - n.getTime() })()
export const now = () => new Date(Date.now() + shift)
export const stamp = () => Date.now() + shift
export const hour = () => now().getHours()
