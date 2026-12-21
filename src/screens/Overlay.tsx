import { useState } from 'react'
import type { Part } from '../ui/Scene'
import { complete, get, plant } from '../lib/store'
import { phraseOf } from '../lib/native'
import { useNav, type Over } from '../ui/kit'
import { Blow } from './Blow'
import { PlayerScreen } from './Player'
import { ArrivedSheet, NewWishSheet, WishSheet } from './Wish'
import { EntrySheet, StorySheet } from './Write'
import { Settings } from './Settings'
import { Paywall } from './Paywall'
import { DoneScreen, ShareSheet } from './Share'
export function Overlay({ o, part }: { o: Over; part: Part }) {
  const nav = useNav(); const [phrase] = useState(() => phraseOf(get()))
  if (o.k === 'blow') return o.wish ? <Blow part={part} text={o.wish.text} onClose={nav.close} onGone={() => plant(o.wish!.text, o.wish!.theme)} onDone={() => { nav.close(); nav.tab('meadow') }} /> : <Blow part={part} text={phrase} daily onClose={nav.close} onDone={() => { nav.close(); setTimeout(() => complete('breathe'), 260) }} />
  if (o.k === 'player') return <PlayerScreen theme={o.theme} story={o.story} part={part} />
  if (o.k === 'wish') return <WishSheet id={o.id} part={part} />
  if (o.k === 'newWish') return <NewWishSheet />
  if (o.k === 'arrived') return <ArrivedSheet id={o.id} />
  if (o.k === 'entry') return <EntrySheet />
  if (o.k === 'story') return <StorySheet />
  if (o.k === 'settings') return <Settings />
  if (o.k === 'plus') return <Paywall />
  if (o.k === 'share') return <ShareSheet what={o.what} id={o.id} />
  return <DoneScreen part={part} />
}
