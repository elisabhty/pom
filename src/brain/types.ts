import type { Feel, Lang, Lever, Mood, Obst, Sign, Size, Theme } from '../story/types.ts'
export type SignSel = { key?: Sign; text?: string }
export type StepSel = { text: string; size: Size; own?: boolean }
/** Tout ce qui s'est passé un jour donné : c'est là-dessus que Pom apprend. */
export type Day = {
  bet?: Mood; betP?: number; mood?: Mood; lever?: Lever; tried?: boolean; script?: string; heard?: number; at?: number; blown?: boolean
  sign?: SignSel; seen?: number[]; step?: StepSel; done?: number; night?: { n: number; id: string; at: number; pick?: 0 | 1 }; back?: string
}
export type Wish = { id: string; text: string; theme: Theme; created: string; days: string[]; arrived?: string; note?: string; voice?: number; place?: string; who?: string; detail?: string; photo?: boolean; feel?: Feel }
export type ProofKind = 'note' | 'sign' | 'step' | 'arrived' | 'fear' | 'start'
export type Proof = { id: string; day: string; at: number; text: string; kind: ProofKind; wish?: string }
export type Fear = { id: string; text: string; p: number; created: string; due: string; result?: 'no' | 'soft' | 'yes'; closed?: string }
/** Les mécanismes que la personne peut couper. */
export type Bias = 'bet' | 'sign' | 'plan' | 'cliff' | 'start' | 'surprise' | 'future' | 'proof'
export type State = {
  v: 2; onboarded: boolean; lang: Lang; name: string; obst: Obst | null; obstText?: string; wishes: Wish[]; main: string | null; days: Record<string, Day>; proofs: Proof[]; fears: Fear[]
  said: Record<string, number>; season: { n: number; picks: (0 | 1)[]; letter?: string }; call: number[] | null; called?: string; asked: string[]; off: Bias[]; puffs: number
  remind: { on: boolean; h: number; m: number }; sound: boolean; haptics: boolean; music: boolean; captions: boolean; plus: boolean; voiceAsk?: string
}
