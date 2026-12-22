// Le conteur de Pom : ce qu'il sait dire, et de quoi il a besoin pour le dire.
export type Lang = 'fr' | 'en'
export type Theme = 'work' | 'love' | 'money' | 'self' | 'home' | 'travel'
export type Feel = 'calm' | 'free' | 'proud' | 'loved' | 'safe' | 'alive'
export type Mood = 'flat' | 'tense' | 'calm' | 'lively'
export type Lever = 'future' | 'proof' | 'pebble' | 'body' | 'rehearse' | 'letter' | 'care'
/** Les six écoutes entre lesquelles Pom apprend à choisir. « care » est à part : c'est celle des vœux fragiles. */
export type Arme = Exclude<Lever, 'care'>
export type Obst = 'fail' | 'eyes' | 'time' | 'money' | 'tired' | 'later' | 'doubt' | 'start'
export type Sign = 'door' | 'bike' | 'feather' | 'cat' | 'umbrella' | 'balloon' | 'star' | 'butterfly' | 'key' | 'heart' | 'bird' | 'flower' | 'watch' | 'plane' | 'moon' | 'truck'
/** Des signes qui ne demandent pas de voir. */
export type Hear = 'laugh' | 'bell' | 'bread' | 'coffee' | 'song' | 'wind' | 'name' | 'warm'
export const HEARS: Hear[] = ['laugh', 'bell', 'bread', 'coffee', 'song', 'wind', 'name', 'warm']
export type Reason = 'believe' | 'compare' | 'missed' | 'flat' | 'fear'
export type Size = 0 | 1 | 2
export const THEMES: Theme[] = ['work', 'love', 'money', 'self', 'home', 'travel']
export const FEELS: Feel[] = ['calm', 'free', 'proud', 'loved', 'safe', 'alive']
export const MOODS: Mood[] = ['flat', 'tense', 'calm', 'lively']
export const LEVERS: Arme[] = ['future', 'proof', 'pebble', 'body', 'rehearse', 'letter']
export const OBSTS: Obst[] = ['fail', 'eyes', 'time', 'money', 'tired', 'later', 'doubt', 'start']
export const SIGNS: Sign[] = ['door', 'bike', 'feather', 'cat', 'umbrella', 'balloon', 'star', 'butterfly', 'key', 'heart', 'bird', 'flower', 'watch', 'plane', 'moon', 'truck']
/** Une ligne de scénario.
 *  « ?place » : seulement si on connaît le lieu ; « !place » : seulement si on ne le connaît pas.
 *  {place} {who} {detail} {proof} {wish} : les mots de la personne (dits par la voix du téléphone).
 *  <scene> <habit> <obst> <answer> <feel> <step> <t> <ab> : une ligne prise dans la banque.
 *  <wd> <pday> <count> : un mot parmi une liste finie (toutes les versions sont enregistrées).
 *  « ?soft » « !soft » : vœu fragile ou non. « ?tot » « !tot » : avant 21 h, on ne couche personne. <saut> : on avance d'un an, ou de quelques mois si le vœu a une date proche.
 *  <in> <out> : respiration. « note: » : un papier écrit par la personne. « /2.4 » : le silence après. */
export type Script = { id: string; need?: string[]; lines: string[] }
export type Episode = { title: string; obj: string; recap?: string; a?: string[]; b?: string[]; lines: string[]; t?: Record<Theme, string>; choice?: [string, string]; after?: [string, string] }
export type Bank = {
  wd: string[]; pday: { d0: string; d1: string; d2: string; wd: string; few: string; weeks: string }; count: [number, string][]
  arrive: Record<Mood, string[][]>; breathe: string[][]; fresh: { mon: string; first: string; jan: string; dec: string; back: string }
  levers: Record<Arme, Script[]>; scene: Record<Theme, string[]>; habit: Record<Theme, string[]>; feel: Record<Feel, string>
  obst: Record<Obst, { name: string; answer: string; day: string }>; obstAny: { answer: string; day: string }
  wishIntro: string[]; wishAloud: string; wishRaw: string; wishSoft: string; quoted: string; far: string; near: string; sign: string; signWhy: string; signCourt: string; step: string; stepOwn: string; close: string[]; first: string[]
  /** Les vœux qui ne dépendent pas que de la personne : on ne raconte jamais la fin. */
  soft: Record<'wait' | 'loss', { first: string[]; scripts: Script[] }>
  /** Des parades plus justes quand on connaît le sujet. */
  /** Pour redire le lieu, les gens et le détail qu'elle a donnés. */
  mien: { t: string; place: string; who: string; detail: string }
  answers: { people: Partial<Record<Obst, string>>; trade: Partial<Record<Obst, string>> }
  signs: Record<Sign | Hear, string>; steps: Record<Theme, [string[], string[], string[]]>; wishes: Record<Theme, string[]>
  night: { intro: string[]; calm: string[]; open: string; later: string; wind: string[][]; none: string; eps: Episode[]; free: Script[] }
  doubt: { open: string; say: Record<Reason, string>; breathe: string[] }
}
