export const STAGE_AT: number[]
export function dayKey(d?: Date): string
export function addDays(k: string, n: number): string
export function stageOf(days: string[]): number
export function nextStage(days: string[]): { stage: number; left: number } | null
export function streakOf(done: string[], today: string): number
export function pick(seed: string, n: number): number
export function partOfDay(h: number): 'morning' | 'day' | 'evening' | 'night'
export function sayWant(s: string): boolean
