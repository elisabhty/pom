import { useState } from 'react'
import { PROMPTS } from '../data/content'
import { addEntry, mainWish, set, uid, useStore, type Story } from '../lib/store'
import { compose, serverStory } from '../lib/story'
import { buzz } from '../lib/native'
import { chime } from '../lib/sfx'
import { dayKey, pick } from '../lib/growth.js'
import { Btn, Pose, Sheet, tap, useNav, useT } from '../ui/kit'
import { Again } from '../ui/Icons'
import { MoodFace } from './Journal'

export function EntrySheet() {
  const t = useT(), nav = useNav(); const lang = useStore((s) => s.lang); const [txt, setTxt] = useState(''); const [mood, setMood] = useState(3); const [q, setQ] = useState(() => pick(dayKey() + 'q', PROMPTS[lang].length)); const prompt = PROMPTS[lang][q]
  const save = () => { addEntry({ kind: 'sign', text: txt.trim(), mood, prompt }); buzz('success'); chime([880, 1174.66]); nav.close(); nav.tab('journal') }
  return (
    <Sheet title={prompt.replace(/…$/, '')} onClose={nav.close} foot={<Btn disabled={!txt.trim()} onClick={save}>{t.save}</Btn>}>
      <button type="button" onClick={tap(() => setQ((x) => (x + 1) % PROMPTS[lang].length))} className="press -ml-1 flex min-h-10 items-center gap-1.5 px-1 text-[.9375rem] font-bold text-ink2"><Again size={16} />{t.journal.another}</button>
      <textarea autoFocus rows={4} value={txt} onChange={(e) => setTxt(e.target.value.slice(0, 800))} placeholder={t.journal.ph} aria-label={prompt} className="story mt-2 w-full rounded-[26px] bg-card px-5 py-4 text-[1.25rem] leading-snug shadow-(--shadow) placeholder:text-ink3" />
      <p className="mt-4 mb-2 px-1 text-[1rem] font-extrabold">{t.journal.how}</p>
      <div role="radiogroup" aria-label={t.journal.how} className="flex justify-between pb-2">{t.journal.moods.map((m, i) => <button key={m} type="button" role="radio" aria-checked={mood === i} onClick={tap(() => setMood(i), 'light', true)} className="press flex w-[19%] flex-col items-center gap-1.5"><span className="rounded-full transition-shadow" style={{ boxShadow: mood === i ? '0 0 0 3px var(--ground), 0 0 0 6px #ffc531' : 'none' }}><MoodFace i={i} size={54} /></span><span className={`text-[.8125rem] font-bold ${mood === i ? '' : 'text-ink2'}`}>{m}</span></button>)}</div>
    </Sheet>)
}
export function StorySheet() {
  const t = useT(), nav = useNav(); const st = useStore((s) => s); const w = mainWish(st); const [f, setF] = useState({ where: '', who: '', what: '' }); const [busy, setBusy] = useState(false); const [out, setOut] = useState<Omit<Story, 'id' | 'at'> | null>(null); const [n, setN] = useState(0)
  const make = async (k = n) => {
    const i = { lang: st.lang, name: st.name, wish: w?.text ?? '', ...f, feel: st.feel[0] ?? 'calm', theme: w?.theme ?? 'self' } as const; setBusy(true)
    const [s] = await Promise.all([serverStory(i), new Promise((r) => setTimeout(r, 900))]); setOut({ wish: i.wish, theme: i.theme, lines: s?.lines ?? compose(i, `${dayKey()}${k}`), audio: s?.audio, marks: s?.marks, dur: s?.dur }); setBusy(false); buzz('success')
  }
  const listen = () => { const x: Story = { ...out!, id: uid(), at: Date.now() }; set({ stories: [x, ...st.stories].slice(0, 20) }); nav.swap({ k: 'player', story: x.id }) }
  if (!w) return <Sheet title={t.story.t} onClose={nav.close} foot={<Btn onClick={() => nav.swap({ k: 'newWish' })}>{t.today.noWishBtn}</Btn>}><Pose n="write" className="mx-auto h-52" /><p className="pb-3 text-center text-[1.0625rem] text-ink2">{t.today.noWish}</p></Sheet>
  if (busy) return <Sheet title={t.story.making} hideTitle onClose={nav.close}><div className="flex flex-col items-center pt-2 pb-8" role="status"><Pose n="write" className="sway h-60" /><p className="h2 mt-1">{t.story.making}</p></div></Sheet>
  if (out) return <Sheet title={t.story.t} onClose={nav.close} tall foot={<div className="flex gap-2.5"><Btn kind="soft" onClick={() => { setN(n + 1); void make(n + 1) }}>{t.story.again}</Btn><Btn onClick={listen}>{t.moments.listen}</Btn></div>}><div className="story flex flex-col gap-3 pt-1 pb-4 text-[1.3125rem] leading-[1.32] select-text">{out.lines.map((l, i) => <p key={i} className="rise" style={{ animationDelay: `${i * 0.07}s`, textWrap: 'pretty' }}>{l}</p>)}</div></Sheet>
  const field = (k: keyof typeof f, l: string, p: string) => <label className="block"><span className="px-1 text-[1rem] font-extrabold">{l}</span><input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value.slice(0, 60) })} placeholder={p} autoCapitalize="none" enterKeyHint="next" className="mt-2 h-14 w-full rounded-[20px] bg-card px-5 text-[1.0625rem] font-bold shadow-(--shadow) placeholder:font-semibold placeholder:text-ink3" /></label>
  return <Sheet title={t.story.t} sub={t.moments.ownSub} onClose={nav.close} foot={<Btn onClick={() => void make()}>{t.story.make}</Btn>}><p className="story mt-2 mb-5 rounded-[22px] bg-[#ffe7a8] px-5 py-4 text-[1.25rem] leading-snug text-[#3a2300]">{w.text}</p><div className="flex flex-col gap-4 pb-3">{field('where', t.story.where, t.story.whereP)}{field('who', t.story.who, t.story.whoP)}{field('what', t.story.what, t.story.whatP)}</div></Sheet>
}
