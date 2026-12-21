import { Capacitor, registerPlugin } from '@capacitor/core'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Share } from '@capacitor/share'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { Browser } from '@capacitor/browser'
import { DICT } from './i18n'
import { CONTENT, THEMES } from '../data/content'
import { dayKey, pick, addDays, stageOf } from './growth.js'
import { get, mainWish, onChange, streak, type State } from './store'

export const isNative = Capacitor.isNativePlatform()
interface PomBridge { sync(o: { json: string }): Promise<void>; openSettings(): Promise<void> }
const Bridge = registerPlugin<PomBridge>('PomBridge')

type H = 'tap' | 'light' | 'medium' | 'soft' | 'success' | 'warn'
export function buzz(k: H = 'tap') {
  if (!get().haptics || !isNative) return
  const p = k === 'success' ? Haptics.notification({ type: NotificationType.Success }) : k === 'warn' ? Haptics.notification({ type: NotificationType.Warning }) : k === 'tap' ? Haptics.selectionStart().then(() => Haptics.selectionChanged()).then(() => Haptics.selectionEnd()) : Haptics.impact({ style: k === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light })
  void p.catch(() => {})
}

/** Rappels : quatorze jours d'avance, un par jour, avec un texte différent. */
export async function planReminders(st: State = get()): Promise<'ok' | 'denied' | 'web'> {
  if (!isNative) return 'web'
  const ids = Array.from({ length: 14 }, (_, i) => ({ id: 100 + i }))
  await LocalNotifications.cancel({ notifications: ids }).catch(() => {})
  if (!st.remind.on) return 'ok'
  const p = await LocalNotifications.requestPermissions(); if (p.display !== 'granted') return 'denied'
  const texts = DICT[st.lang].notif(st.name); const today = dayKey(); const now = new Date()
  const list = ids.map(({ id }, i) => { const [y, m, d] = addDays(today, i).split('-').map(Number); const at = new Date(y, m - 1, d, st.remind.h, st.remind.m); const [title, body] = texts[pick(addDays(today, i), texts.length)]; return { id, title, body, schedule: { at, allowWhileIdle: true }, skip: at <= now || (i === 0 && (st.done[today]?.length ?? 0) > 0) } })
  await LocalNotifications.schedule({ notifications: list.filter((x) => !x.skip).map(({ skip: _s, ...x }) => x) }).catch(() => {})
  return 'ok'
}
export const remindTrialEnd = async (title: string, body: string) => { if (!isNative) return; await LocalNotifications.schedule({ notifications: [{ id: 900, title, body, schedule: { at: new Date(Date.now() + 5 * 864e5) } }] }).catch(() => {}) }
export const openSettings = () => Bridge.openSettings().catch(() => {})

/** Pages légales : dans l'appli, en feuille Safari ; sur le web, dans un onglet. */
export const openLegal = (fr: boolean, k: 'privacy' | 'terms') => { const f = fr ? (k === 'privacy' ? 'confidentialite' : 'conditions') : k; if (isNative) void Browser.open({ url: `https://elisabhty.github.io/pom/legal/${f}.html` }); else window.open(`${import.meta.env.BASE_URL}legal/${f}.html`, '_blank') }

/** Partage par la feuille du système : fichier si possible, sinon téléchargement. */
export async function shareFile(name: string, blob: Blob, title: string) {
  try {
    if (isNative) {
      const b64 = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob) })
      const f = await Filesystem.writeFile({ path: name, data: b64, directory: Directory.Cache }); await Share.share({ title, files: [f.uri] }); return
    }
    const file = new File([blob], name, { type: blob.type })
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title }); return }
  } catch (e) { if ((e as Error)?.name === 'AbortError' || /cancel/i.test(String(e))) return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

/** Ce que lisent les widgets : la phrase des sept prochains jours, le vœu du moment et la série. */
export function widgetPayload(st: State) {
  const w = mainWish(st); const t = dayKey(); const th = w?.theme ?? st.themes[0] ?? 'self'; const list = CONTENT[st.lang][th].affirm
  return { lang: st.lang, name: st.name, day: t, done: st.done[t]?.length ?? 0, streak: streak(st), wish: w?.text ?? '', theme: th, themeName: DICT[st.lang].theme[th], stage: w ? stageOf(w.days) : 0, stageName: DICT[st.lang].stage[w ? stageOf(w.days) : 0], days: w?.days.length ?? 0, phrases: Array.from({ length: 7 }, (_, i) => ({ day: addDays(t, i), text: list[pick(addDays(t, i) + th, list.length)] })) }
}
if (isNative) { let last = ''; const push = (st: State) => { const json = JSON.stringify(widgetPayload(st)); if (json !== last) { last = json; void Bridge.sync({ json }).catch(() => {}) } }; onChange(push); setTimeout(() => push(get()), 800) }
export const phraseOf = (st: State, day = dayKey()) => { const w = mainWish(st); const th = w?.theme ?? st.themes[0] ?? THEMES[3]; const l = CONTENT[st.lang][th].affirm; return l[pick(day + th, l.length)] }
export const stepOf = (st: State, day = dayKey()) => { const w = mainWish(st); const th = w?.theme ?? st.themes[0] ?? THEMES[3]; const l = CONTENT[st.lang][th].step; return l[(pick(day + th + 's', l.length) + (st.extra[day] ?? 0)) % l.length] }
