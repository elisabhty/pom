import type { Feel, Lang, Theme } from '../data/content'
import { pick } from './growth.js'
export type StoryIn = { lang: Lang; name: string; wish: string; where: string; who: string; what: string; feel: Feel }
const clean = (s: string) => s.trim().replace(/[\s.!…,;:]+$/u, '')
const flip = (s: string, l: Lang) => l === 'fr'
  ? s.replace(/\b(ma|mon|mes|moi|notre|nos)\b/gi, (m) => ({ ma: 'ta', mon: 'ton', mes: 'tes', moi: 'toi', notre: 'votre', nos: 'vos' }[m.toLowerCase()] ?? m))
  : s.replace(/\b(my|our|me|mine)\b/gi, (m) => ({ my: 'your', our: 'your', me: 'you', mine: 'yours' }[m.toLowerCase()] ?? m))
const alone = (s: string) => !s || /^(personne|seule?|moi|toute seule|tout seul|no ?one|nobody|alone|just me|me)$/i.test(s)
const PREP = /^(à|au|aux|en|dans|sur|chez|devant|derrière|près|sous|là|face|in|at|on|by|near|under|inside|outside|next)(?=\s|$)/i
const FEEL: Record<Lang, Record<Feel, string>> = {
  fr: { calm: 'Tes épaules sont basses. Rien ne presse, et tu le sens partout.', free: 'Il y a de la place autour de toi, et en toi aussi.', proud: 'Tu sais le chemin que ça a demandé. Tu te tiens un peu plus droit dans ta tête.', loved: 'Tu sens que tu comptes, sans avoir à le demander.', safe: 'Le sol est solide sous tes pieds. Tu peux te poser.', alive: 'Ça pétille, là, au milieu de ta poitrine.' },
  en: { calm: 'Your shoulders are low. Nothing is rushing you, and you feel it everywhere.', free: 'There is space around you, and inside you too.', proud: 'You know what it took to get here. You stand a little taller.', loved: 'You can feel that you matter, without having to ask.', safe: 'The ground is solid under your feet. You can rest.', alive: 'Something is fizzing, right there, in the middle of your chest.' },
}
/** Écrit l'histoire sur l'appareil, à partir des détails donnés. Avec le serveur, c'est Claude qui l'écrit (supabase/functions/story). */
export function compose(i: StoryIn, seed: string): string[] {
  const { lang } = i; const w = flip(clean(i.where), lang), p = clean(i.who), d = flip(clean(i.what), lang); const wish = clean(i.wish) + '.'; const k = pick(seed, 3); const n = i.name.trim()
  if (lang === 'fr') {
    const o = [`${n ? n + ', c’est' : 'C’est'} un matin comme les autres. Et pourtant.`, `Tu ouvres les yeux${n ? ', ' + n : ''}, et tu mets une seconde à te souvenir.`, `Il est encore tôt${n ? ', ' + n : ''}. La journée n’appartient qu’à toi.`][k]
    return [o, w ? (PREP.test(w) ? `Tu es ${w}. Tu n’as pas besoin de vérifier.` : `Tu reconnais l’endroit tout de suite : ${w}.`) : 'Tu reconnais l’endroit tout de suite.', d ? `Il y a ce détail, le premier que tu remarques : ${d}.` : 'La lumière bouge un peu sur le mur.', alone(p) ? 'Personne ne t’attend. Le silence est doux, et il est à toi.' : `Tout près de toi : ${flip(p, lang)}. Vous n’avez pas besoin de parler.`, 'Tu respires, et ça te revient d’un coup.', `« ${wish} »`, 'Ce n’est plus une phrase que tu répètes. C’est juste vrai.', FEEL.fr[i.feel], ['Tu souris, et la journée commence.', 'Tu restes là encore un peu. Il n’y a rien à rattraper.', 'Tu gardes cet instant dans ta poche, pour plus tard.'][k]]
  }
  const o = [`${n ? n + ', it’s' : 'It’s'} a morning like any other. And yet.`, `You open your eyes${n ? ', ' + n : ''}, and it takes a second to remember.`, `It’s still early${n ? ', ' + n : ''}. The day belongs to you.`][k]
  return [o, w ? (PREP.test(w) ? `You’re ${w}. You don’t need to check.` : `You know the place right away: ${w}.`) : 'You know the place right away.', d ? `There’s one detail you notice first: ${d}.` : 'The light moves a little on the wall.', alone(p) ? 'No one is waiting on you. The quiet is soft, and it’s yours.' : `Right beside you: ${flip(p, lang)}. You don’t need to talk.`, 'You breathe in, and it all comes back.', `“${wish}”`, 'It’s not a sentence you repeat anymore. It’s simply true.', FEEL.en[i.feel], ['You smile, and the day begins.', 'You stay a little longer. There’s nothing to catch up on.', 'You slip this moment into your pocket, for later.'][k]]
}
export const readTime = (l: string) => 2.4 + l.length * 0.062

/** Serveur (facultatif) : histoire écrite par Claude et lue par une vraie voix. Adresse et clé publique dans .env */
const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined; const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const hasServer = !!(URL_ && ANON)
async function token() {
  let ref: string | null = null; try { ref = localStorage.getItem('pom.rt') } catch { /* rien */ }
  const call = (path: string, body: object) => fetch(`${URL_}/auth/v1/${path}`, { method: 'POST', headers: { apikey: ANON!, 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((r) => (r.ok ? r.json() : Promise.reject(new Error('auth ' + r.status))))
  const s = ref ? await call('token?grant_type=refresh_token', { refresh_token: ref }).catch(() => call('signup', { data: {} })) : await call('signup', { data: {} })
  try { localStorage.setItem('pom.rt', s.refresh_token) } catch { /* rien */ } return s.access_token as string
}
export async function serverStory(i: StoryIn & { theme: Theme }): Promise<{ lines: string[]; marks: number[]; dur: number; audio: string } | null> {
  if (!hasServer) return null
  try { const r = await fetch(`${URL_}/functions/v1/story`, { method: 'POST', headers: { authorization: `Bearer ${await token()}`, apikey: ANON!, 'content-type': 'application/json' }, body: JSON.stringify(i) }); if (!r.ok) return null; const j = await r.json(); return Array.isArray(j.lines) && j.audio ? j : null } catch { return null }
}
