// De quoi parle le vœu : la liste entière, en images. On n'y vient que pour corriger Pom.
import { patchWish, useStore } from '../lib/store'
import { refaire } from '../lib/story'
import { TOPIC_KEYS, TOPICS, type Topic } from '../story/topics'
import { THEMES } from '../story/types'
import { buzz } from '../lib/native'
import { Btn, nb, Sheet, tap, TopicIcon, useNav, useT } from '../ui/kit'
import { Check } from '../ui/Icons'
const LISTE = THEMES.flatMap((th) => TOPIC_KEYS.filter((k) => TOPICS[k].th === th))
export function Sujets({ on, onPick, onClose }: { on?: Topic | null; onPick: (k: Topic | null) => void; onClose: () => void }) {
  const t = useT(), lang = useStore((s) => s.lang)
  return <Sheet title={t.got.title} sub={t.got.sub} onClose={onClose} tall foot={<Btn kind="soft" onClick={() => onPick(null)}>{t.got.other}</Btn>}>
    <div className="-mx-2 grid grid-cols-3 gap-x-1 gap-y-4 pt-2 pb-2">{LISTE.map((k) => { const me = on === k; return <button key={k} type="button" aria-pressed={me} onClick={tap(() => onPick(k), 'light')} className="press flex flex-col items-center gap-1.5 px-1 text-center"><span className="relative grid h-[68px] w-[68px] place-items-center">{me && <span aria-hidden className="absolute -inset-2 rounded-full" style={{ background: 'radial-gradient(closest-side,rgba(255,200,90,.85),rgba(255,206,110,.2) 70%,transparent)' }} />}<TopicIcon k={k} th={TOPICS[k].th} size={60} className="relative drop-shadow-[0_6px_8px_rgba(50,30,90,.22)]" />{me && <span className="absolute right-0 bottom-0 grid h-6 w-6 place-items-center rounded-full bg-ink text-ground"><Check size={13} /></span>}</span><span className={`text-[.875rem] leading-[1.16] text-balance ${me ? 'font-extrabold' : 'font-medium'}`}>{nb(TOPICS[k][lang].name)}</span></button> })}</div>
  </Sheet>
}
/** Corriger le sujet d'un vœu déjà planté : le pas du jour suit, sauf si elle l'a écrit ou déjà fait. */
export function TopicSheet({ id }: { id: string }) {
  const nav = useNav(); const w = useStore((s) => s.wishes.find((x) => x.id === id)); if (!w) return null
  return <Sujets on={w.topic} onClose={nav.close} onPick={(k) => { patchWish(id, { topic: k, ...(k ? { theme: TOPICS[k].th } : {}) }); refaire(id); buzz('success'); nav.close() }} />
}
