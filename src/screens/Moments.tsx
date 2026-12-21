import { THEMES, type Theme } from '../data/content'
import { mainWish, useStore } from '../lib/store'
import { momentDur, storyTrack } from '../lib/player'
import { Pose, tap, ThemeIcon, TINT, useNav, useT } from '../ui/kit'
import { Chev, Lock, Play } from '../ui/Icons'
export function Moments() {
  const t = useT(), nav = useNav(); const st = useStore((s) => s); const mine = mainWish(st)?.theme ?? st.themes[0] ?? 'self'; const list = [mine, ...st.themes.filter((x) => x !== mine), ...THEMES.filter((x) => x !== mine && !st.themes.includes(x))]
  const open = (x: Theme) => st.plus || x === mine
  return (
    <div className="scroll absolute inset-0 px-4" style={{ paddingTop: 'calc(var(--st) + 14px)', paddingBottom: 'calc(max(var(--sb), 16px) + 96px)' }}>
      <header className="px-1.5"><h1 className="h1">{t.moments.title}</h1><p className="mt-1 text-[1.0625rem] text-ink2">{t.moments.sub}</p></header>
      <button type="button" onClick={tap(() => nav.open({ k: 'player', theme: mine }), 'light')} className="press relative mt-5 block h-64 w-full overflow-hidden rounded-[32px] text-left text-white" style={{ background: 'linear-gradient(165deg,#3b3f86 0%,#6a62b4 52%,#d79bb4 100%)' }}>
        <Pose n="listen" className="absolute -right-7 -bottom-9 h-[96%]" />
        <span className="absolute inset-y-0 left-0 flex w-[58%] flex-col justify-between p-5"><span><span className="block text-[.9375rem] font-extrabold opacity-85">{t.theme[mine]}</span><span className="h2 mt-1 block">{t.moments.names[mine]}</span></span><span className="flex items-center gap-2.5 text-[1rem] font-extrabold"><span className="grid h-12 w-12 place-items-center rounded-full bg-sun text-sunink"><Play size={22} /></span>{t.moments.dur(momentDur(st.lang, mine))}</span></span></button>

      <button type="button" onClick={tap(() => nav.open(st.plus ? { k: 'story' } : { k: 'plus' }), 'light')} className="press card mt-3 flex w-full items-center gap-2 overflow-hidden py-3 pr-4 pl-2 text-left"><Pose n="write" className="-my-2 h-24 w-24 shrink-0" /><span className="min-w-0 flex-1"><span className="block text-[1.0625rem] leading-snug font-extrabold">{t.moments.own}</span><span className="mt-0.5 block text-[.9375rem] leading-snug text-ink2">{t.moments.ownSub}</span></span>{st.plus ? <Chev size={20} className="shrink-0 text-ink3" /> : <Lock size={20} className="shrink-0 text-ink3" />}</button>
      {st.stories.length > 0 && <><h2 className="h3 mt-7 px-1.5">{t.moments.mine}</h2><ul className="mt-3 flex flex-col gap-2.5">{st.stories.map((x) => <li key={x.id}><button type="button" onClick={tap(() => nav.open({ k: 'player', story: x.id }), 'light')} className="press card flex w-full items-center gap-3.5 p-3 pr-4 text-left"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px]" style={{ background: `linear-gradient(160deg,${TINT[x.theme][0]},${TINT[x.theme][1]})` }}><ThemeIcon th={x.theme} size={40} /></span><span className="min-w-0 flex-1"><span className="story line-clamp-2 block text-[1.125rem] leading-[1.2]">{x.wish}</span><span className="mt-1 block text-[.875rem] font-bold text-ink2">{t.moments.dur(storyTrack(x.lines, x.audio, x.marks, x.dur).dur)}{x.audio ? '' : `, ${t.moments.reads.toLowerCase()}`}</span></span><Play size={20} className="shrink-0 text-ink2" /></button></li>)}</ul></>}

      <h2 className="h3 mt-7 px-1.5">{t.moments.all}</h2>
      <ul className="mt-3 grid grid-cols-2 gap-3">{list.map((x) => <li key={x}><button type="button" onClick={tap(() => nav.open(open(x) ? { k: 'player', theme: x } : { k: 'plus' }), 'light')} className="press relative flex h-full min-h-52 w-full flex-col rounded-[28px] p-4 text-left text-[#2b1d3f]" style={{ background: `linear-gradient(165deg,${TINT[x][0]},${TINT[x][1]})` }}><ThemeIcon th={x} size={80} className="-mt-1 -ml-1" /><span className="mt-auto block pt-3 text-[1.0625rem] leading-[1.18] font-extrabold">{t.moments.names[x]}</span><span className="mt-1 block text-[.875rem] font-bold opacity-75">{st.heard[x] ? t.moments.heard(st.heard[x]) : t.moments.dur(momentDur(st.lang, x))}</span><span className="absolute top-3.5 right-3.5 grid h-9 w-9 place-items-center rounded-full bg-white/70">{open(x) ? <Play size={17} /> : <><Lock size={17} /><span className="sr-only">Pom+</span></>}</span></button></li>)}</ul>
    </div>
  )
}
