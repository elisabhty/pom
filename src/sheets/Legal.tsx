// Conditions et confidentialité : lues dans l'appli, avec sa typographie et sa taille de texte. Le texte vient des pages du site.
import { useEffect, useState } from 'react'
import { useStore } from '../lib/store'
import { base, nb, Sheet, useNav, useT } from '../ui/kit'
export function LegalSheet({ what }: { what: 'privacy' | 'terms' }) {
  const t = useT(), nav = useNav(), lang = useStore((s) => s.lang); const f = lang === 'fr' ? (what === 'privacy' ? 'confidentialite' : 'conditions') : what; const u = `${base}legal/${f}.html`; const [l, setL] = useState<{ h: boolean; x: string }[] | null>(null)
  useEffect(() => { let on = true; void fetch(u).then((r) => (r.ok ? r.text() : Promise.reject())).then((h) => { const d = new DOMParser().parseFromString(h, 'text/html'); if (on) setL([...d.querySelectorAll('h2,p,li')].map((e) => ({ h: e.tagName === 'H2', x: e.textContent?.trim() ?? '' })).filter((x) => x.x)) }).catch(() => { if (on) setL([]) }); return () => { on = false } }, [u])
  return <Sheet title={what === 'privacy' ? t.set.privacy : t.set.terms} onClose={nav.close} tall><div className="fade pb-4" key={l ? 'lu' : 'vide'} data-nodrag>{l?.map((x, i) => (x.h ? <h3 key={i} className="mt-7 mb-1.5 text-[1.125rem] leading-snug font-extrabold">{nb(x.x)}</h3> : <p key={i} className={`text-[1.0625rem] leading-[1.5] ${i ? 'mt-1.5' : 'text-ink2'}`}>{nb(x.x)}</p>))}{l && !l.length && <a href={u} target="_blank" rel="noreferrer" className="underline underline-offset-3">{u.replace(/^.*\//, '')}</a>}</div></Sheet>
}
