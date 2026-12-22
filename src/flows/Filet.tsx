// Le filet : devant des mots lourds, Pom ne range rien et ne juge rien. Il pose une question, et montre à qui parler.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { get } from '../lib/store'
import { breathing } from '../story/compose'
import { Show, unlock } from '../voice/show'
import { stage, stageNow } from '../ui/stage'
import { base, Btn, nb, useFocusTitle, useFondu, useT } from '../ui/kit'
import { useBord } from '../ui/bord'
import { Heart, Phone } from '../ui/Icons'
import { Listen } from './Listen'
/** Un écran posé, sans décor qui bouge. Il défile si le texte est très grand. */
function Calme({ titre, haut, bas, children }: { titre: string; haut: ReactNode; /** toujours visible, même en très grand texte */ bas?: ReactNode; children: ReactNode }) {
  const h = useFocusTitle<HTMLHeadingElement>(titre), corps = useRef<HTMLDivElement>(null); useFondu(corps); useBord({ haut: 'var(--washhaut)', bas: 'var(--washend)' })
  return <div className="dedans fade absolute inset-0 z-30 flex flex-col text-ink" style={{ background: 'var(--wash)' }} role="alertdialog" aria-modal="true" aria-label={titre}><div ref={corps} className="scroll min-h-0 flex-1"><div className="flex min-h-full flex-col justify-center px-7" style={{ paddingTop: 'calc(var(--st) + 28px)', paddingBottom: bas ? 16 : 'calc(max(var(--sb), 14px) + 22px)' }}>{haut}<h1 ref={h} tabIndex={-1} className="h1 mt-5 text-center">{nb(titre)}</h1>{children}</div></div>{bas && <div className="shrink-0 px-7 pt-2" style={{ paddingBottom: 'calc(max(var(--sb), 14px) + 6px)' }}>{bas}</div>}</div>
}
const Appel = ({ kind = 'soft' }: { kind?: 'sun' | 'soft' }) => { const t = useT(); return <a href={`tel:${t.sos.tel}`} className={`btn btn-${kind} press`}><Phone size={20} />{t.sos.call}</a> }
/** Les numéros. Ouvert par une phrase explicite, ou par « Parler à quelqu'un » dans les réglages. */
export function Sos({ onBack, title, p }: { onBack: () => void; title?: string; p?: string }) { const t = useT(); return <Calme titre={title ?? t.sos.t} haut={<Heart size={38} on className="mx-auto text-blush" />}><p className="mt-4 mb-8 text-center text-[1.1875rem] leading-[1.45] text-balance">{nb(p ?? t.sos.p)}</p><Appel kind="sun" /><Btn kind="plain" className="mt-2" onClick={onBack}>{t.sos.back}</Btn></Calme> }
const Lanterne = () => <img src={`${base}art/th-light.webp`} alt="" draggable={false} className="lanterne mx-auto h-[clamp(96px,17cqh,148px)] drop-shadow-[0_18px_22px_rgba(60,40,110,.22)]" />
/** « Je n'en peux plus » : de la fatigue, ou quelque chose de plus sombre ? Les numéros sont là quelle que soit la réponse. */
export function Lourd({ onBack, onGo }: { onBack: () => void; onGo: () => void }) {
  const t = useT(); const [r, setR] = useState<'tired' | 'dark' | null>(null); const [run, setRun] = useState(false); const show = useRef<Show | null>(null), was = useRef(stageNow()); useEffect(() => () => show.current?.stop(), [])
  const fin = () => { show.current?.stop(); const { view, dim, mood } = was.current; stage({ view, dim, mood, breath: null }); onGo() }
  if (r === 'dark') return <Sos onBack={onBack} />
  if (run) return <Listen show={show.current!} label={t.heavy.breathe} onExit={fin} onEnd={fin} />
  const souffle = () => { unlock(); const st = get(); const s = new Show(breathing(st.lang), { lang: st.lang, amb: 'mer', music: st.music }); s.prepare(); show.current = s; was.current = stageNow(); stage({ view: 'listen', dim: 0.46, mood: 'breathe' }); setRun(true) }
  return <Calme titre={r ? t.heavy.then : t.heavy.t} haut={<Lanterne />} bas={<><p className="text-center text-[1rem] leading-[1.42] text-balance text-ink2">{nb(t.heavy.help)}</p><a href={`tel:${t.sos.tel}`} className="press mx-auto flex min-h-11 w-fit items-center gap-2 px-4 text-[1rem] font-semibold"><Phone size={18} />{t.sos.call}</a></>}>
    {r ? <div className="mt-8 flex flex-col gap-2"><Btn onClick={souffle}>{t.heavy.breathe}</Btn><Btn kind="plain" onClick={onGo}>{t.heavy.go}</Btn></div>
      : <><p className="mt-3.5 mb-7 text-center text-[1.1875rem] leading-[1.42] text-balance">{nb(t.heavy.q)}</p><div className="flex flex-col gap-2.5"><Btn kind="soft" onClick={() => setR('tired')}>{t.heavy.tired}</Btn><Btn kind="soft" onClick={() => setR('dark')}>{t.heavy.dark}</Btn><Btn kind="soft" onClick={() => setR('dark')}>{t.heavy.idk}</Btn></div></>}
  </Calme>
}
/** « Je suis nulle » n'est pas une preuve. On propose le fait, sans le jugement ; rien n'est coupé sans un oui. */
export function Dur({ fact, onFact, onMine, onNone }: { fact: string; onFact: () => void; onMine: () => void; onNone: () => void }) {
  const t = useT(); return <Calme titre={t.hard.t} haut={<Lanterne />}>
    {fact ? <p className="mots mx-auto mt-5 max-w-[20rem] text-center text-[1.625rem] leading-[1.18]">{nb(fact)}</p> : null}
    <div className="mt-8 flex flex-col gap-2.5">{fact ? <Btn onClick={onFact}>{t.hard.keep}</Btn> : null}<Btn kind="soft" onClick={onMine}>{t.hard.mine}</Btn><Btn kind="soft" onClick={onNone}>{t.hard.none}</Btn></div>
  </Calme>
}
