export function features(x: Float32Array, sr: number): { rms: number; pitch: number }
export function breathLevel(f: { rms: number; pitch: number }, floor: number): number
