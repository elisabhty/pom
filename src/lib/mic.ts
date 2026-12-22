import { breathLevel, features } from './breath.js'
import { session } from './session'
const quiet: MediaStreamConstraints = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }
export const micPossible = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

/** Écoute le souffle. onLevel reçoit une force de 0 à 1. Rien n'est gardé : chaque trame est jetée après calcul. */
export async function listenBreath(onLevel: (v: number) => void): Promise<() => void> {
  session('play-and-record'); let st: MediaStream; try { st = await navigator.mediaDevices.getUserMedia(quiet) } catch (e) { session('auto'); throw e }
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ac = new AC(); await ac.resume().catch(() => {})
  const src = ac.createMediaStreamSource(st); const an = ac.createAnalyser(); an.fftSize = 2048; src.connect(an)
  const buf = new Float32Array(an.fftSize); let floor = 0.02, lv = 0, on = true, raf = 0, frames = 0
  const loop = () => {
    if (!on) return
    an.getFloatTimeDomainData(buf); const f = features(buf, ac.sampleRate); frames++
    if (f.rms < floor) floor += (f.rms - floor) * 0.2; else if (f.rms < 0.05) floor += (f.rms - floor) * 0.004
    const v = frames < 8 ? 0 : breathLevel(f, floor); lv += (v - lv) * (v > lv ? 0.5 : 0.18); onLevel(lv < 0.03 ? 0 : lv); raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
  return () => { on = false; cancelAnimationFrame(raf); st.getTracks().forEach((t) => t.stop()); void ac.close().catch(() => {}); session('auto') }
}

export type Recorder = { stop: () => Promise<{ blob: Blob; dur: number }>; cancel: () => void }
export async function recordVoice(onLevel: (v: number) => void): Promise<Recorder> {
  session('play-and-record'); let st: MediaStream; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }) } catch (e) { session('auto'); throw e }
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t))
  const mr = new MediaRecorder(st, type ? { mimeType: type } : undefined); const parts: Blob[] = []; mr.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
  const ac = new AudioContext(); const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(st).connect(an); const buf = new Float32Array(1024); let raf = 0
  const loop = () => { an.getFloatTimeDomainData(buf); let e = 0; for (const v of buf) e += v * v; onLevel(Math.min(1, Math.sqrt(e / 1024) * 7)); raf = requestAnimationFrame(loop) }; loop()
  const t0 = performance.now(); mr.start()
  const end = () => { cancelAnimationFrame(raf); st.getTracks().forEach((t) => t.stop()); void ac.close().catch(() => {}); session('auto') }
  return {
    stop: () => new Promise((ok) => { const dur = (performance.now() - t0) / 1000; mr.onstop = () => { end(); ok({ blob: new Blob(parts, { type: mr.mimeType || 'audio/mp4' }), dur }) }; mr.stop() }),
    cancel: () => { try { mr.stop() } catch { /* déjà arrêté */ } end() },
  }
}
