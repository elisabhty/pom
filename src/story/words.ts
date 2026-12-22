// Comprendre et accorder les mots de la personne, sans réseau : des règles simples, testées dans tests/words.test.mjs
import type { Lang, Obst, Theme } from './types.ts'
export const clean = (s: string) => s.trim().replace(/\s+/g, ' ').replace(/[\s.!…,;:]+$/u, '')
export const cap = (s: string) => (s ? s[0].toLocaleUpperCase() + s.slice(1) : s)
export const low = (s: string) => (s && !/^[\p{Lu}]{2}/u.test(s) ? s[0].toLocaleLowerCase() + s.slice(1) : s)
/** Une phrase entière : majuscule, point. */
export const sentence = (s: string) => { const c = cap(s.trim().replace(/\s+/g, ' ').replace(/[\s,;:]+$/u, '')); return /[.!?…]$/.test(c) ? c : c ? c + '.' : '' }
const keep = (m: string, r: string) => (m[0] === m[0].toLocaleUpperCase() && m[0] !== m[0].toLocaleLowerCase() ? cap(r) : r)
const FR: Record<string, string> = { ma: 'ta', mon: 'ton', mes: 'tes', moi: 'toi', notre: 'votre', nos: 'vos' }
const EN: Record<string, string> = { my: 'your', our: 'your', me: 'you', mine: 'yours', myself: 'yourself' }
/** « ma sœur » devient « ta sœur ». */
export const flip = (s: string, l: Lang) => l === 'fr' ? s.replace(/(?<![\p{L}’'])(ma|mon|mes|moi|notre|nos)(?![\p{L}])/giu, (m) => keep(m, FR[m.toLowerCase()] ?? m)) : s.replace(/\b(myself|my|our|me|mine)\b/gi, (m) => keep(m, EN[m.toLowerCase()] ?? m))
export const alone = (s: string) => !clean(s) || /^(personne|seule?|moi|toute seule|tout seul|juste moi|no ?one|nobody|alone|just me|me|myself)$/i.test(clean(s))
const PREP = /^(à|a|au|aux|en|dans|sur|chez|devant|derrière|près|sous|là|face|au bord|in|at|on|by|near|under|inside|outside|next|somewhere|in front)(?=\s|$)/i
const AT: [RegExp, string][] = [[/^(la |une )?plage/i, 'sur la plage'], [/^(la )?mer$/i, 'face à la mer'], [/^(la )?montagne/i, 'à la montagne'], [/^(la )?campagne/i, 'à la campagne'], [/^(le )?bureau/i, 'au bureau'], [/^(la )?maison$/i, 'à la maison'], [/^(la )?scène/i, 'sur scène']]
/** « Lisbonne » devient « à Lisbonne », « mon salon » devient « dans ton salon ». */
export function at(s: string, l: Lang) {
  const c = clean(s); if (!c) return ''
  if (PREP.test(c)) return flip(low(c), l)
  if (l === 'fr') { for (const [r, v] of AT) if (r.test(c)) return c.replace(r, v); if (/^(mon|ma|mes|notre|nos|un|une|le|la|les|l[’'])/i.test(c)) return 'dans ' + flip(low(c), l); return (/^\p{Lu}/u.test(c) ? 'à ' : 'dans ') + c }
  if (/^the (beach|sea|ocean|coast)/i.test(c)) return 'by ' + low(c); if (/^(my|our|a|an|the)\b/i.test(c)) return 'in ' + flip(low(c), l); return 'in ' + c
}
const TH: Record<Lang, Record<Theme, RegExp>> = {
  fr: {
    money: /\b(argent|euros?|€|dettes?|salaire|revenus?|épargne|économ|budget|crédits?|riche|millions?|payer|compte en banque|loyer|gagner plus|mettre de côté|investi|indépendan\w+ financ|liberté financ)/i,
    home: /\b(appart|maison|logement|chez moi|habit|studio|t[1-5]\b|balcon|jardin|clés?\b|emménag|déménag|propriétaire)/i,
    travel: /\b(voyag|partir|pars\b|mer\b|océan|plage|japon|tokyo|bali|italie|espagne|new york|tour du monde|avion|vacances|passeport|île|portugal|lisbonne|grèce|thaïlande|canada|montréal|australie|asie|amérique|islande|maroc|road ?trip|sac à dos)/i,
    love: /\b(amour|amoureu|couple|partenaire|mari\b|femme\b|copain|copine|enfant|bébé|famille|ami[es]*\b|rencontr|vie avec|mariage|marier|marie\b|épous|enceinte|grossesse|maman|papa|quelqu[’']un)/i,
    work: /\b(travail|job|boulot|métier|poste|cdi|cdd|entreprise|boîte|client|projet|carrière|augment|promotion|livre|appli|formation|diplôme|concours|études|examen|permis|freelance|vis de|studio de|salon de|institut|boutique|restaurant|commerce|cabinet|atelier|propre|marque|artiste|chanteu|actrice|acteur|infirmi|photograph|avocat|médecin|coiff|roman|album|business|start-?up|reconver|licence|master|école|fac\b|université|stage\b|embauch|recrut|patronne?|promue?\b|manuscrit)/i,
    self: /\b(confiance|peau|moi-même|corps|calme|stress|anxi|santé|sport|dormir|dors\b|oser|ose\b|dire non|heureu|bien dans|anglais|espagnol|langue|marathon|courir|cours\b|poids|kilos|fumer|sérén|paix|liberté|libre\b|fi[eè]re?\b|aimer|m[’']aime|me lever|routine|discipline|habitude|peur|comparer|regard|pour moi|piano|scène|danse)/i,
  },
  en: {
    money: /\b(money|dollars?|\$|debts?|salary|income|savings?|budget|loan|rich|millions?|afford|rent\b|earn more|financial|invest)/i,
    home: /\b(apartment|house|home|place to live|condo|studio|balcony|garden|keys?\b|move in|mortgage)/i,
    travel: /\b(travel|trip|sea\b|ocean|beach|japan|tokyo|bali|italy|spain|paris|around the world|plane|vacation|passport|island|portugal|lisbon|greece|thailand|canada|australia|asia|iceland|road trip|backpack|flight)/i,
    love: /\b(love|partner|husband|wife|boyfriend|girlfriend|kids?|baby|family|friends?|married|marry|wedding|relationship|someone|pregnan|mom\b|dad\b|soulmate|couple)/i,
    work: /\b(work|job|career|role|company|business|clients?|project|raise|promotion|book|app\b|degree|exam|school|freelance|startup|salon|shop\b|store|restaurant|brand|own\b|hired|artist|actor|actress|singer|nurse|teacher|doctor|lawyer|writer|novel|album|college|university|license|internship|boss|architect)/i,
    self: /\b(confiden|skin|myself|body|calm|stress|anxi|health|gym|sleep|dare|say no|happy|english|spanish|language|marathon|run\b|weight|pounds|smok|peace|free\b|proud)/i,
  },
}
/** De quoi parle ce vœu ? null si on ne sait pas : on demandera. */
export function themeOf(x: string, l: Lang): Theme | null { const s = l === 'en' ? x.replace(/\b(i|i[’']d|would|i really) love\b/gi, '') : x; let best: Theme | null = null, n = 0; for (const [k, r] of Object.entries(TH[l]) as [Theme, RegExp][]) { const c = (s.match(new RegExp(r.source.replace(/^\\b/, '(?<!\\p{L})'), 'giu')) ?? []).length; if (c > n) { n = c; best = k } } return best }
const OB: Record<Lang, [Obst, RegExp][]> = {
  fr: [['fail', /\b(rater|échou|échec|me tromper|pas être à la hauteur|ridicule)/i], ['eyes', /\b(regard|jugement|juge|les autres|qu[’']on pense|critiqu|ma famille pense)/i], ['time', /\b(temps|débord|agenda|enfants à gérer|trop de choses)/i], ['money', /\b(argent|budget|moyens|cher|salaire|loyer)/i], ['tired', /\b(fatigu|épuis|énergie|dormi|crev[ée])/i], ['later', /\b(demain|plus tard|procrastin|remets|flemme|repousse)/i], ['start', /\b(commencer|par où|perdue?|sais pas quoi|organis)/i], ['doubt', /\b(doute|confiance|crois pas|capable|légitim|imposteur|peur)/i]],
  en: [['fail', /\b(fail|mess up|not good enough|embarrass)/i], ['eyes', /\b(judg|people think|others|critic|what they)/i], ['time', /\b(time|busy|schedule|too much going)/i], ['money', /\b(money|budget|afford|expensive|rent)/i], ['tired', /\b(tired|exhaust|energy|sleep|burn)/i], ['later', /\b(tomorrow|later|procrastinat|putting off|lazy)/i], ['start', /\b(start|where to|lost|organi)/i], ['doubt', /\b(doubt|confiden|believe|able|impostor|afraid|fear|scared)/i]],
}
/** Le caillou nommé avec ses mots : on reconnaît la famille pour donner la bonne parade. */
export const obstOf = (s: string, l: Lang): Obst | null => OB[l].find(([, r]) => r.test(s))?.[0] ?? null

const V = /^[aeiouyhâàéèêëîïôûœæ]/i
const je = (v: string) => (V.test(v) ? 'J’' : 'Je ') + v
// un vœu exaucé se dit au passé quand c'est un résultat (« j'ai trouvé »), au présent quand ça dure (« je vis »)
const IRR: Record<string, string> = Object.fromEntries('avoir:ai être:suis devenir:suis vivre:vis faire:fais partir:pars pouvoir:peux savoir:sais voir:vois dormir:dors sortir:sors tenir:tiens venir:viens revenir:reviens courir:cours apprendre:apprends prendre:prends comprendre:comprends dire:dis lire:lis rire:ris mettre:mets suivre:suis attendre:attends aller:vais sentir:sens servir:sers croire:crois boire:bois recevoir:reçois devoir:dois vouloir:veux connaître:connais appeler:appelle rappeler:rappelle'.split(' ').map((x) => x.split(':')))
const DONE: Record<string, string> = Object.fromEntries('trouver:trouvé retrouver:retrouvé obtenir:obtenu décrocher:décroché ouvrir:ouvert écrire:écrit réussir:réussi finir:fini terminer:terminé changer:changé rencontrer:rencontré acheter:acheté arrêter:arrêté perdre:perdu vendre:vendu passer:passé déménager:déménagé emménager:emménagé publier:publié lancer:lancé créer:créé monter:monté quitter:quitté gagner_un:gagné rembourser:remboursé signer:signé construire:construit valider:validé avoir_mon_permis:eu remporter:remporté économiser:économisé'.split(' ').map((x) => x.split(':')))
const NOVERB = /^(mer|hiver|premier|dernier|cher|papier|métier|quartier|février|janvier|entier|loyer|plaisir|avenir|désir|souvenir|soir|espoir|libre|autre|quatre|notre|votre|entre|contre|être humain)$/i
/** Première personne du présent. */
function moi(w: string): string | null {
  if (IRR[w]) return IRR[w]; if (/yer$/.test(w)) return w.slice(0, -3) + 'ie'; if (/é[bcdfglmnprstv]{1,2}er$/.test(w)) return w.replace(/é([bcdfglmnprstv]{1,2})er$/, 'è$1e'); if (/e[lmnpsv]er$/.test(w)) return w.replace(/e([lmnpsv])er$/, 'è$1e')
  if (/er$/.test(w)) return w.slice(0, -1); if (/ir$/.test(w) && !/oir$/.test(w)) return w.slice(0, -1) + 's'; if (/dre$/.test(w)) return w.slice(0, -2) + 's'; return null
}
const DET = /^(?:(?:un|une|des|du|le|la|les|mon|ma|mes|notre|nos|plus|assez|deux|trois|quatre|\d+)(?=\s)|l[’'])/i
/** « Je veux un appartement » ou « avoir un appartement » devient « J’ai un appartement. » : une proposition, jamais imposée. */
export function present(s: string, l: Lang): string | null {
  const c = clean(s)
  if (l === 'fr') {
    const m = c.match(/^(?:je (?:veux|voudrais|souhaite|souhaiterais|rêve|rêverais)|j[’']aimerais|j[’']ai envie)(?:\s+(?:bien|vraiment|tellement|trop|enfin))?\s+(?:de\s+|d[’'])?(.+)$/i); const r = low(m ? m[1] : c.replace(/^(enfin|pouvoir)\s+/i, ''))
    if (/^(l[’']|le grand |le vrai |un grand |trouver )?amour\b/i.test(r)) return sentence('J’ai trouvé ' + (/^amour/i.test(r) ? 'l’amour' + r.slice(5) : r.replace(/^trouver\s+/i, '')))
    if (DET.test(r)) return sentence(`J’ai ${r}`)
    const no = r.match(/^ne\s+(plus|pas)\s+(me\s+|m[’'])?([\p{L}]+(?:er|ir|re|oir))(?=\s|$)\s*(.*)$/iu); if (no) { const v = moi(no[3].toLowerCase()); return v ? sentence(`Je ${no[2] ? 'ne ' + (V.test(v) ? 'm’' : 'me ') : V.test(v) ? 'n’' : 'ne '}${v} ${no[1]} ${no[4]}`) : null }
    const se = r.match(/^(?:me\s+|m[’'])([\p{L}]+(?:er|ir|re|oir))(?=\s|$)\s*(.*)$/iu); if (se) { const v = moi(se[1].toLowerCase()); return v ? sentence(`Je ${V.test(v) ? 'm’' : 'me '}${v} ${se[2]}`) : null }
    const v = r.match(/^([\p{L}]+(?:er|ir|re|oir))(?=\s|$)\s*(.*)$/iu); if (v && !NOVERB.test(v[1])) {
      const w = v[1].toLowerCase(), rest = v[2]; if (w === 'gagner') return sentence(/^(plus|assez|mieux|bien)\b/i.test(rest) || !rest ? `Je gagne ${rest}` : `J’ai gagné ${rest}`); if (DONE[w]) return sentence(`J’ai ${DONE[w]} ${rest}`); const f = moi(w); return f ? sentence(`${je(f)} ${rest}`) : null
    }
    return null
  }
  const m = c.match(/^i(?:(?:\s+(?:really|just))?\s+(?:want|wish|hope|would like|would love)|[’']d (?:like|love))\s+(.+)$/i); const r = low(m ? m[1] : c)
  if (/^(true )?love$/i.test(r)) return sentence('I found ' + r)
  if (/^(a|an|the|my|our|more|enough|some|two|three|\d+)\b/i.test(r)) return sentence(`I have ${r}`)
  const to = r.match(/^(?:to\s+)?(finally\s+)?([a-z]+)\s*(.*)$/i); if (to) { const v = to[2].toLowerCase(), x = EN_DO[v]; if (x) return sentence(`${x} ${to[3]}`); if (m && /^to\s/i.test(r)) return sentence(`I ${v} ${to[3]}`) }
  return null
}
const EN_DO: Record<string, string> = { be: 'I’m', become: 'I’m', get: 'I got', find: 'I found', buy: 'I bought', meet: 'I met', have: 'I have', stop: 'I stopped', move: 'I moved', quit: 'I quit', pass: 'I passed', win: 'I won', land: 'I landed', finish: 'I finished', publish: 'I published', write: 'I wrote', launch: 'I launched', sell: 'I sold', graduate: 'I graduated', build: 'I built', open: 'I opened', start: 'I started', lose: 'I lost', save: 'I saved', pay: 'I paid', own: 'I own', make: 'I make', earn: 'I earn', travel: 'I travel', live: 'I live', feel: 'I feel', sleep: 'I sleep', learn: 'I’m learning', run: 'I run', work: 'I work', go: 'I’m going', marry: 'I’m marrying', speak: 'I speak' }
export type Amb = 'mer' | 'pluie' | 'foret' | 'ville' | 'feu' | 'nuit'
const AM: [Amb, RegExp][] = [['pluie', /\b(pluie|pleut|orage|rain|storm)/i], ['mer', /\b(mer|océan|vagues?|plage|port|sea|ocean|waves?|beach|bali|île|island)\b/i], ['feu', /\b(cheminée|feu|fire(place)?|chalet|cabin)\b/i], ['foret', /\b(for[êe]t|oiseaux?|jardin|campagne|montagne|balcon|parc|garden|birds?|forest|woods|mountain|park|country(side)?)\b/i], ['ville', /\b(caf[ée]|ville|rue|bureau|paris|new york|tokyo|londres|london|lisbonne|lisbon|terrasse|city|street|coffee|office|studio|sc[èe]ne|stage)\b/i]]
/** L'ambiance vient du décor que la personne décrit. */
export const ambOf = (...s: (string | undefined)[]): Amb | null => { const t = s.filter(Boolean).join(' '); return AM.find(([, r]) => r.test(t))?.[0] ?? null }
/** Des mots qui demandent mieux qu'une appli. On les cherche sur l'appareil, rien n'est envoyé. */
export const distress = (s: string) => /\b(suicid|me tuer|en finir|mourir|plus envie de vivre|me faire du mal|kill myself|end (it all|my life)|want to die|hurt myself|self[- ]harm)/i.test(s)

/** Le petit pas proposé (« ton CV ») devient ce qu'on note soi-même (« mon CV »). */
export function mine(s: string, l: Lang) {
  if (l === 'fr') return s.replace(/\btu\s+(ne |n[’'])?(te |t[’'])?(\p{L}+)/giu, (_, ne = '', te = '', v: string) => { const w = v === 'as' ? 'ai' : /[^s]es$/.test(v) && v !== 'es' ? v.slice(0, -1) : v; const me = te ? (/^t[’']/.test(te) ? 'm’' : 'me ') : ''; const h = ne + me + w; return (/^[aeiouyhâéèê]/i.test(h) ? 'j’' : 'je ') + h }).replace(/(?<![\p{L}])t[’'](?=\p{L})/giu, 'm’').replace(/(?<![\p{L}’'])(te|ton|ta|tes|toi)(?![\p{L}])/giu, (m) => ({ te: 'me', ton: 'mon', ta: 'ma', tes: 'mes', toi: 'moi' })[m.toLowerCase()] ?? m)
  return s.replace(/\bthank you\b/gi, 'thank\u0001').replace(/\byourself\b/gi, 'myself').replace(/\byou were\b/gi, 'I was').replace(/\byours\b/gi, 'mine').replace(/\byour\b/gi, 'my').replace(/\byou[’']re\b/gi, 'I’m').replace(/\b(scares|asked|made|just|for|to) you\b(?! want| dream| see| do)/gi, '$1 me').replace(/\byou\b/gi, 'I').replace(/\u0001/g, ' you')
}
