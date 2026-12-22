// La photo du vœu : réduite puis gardée sur le téléphone.
import { useEffect, useState } from 'react'
import { loadVoice, saveVoice } from './db'
const url = new Map<string, string>()
export function usePhoto(id: string | null) { const [u, set] = useState<string | null>(id ? (url.get(id) ?? null) : null); useEffect(() => { if (!id) { set(null); return } if (url.has(id)) { set(url.get(id)!); return } let on = true; void loadVoice('ph-' + id).then((b) => { if (!b || !on) return; const x = URL.createObjectURL(b); url.set(id, x); set(x) }); return () => { on = false } }, [id]); return u }
export async function keepPhoto(id: string, f: File) { const i = await createImageBitmap(f, { imageOrientation: 'from-image' }); const k = Math.min(1, 1400 / Math.max(i.width, i.height)); const c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height); const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.84)); if (!b) return; await saveVoice('ph-' + id, b); const old = url.get(id); if (old) URL.revokeObjectURL(old); url.delete(id) }
export const forgetPhoto = (id: string) => { const u = url.get(id); if (u) URL.revokeObjectURL(u); url.delete(id) }
