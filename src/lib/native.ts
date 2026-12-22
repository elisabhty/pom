import { Capacitor, registerPlugin } from '@capacitor/core'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Share } from '@capacitor/share'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { DICT } from './i18n'
import { BANK } from '../story/compose'
import { dayKey, pick, addDays, stageOf } from './growth.js'
import { get, mainWish, onChange, streak, today, today as jour, type State } from './store'

export const isNative = Capacitor.isNativePlatform()
interface PomBridge { sync(o: { json: string }): Promise<void>; openSettings(): Promise<void> }
const Bridge = registerPlugin<PomBridge>('PomBridge')

type H = 'tap' | 'light' | 'medium' | 'soft' | 'success' | 'warn'
export function buzz(k: H = 'tap') {
  if (!get().haptics || !isNative) return
  const p = k === 'success' ? Haptics.notification({ type: NotificationType.Success }) : k === 'warn' ? Haptics.notification({ type: NotificationType.Warning }) : k === 'tap' ? Haptics.selectionStart().then(() => Haptics.selectionChanged()).then(() => Haptics.selectionEnd()) : Haptics.impact({ style: k === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light })
  void p.catch(() => {})
}

/** L'heure de chaque moment du petit pas. « Tout de suite » et « Mon moment à moi » n'en ont pas. */
const QUAND: Partial<Record<string, [number, number]>> = { noon: [12, 30], home: [18, 30], bed: [22, 0] }
/** Rappels : quatorze jours d'avance, un par jour, avec un texte différent ; et celui du petit pas d'aujourd'hui, au moment choisi. */
export async function planReminders(st: State = get()): Promise<'ok' | 'denied' | 'web'> {
  if (!isNative) return 'web'
  const ids = Array.from({ length: 14 }, (_, i) => ({ id: 100 + i })); const d = st.days[jour()], h = st.when?.remind ? QUAND[st.when.k] : undefined, pas = h && d?.step && !d.done ? d.step.text : null
  await LocalNotifications.cancel({ notifications: [...ids, { id: 200 }] }).catch(() => {})
  if (!st.remind.on && !pas) return 'ok'
  const p = await LocalNotifications.requestPermissions(); if (p.display !== 'granted') return 'denied'
  if (pas) { const at = new Date(); at.setHours((h![0] + (st.shift ?? 0)) % 24, h![1], 0, 0); if (at.getTime() < Date.now()) at.setDate(at.getDate() + 1); if (at.getTime() - Date.now() < 16 * 36e5) await LocalNotifications.schedule({ notifications: [{ id: 200, title: DICT[st.lang].home.step, body: pas[0].toUpperCase() + pas.slice(1), schedule: { at, allowWhileIdle: true } }] }).catch(() => {}) }
  if (!st.remind.on) return 'ok'
  const texts = DICT[st.lang].notif(st.name); const today = dayKey(); const now = new Date()
  const list = ids.map(({ id }, i) => { const [y, m, d] = addDays(today, i).split('-').map(Number); const at = new Date(y, m - 1, d, st.remind.h, st.remind.m); const [title, body] = texts[pick(addDays(today, i), texts.length)]; return { id, title, body, schedule: { at, allowWhileIdle: true }, skip: at <= now || (i === 0 && !!st.days[today]?.blown) } })
  await LocalNotifications.schedule({ notifications: list.filter((x) => !x.skip).map(({ skip: _s, ...x }) => x) }).catch(() => {})
  return 'ok'
}
/** Deux jours avant la fin de l'essai. L'autorisation se demande ici, au moment où elle sert. */
export const remindTrialEnd = async (title: string, body: string) => { if (!isNative) return; const p = await LocalNotifications.requestPermissions().catch(() => null); if (p?.display !== 'granted') return; await LocalNotifications.schedule({ notifications: [{ id: 900, title, body, schedule: { at: new Date(Date.now() + 5 * 864e5) } }] }).catch(() => {}) }
export const openSettings = () => Bridge.openSettings().catch(() => {})

/** Partage par la feuille du système : fichier si possible, sinon téléchargement. */
export async function shareFile(name: string, blob: Blob, title: string): Promise<boolean> {
  try {
    if (isNative) {
      const b64 = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob) })
      const f = await Filesystem.writeFile({ path: name, data: b64, directory: Directory.Cache }); await Share.share({ title, files: [f.uri] }); return true
    }
    const file = new File([blob], name, { type: blob.type })
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title }); return true }
  } catch (e) { if ((e as Error)?.name === 'AbortError' || /cancel/i.test(String(e))) return false }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true
}

/** Ce que lisent les widgets : le signe et le pas du jour, le vœu du moment et la série. */
export function widgetPayload(st: State) {
  const w = mainWish(st), t = today(), th = w?.theme ?? 'self', d = st.days[t] ?? {}, g = w ? stageOf(w.days) : 0; const list = [...BANK[st.lang].scene[th], ...BANK[st.lang].habit[th]]
  return { lang: st.lang, name: st.name, day: t, done: (d.blown ? 1 : 0) + (d.done || d.seen?.length ? 1 : 0) + (d.night || d.eve ? 1 : 0), streak: streak(st), wish: w?.text ?? '', theme: th, themeName: DICT[st.lang].theme[th], stage: g, stageName: DICT[st.lang].stage[g], days: w?.days.length ?? 0, phrases: Array.from({ length: 7 }, (_, i) => ({ day: addDays(t, i), text: i === 0 && d.step ? d.step.text : list[pick(addDays(t, i) + th, list.length)] })) }
}
if (isNative) { let last = ''; const push = (st: State) => { const json = JSON.stringify(widgetPayload(st)); if (json !== last) { last = json; void Bridge.sync({ json }).catch(() => {}) } }; onChange(push); setTimeout(() => push(get()), 800) }
/** L'écran reste allumé pendant une écoute : sans ça, le téléphone se verrouille au bout de trente secondes. */
let lock: WakeLockSentinel | null = null, want = false
const hold = () => { if (!want || lock || document.hidden || !('wakeLock' in navigator)) return; void navigator.wakeLock.request('screen').then((x) => { if (!want) { void x.release(); return } lock = x; x.addEventListener('release', () => { lock = null }) }).catch(() => {}) }
export const awake = (on: boolean) => { want = on; if (on) hold(); else { void lock?.release().catch(() => {}); lock = null } }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', hold)
