import type { Feel, Hear, Lang, Lever, Mood, Obst, Sign, Size, Theme } from '../story/types.ts'
import type { Topic } from '../story/topics.ts'
export type SignSel = { key?: Sign | Hear; text?: string }
/** « own » : écrit par la personne. « picked » : choisi par elle dans la liste. « wish » : le vœu auquel ce pas appartient. */
export type StepSel = { text: string; size: Size; own?: boolean; picked?: boolean; wish?: string }
/** Le moment du petit pas : c'est lui le vrai « si… alors… ». Choisi une fois, gardé ensuite. */
export type When = { k: 'now' | 'noon' | 'home' | 'bed' | 'own'; text?: string; /** un rappel à ce moment-là, sur l'iPhone */ remind?: boolean }
/** Tout ce qui s'est passé un jour donné : c'est là-dessus que Pom apprend. */
export type Day = {
  bet?: Mood; betP?: number; mood?: Mood; lever?: Lever; tried?: boolean; script?: string; heard?: number; at?: number; blown?: boolean
  sign?: SignSel; seen?: number[]; step?: StepSel; done?: number; night?: { n: number; id: string; at: number; pick?: 0 | 1 }; back?: string
  /** La soirée est close sans épisode : une preuve notée, ou rien. */
  eve?: number
}
export type Wish = { id: string; text: string; theme: Theme; created: string; days: string[]; arrived?: string; note?: string; voice?: number; place?: string; who?: string; detail?: string; photo?: boolean; feel?: Feel
  /** Le sujet compris ; null : la personne a dit « autre chose ». */
  topic?: Topic | null
  /** Pour un vœu chiffré, si la personne veut compter. */
  goal?: { n: number; unit: string; at: number; on: boolean } }
export type ProofKind = 'note' | 'sign' | 'step' | 'arrived' | 'fear' | 'start'
/** « hard » : des mots durs gardés à la demande de la personne, jamais relus. */
export type Proof = { id: string; day: string; at: number; text: string; kind: ProofKind; wish?: string; hard?: boolean }
export type Fear = { id: string; text: string; p: number; created: string; due: string; result?: 'no' | 'soft' | 'yes'; closed?: string }
/** Les mécanismes que la personne peut couper. */
export type Bias = 'bet' | 'sign' | 'plan' | 'cliff' | 'start' | 'surprise' | 'future' | 'proof'
export type State = {
  v: 2; onboarded: boolean; lang: Lang; name: string; obst: Obst | null; obstText?: string; wishes: Wish[]; main: string | null; days: Record<string, Day>; proofs: Proof[]; fears: Fear[]
  said: Record<string, number>; season: { n: number; picks: (0 | 1)[]; letter?: string }; call: number[] | null; called?: string; asked: string[]; off: Bias[]; puffs: number
  remind: { on: boolean; h: number; m: number }; sound: boolean; haptics: boolean; music: boolean; captions: boolean; plus: boolean; voiceAsk?: string
  /** Le moment du petit pas. */
  when?: When
  /** De combien d'heures la journée de la personne est décalée (travail de nuit). */
  shift?: number
  /** L'accueil en cours, pour reprendre là où elle s'était arrêtée. */
  draft?: { text: string; theme: Theme; topic?: Topic | null }
  /** Le décor : il suit le soleil, ou reste dans la nuit. */
  decor?: 'sun' | 'night'
  /** Le rythme des silences dans les écoutes ; rien : posé. */
  pace?: 'vif' | 'lent'
  /** Des signes à entendre, à sentir ou à toucher seulement. */
  hear?: boolean
}
