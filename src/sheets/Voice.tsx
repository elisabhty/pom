// La voix de Pom : un téléchargement, une seule fois, expliqué en une phrase.
import { useEffect, useRef } from 'react'
import { set, today, useStore } from '../lib/store'
import { install, removeVoice, useVoice, voicePossible } from '../voice/voice'
import { chime } from '../lib/sfx'
import { buzz } from '../lib/native'
import { Btn, Sheet, useNav, useT } from '../ui/kit'
import { Check, Ear } from '../ui/Icons'
const mo = (n: number) => Math.round(n / 1e6)
export function VoicePanel({ onLater, onReady, laterLabel }: { onLater?: () => void; onReady?: () => void; laterLabel?: string }) {
  const t = useT(), v = useVoice(); const lang = useStore((s) => s.lang); const was = useRef(v.on); const go = () => { set({ voiceAsk: today() }); void install(lang) }; const busy = v.on === 'down' || v.on === 'boot', ready = (v.on === 'ready' || v.on === 'asleep') && v.lang === lang
  useEffect(() => { if (v.on === 'ready' && was.current === 'boot') { buzz('success'); chime() } was.current = v.on }, [ready, v.on])
  const k = v.on === 'boot' ? 1 : v.got / Math.max(1, v.total)
  return <div><div className="flex items-start gap-4"><span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-[#5a3900]" style={{ background: 'linear-gradient(180deg,#fff3cf,#ffd88a)' }}>{ready ? <Check size={28} /> : <Ear size={28} />}</span><p className="min-w-0 flex-1 text-[1.0625rem] leading-snug" role="status">{ready ? t.pom.ready : v.on === 'fail' ? t.pom.fail : v.on === 'down' ? t.pom.down : v.on === 'boot' ? t.pom.boot : t.pom.off}</p></div>
    {busy && <div className="mt-4"><div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(k * 100)} aria-label={t.pom.down} className="h-[5px] overflow-hidden rounded-full bg-ink/10"><div className="h-full rounded-full bg-sun" style={{ width: `${Math.max(3, k * 100)}%`, transition: 'width .3s linear' }} /></div><p className="mt-2 text-right text-[.875rem] text-ink2 tabular-nums">{mo(v.got)} / {mo(v.total)} Mo</p></div>}
    {!busy && !ready && <p className="mt-3 text-[.9375rem] leading-snug text-ink2">{t.pom.cost}</p>}
    <div className="mt-4 flex flex-col gap-1.5">{ready ? onReady && <Btn onClick={onReady}>{t.cont}</Btn> : busy ? onLater && <Btn kind="soft" onClick={onLater}>{t.pom.bg}</Btn> : <><Btn disabled={!voicePossible()} onClick={go}>{v.on === 'fail' ? t.pom.retry : t.pom.go}</Btn>{onLater && <Btn kind="plain" onClick={() => { set({ voiceAsk: today() }); onLater() }}>{laterLabel ?? t.pom.later}</Btn>}</>}{((ready && !onReady) || v.on === 'fail') && <Btn kind="plain" onClick={() => void removeVoice()}>{t.pom.del}</Btn>}</div></div>
}
export function PomSheet() { const t = useT(), nav = useNav(); return <Sheet title={t.pom.t} onClose={nav.close}><div className="pt-2"><VoicePanel /></div></Sheet> }
