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
const VERBE: Record<Lang, RegExp> = {
  fr: /(?<!\p{L})(?:(?:es|est|sont|était|étaient|sera|seront|soit|a|ont|aura|auront|avait|va|vont|vit|vivent|fait|font|marche(?:nt)?|devien(?:t|nent)|revien(?:t|nent)|arrive(?:nt)?|tien(?:t|nent)|rempli(?:t|ssent)|ne|se|me|te)(?!\p{L})|[nsmt][’'](?=\p{L}))/iu,
  en: /\b(?:is|are|was|were|be|has|have|had|will|can|feels?|works?|comes?|goes|gets?|keeps?|sells?|makes?|runs?|lives?|grows?|fills?)\b/i,
}
const PROCHE: Record<Lang, RegExp> = { fr: /^(?:ma|mon|mes|notre|nos|la|le|les|une?|des) (?:mère|père|maman|papa|parents?|enfants?|fille|fils|sœurs?|frères?|mari|femme|famille|amie?s?|chiens?|chats?|couple|grand-(?:mère|père)|bébé)(?!\p{L})/iu, en: /^(?:my|our|a|the) (?:mom|mother|dad|father|parents?|kids?|child(?:ren)?|son|daughter|sisters?|brothers?|husband|wife|family|friends?|dog|cat|baby|grand\w+)\b/i }
const INF = /(?:er|ir|oir|dre|ttre|ivre|ire|aire)$/i
/** Plusieurs phrases, ou plusieurs verbes à accorder : trop riche pour qu'on y touche. */
const riche = (r: string, l: Lang) => { if (r.length > 90 || /[.;!?:]\s/.test(r)) return true; const m = l === 'fr' ? r.match(/\s(?:et|ou|puis)\s+(.*)$/i) : null; return !!m && m[1].split(/\s+/).slice(0, 3).some((w) => INF.test(w) && !NOVERB.test(w)) }
/** Ce qu'elle a écrit est déjà une phrase : on la garde telle quelle. */
const conjugue = (r: string, l: Lang) => VERBE[l].test(r.split(l === 'fr' ? /(?<!\p{L})(?:qui|que|où|dont|quand)(?!\p{L})/iu : /\b(?:who|that|which|where|when)\b/i)[0])
/** « Je veux un appartement » ou « avoir un appartement » devient « J’ai un appartement. » : une proposition, jamais imposée, et rien du tout au moindre doute. */
export function present(s: string, l: Lang): string | null {
  const c = clean(s)
  if (l === 'fr') {
    const m = c.match(/^(?:je (?:veux|voudrais|souhaite|souhaiterais|rêve|rêverais)|j[’']aimerais|j[’']ai envie)(?:\s+(?:bien|vraiment|tellement|trop|enfin))?\s+(?:de\s+|d[’'])?(.+)$/i); const r = low(m ? m[1] : c.replace(/^(enfin|pouvoir)\s+/i, ''))
    if (/^(l[’']|le grand |le vrai |un grand |trouver )?amour\b/i.test(r)) return sentence('J’ai trouvé ' + (/^amour/i.test(r) ? 'l’amour' + r.slice(5) : r.replace(/^trouver\s+/i, '')))
    if (riche(r, l)) return null
    if (DET.test(r)) return conjugue(r, l) || PROCHE.fr.test(r) || /^plus\s+(?:jamais\s+)?\p{L}+(?:er|ir|oir)(?!\p{L})/iu.test(r) ? null : sentence(`J’ai ${r}`)
    const no = r.match(/^ne\s+(plus|pas)\s+(me\s+|m[’'])?([\p{L}]+(?:er|ir|re|oir))(?=\s|$)\s*(.*)$/iu); if (no) { const v = moi(no[3].toLowerCase()); return v ? sentence(`Je ${no[2] ? 'ne ' + (V.test(v) ? 'm’' : 'me ') : V.test(v) ? 'n’' : 'ne '}${v} ${no[1]} ${no[4]}`) : null }
    const se = r.match(/^(?:me\s+|m[’'])([\p{L}]+(?:er|ir|re|oir))(?=\s|$)\s*(.*)$/iu); if (se) { const v = moi(se[1].toLowerCase()); return v ? sentence(`Je ${V.test(v) ? 'm’' : 'me '}${v} ${se[2]}`) : null }
    const v = r.match(/^([\p{L}]+(?:er|ir|re|oir))(?=\s|$)\s*(.*)$/iu); if (v && !NOVERB.test(v[1])) {
      const w = v[1].toLowerCase(), rest = v[2]; if (w === 'gagner') return sentence(/^(plus|assez|mieux|bien)\b/i.test(rest) || !rest || /(?<!\p{L})(?:par|chaque|\/)\s?(?:mois|an|année|semaine|jour)(?!\p{L})/iu.test(rest) ? `Je gagne ${rest}` : `J’ai gagné ${rest}`); if (DONE[w]) return sentence(`J’ai ${DONE[w]} ${rest}`); const f = moi(w); return f ? sentence(`${je(f)} ${rest}`) : null
    }
    return null
  }
  const m = c.match(/^i(?:(?:\s+(?:really|just))?\s+(?:want|wish|hope|would like|would love)|[’']d (?:like|love))\s+(.+)$/i); const r = low(m ? m[1] : c)
  if (/^(true )?love$/i.test(r)) return sentence('I found ' + r)
  if (/^(a|an|the|my|our|more|enough|some|two|three|\d+)\b/i.test(r)) return riche(r, l) || conjugue(r, l) || PROCHE.en.test(r) ? null : sentence(`I have ${r}`)
  if (riche(r, l)) return null
  const to = r.match(/^(?:to\s+)?(finally\s+)?([a-z]+)\s*(.*)$/i); if (to) { const v = to[2].toLowerCase(), x = v === 'buy' && /\b(?:house|home|condo|apartment|cabin|cottage|farm|land|place|loft|studio)\b/i.test(to[3]) ? 'I own' : EN_DO[v]; if (x) return sentence(`${x} ${to[3]}`); if (m && /^to\s/i.test(r)) return sentence(`I ${v} ${to[3]}`) }
  return null
}
const EN_DO: Record<string, string> = { be: 'I’m', become: 'I’m', get: 'I got', find: 'I found', buy: 'I bought', meet: 'I met', have: 'I have', stop: 'I stopped', move: 'I moved', quit: 'I quit', pass: 'I passed', win: 'I won', land: 'I landed', finish: 'I finished', publish: 'I published', write: 'I wrote', launch: 'I launched', sell: 'I sold', graduate: 'I graduated', build: 'I built', open: 'I opened', start: 'I started', lose: 'I lost', save: 'I saved', pay: 'I paid', own: 'I own', make: 'I make', earn: 'I earn', travel: 'I travel', live: 'I live', feel: 'I feel', sleep: 'I sleep', learn: 'I’m learning', run: 'I run', work: 'I work', go: 'I’m going', marry: 'I’m marrying', speak: 'I speak' }
const VERS_INF: Record<string, string> = Object.fromEntries('pars:partir vis:vivre ouvre:ouvrir écris:écrire cours:courir fais:faire suis:être ai:avoir dors:dormir vends:vendre remplis:remplir apprends:apprendre finis:finir deviens:devenir réussis:réussir obtiens:obtenir tiens:tenir reprends:reprendre sors:sortir rejoins:rejoindre construis:construire guéris:guérir prends:prendre mets:mettre lis:lire dis:dire vois:voir revois:revoir sais:savoir peux:pouvoir suis_:suivre achète:acheter appelle:appeler paie:payer paye:payer'.split(' ').map((x) => x.split(':')))
const PREMIERE = /(?<!\p{L})(?:je|me|moi|j[’']|m[’'])(?!\p{L})/iu
/** Le vœu redit avec ses mots à elle, à la deuxième personne ; rien si la phrase est trop riche pour être retournée sans faute. */
export function sesMots(w: string, l: Lang): string | null {
  const c = clean(w).replace(/^(?:enfin|finally)\s+/i, ''); if (c.length > 54 || /[.;!?:]\s/.test(c)) return null
  if (l === 'fr') {
    let r = low(c.replace(/^(?:je (?:veux|voudrais|souhaite|souhaiterais|rêve)|j[’']aimerais|j[’']ai envie)(?:\s+(?:bien|vraiment|enfin))?\s+(?:de\s+|d[’'])?/i, ''))
    const je = r.match(/^(?:je\s+|j[’'])(m[’']|me\s+)?(\p{L}+)(?=\s|$)\s*(.*)$/iu); if (je) { const v = je[2].toLowerCase(), i = VERS_INF[v] ?? (/[^aeéèou]e$/.test(v) && !/^(?:offre|découvre|souffre)$/.test(v) ? v.replace(/è([bcdfglmnprstv])e$/, 'e$1e').replace(/ie$/, 'ier').replace(/e$/, 'er') : null); if (!i || /^(?:avoir|être)$/.test(i) && /^\p{L}+(?:é|i|u|is|it|ert)e?s?(?=\s|$)/iu.test(je[3])) return null; r = `${je[1] ? (V.test(i) ? 'm’' : 'me ') : ''}${i} ${je[3]}`.trim() }
    const v = r.match(/^(?:ne\s+(?:plus|pas|jamais)\s+)?(me\s+|m[’'])?(\p{L}+(?:er|ir|re|oir))(?=\s|$)/iu); if (!v || NOVERB.test(v[2])) { if (!DET.test(r) || conjugue(r, 'fr')) return null } else if (v[1]) r = r.replace(v[1], /['’]/.test(v[1]) ? 't’' : 'te ')
    r = flip(r, 'fr'); return PREMIERE.test(r) || (/\s(?:et|ou|puis)\s/i.test(r) && VERBE.fr.test(r.split(/\s(?:et|ou|puis)\s/i)[1])) ? null : r
  }
  let r = low(c.replace(/^i(?:\s+(?:really|just))?\s+(?:want|wish|hope|would like|would love)\s+(?:to\s+)?|^i[’']d (?:like|love)\s+(?:to\s+)?|^to\s+/i, '')); if (/^i\b|^i[’']/i.test(r)) return null; if (conjugue(r, 'en') && !/^(?:be|have|get|feel|live|run|sell|make|keep|grow)\b/i.test(r)) return null
  r = flip(r, 'en'); return /\b(?:i|me|my|i[’']m)\b/i.test(r) ? null : r
}
/** Le vœu tel qu'on le dit à voix haute. « Écrire mon roman » se dit « Je veux écrire mon roman » ; en anglais, « Buy a house » sonnerait comme un ordre. */
export const aDire = (w: string, l: Lang) => { if (l !== 'en') { const v = w.match(/^(?:enfin\s+)?(?:ne\s+(?:plus|pas|jamais)\s+)?(?:me\s+|m[’'])?(\p{L}+(?:er|ir|re|oir))(?=[\s.!…]|$)/iu)?.[1]; return v && !NOVERB.test(v) && !/^(?:être|avoir)$/i.test(w.replace(/[.!…]+$/, '')) ? `Je veux ${low(w)}` : w } const v = w.match(/^(?:to\s+)?([a-z]+)\b/i)?.[1]?.toLowerCase() ?? ''; return EN_DO[v] || /^(?:grow|stay|get|become|help|spend|finish|speak|tell|give|take|see|visit|raise|create|draw|paint|play|sing|swim|climb|heal|rest|breathe|reach|join|teach|study|train|turn|keep|talk|call|say|let|enjoy|adopt|record|release|perform|apply|move)$/.test(v) ? `I want to ${low(w.replace(/^to\s+/i, ''))}` : w }
export type Amb = 'mer' | 'pluie' | 'foret' | 'ville' | 'feu' | 'nuit'
const AM: [Amb, RegExp][] = [['pluie', /\b(pluie|pleut|orage|rain|storm)/i], ['mer', /\b(mer|océan|vagues?|plage|port|sea|ocean|waves?|beach|bali|île|island)\b/i], ['feu', /\b(cheminée|feu|fire(place)?|chalet|cabin)\b/i], ['foret', /\b(for[êe]t|oiseaux?|jardin|campagne|montagne|balcon|parc|garden|birds?|forest|woods|mountain|park|country(side)?)\b/i], ['ville', /\b(caf[ée]|ville|rue|bureau|paris|new york|tokyo|londres|london|lisbonne|lisbon|terrasse|city|street|coffee|office|studio|sc[èe]ne|stage)\b/i]]
/** L'ambiance vient du décor que la personne décrit. */
export const ambOf = (...s: (string | undefined)[]): Amb | null => { const t = s.filter(Boolean).join(' '); return AM.find(([, r]) => r.test(t))?.[0] ?? null }
/** Des mots qui demandent mieux qu'une appli. On les cherche sur l'appareil, rien n'est envoyé. */
export const distress = (s: string) => /\b(suicid|me tuer|en finir(?! avec (?:mes|les|la|le|mon|ce|cette) (?:dettes?|travaux|paperasse|procédure|dossier|études|clope|cigarette))|envie de mourir|veux mourir|voudrais mourir|voudrais être morte?|veux être morte?|plus envie de vivre(?! (?:ici|chez|avec|à|dans|en) )|veux plus vivre(?=\s*(?:[.!?,…]|$))|me faire du mal|kill myself|end (it all|my life)|want to die|wish i (?:was|were) dead|don[’']t want to live(?=\s*(?:[.!?,…]|anymore|any more|$))|hurt myself|self[- ]harm)/i.test(s)
const LOURD: Record<Lang, RegExp> = {
  fr: /(?:j[’']?(?:e n[’'])?en peux plus(?! (?:de |d[’'])(?!(?:ma vie|la vie)(?! (?:à|en|de|au|avec) ))(?:ce|cette|ces|mon|ma|mes|les|la|l[’']|son|sa|leur))|(?:je suis|suis|me sens) (?:\p{L}+ )?à bout(?! de (?:bras|souffle))|(?:plus|pas) la force|[àa] quoi bon|plus envie de rien|rien n[’']a (?:plus )?(?:de|aucun) sens|plus (?:aucun|de) sens|(?:envie de|voudrais|veux|aimerais|vais|juste) disparaître|(?:ne (?:plus|pas|jamais) me|plus jamais me) réveiller|tout est noir|un poids (?:pour|mort)|(?:mieux|tranquilles?|heureux|heureuses?) sans moi|plus d[’']espoir|aucun espoir|sans espoir|désespérée?|personne ne m[’']aime|je craque|je m[’']effondre|au bout du rouleau|je sombre|envie de tout lâcher|vide à l[’']intérieur|je me sens vide)/iu,
  en: /(?:can[’']?t (?:take (?:it|this)|do this|go on|cope) ?(?:anymore|any more)?|no (?:strength|energy|fight) left|what[’']?s the point|nothing matters|want to disappear|(?:not|never) wake up|everything is dark|(?:a|such a) burden|better off without me|no hope|feel(?:ing)? hopeless|nobody (?:loves|cares about) me|no one (?:loves|cares about) me|falling apart|end of my rope|empty inside|i give up on (?:everything|life)|breaking down)/i,
}
/** Des mots lourds : ni une preuve ni une peur à ranger. On pose une question, et on montre à qui parler. */
export const heavy = (s: string, l: Lang) => !distress(s) && LOURD[l].test(s)
const DUR: Record<Lang, RegExp> = {
  fr: /(?:(?:et|car|parce que|donc|mais|,)\s+)?(?:(?:je|j[’'])\s*(?:me\s+)?(?:suis|sens|trouve|chuis)|chuis)\s+(?:(?:vraiment|tellement|trop|si|juste|toujours|complètement|qu[’']une?|une?|la|le|vraie?|gros(?:se)?)\s+){0,3}(?:nul(?:le)?|bonne? à rien|idiote?|con(?:ne|ne)?|stupide|débile|moche|laide?|ratée?|minable|incapable|inutile|pathétique|ridicule|merde|échec|lâche|bête|pourrie?|mauvaise mère|mauvais père|dégueulasse|dégoûtante?)(?!\p{L})[^.;!?]*|(?:(?:et|car|parce que|donc|mais|,)\s+)?je (?:ne )?(?:vaux|sers à) rien[^.;!?]*|(?:(?:et|car|parce que|donc|mais|,)\s+)?je me (?:déteste|dégoûte|hais)[^.;!?]*/iu,
  en: /(?:(?:and|because|so|but|,)\s+)?i(?:[’']m| am| feel| look)\s+(?:(?:so|such|just|really|always|totally|completely|a|an)\s+){0,3}(?:useless|worthless|stupid|idiot|dumb|ugly|failure|pathetic|ridiculous|disgusting|incapable|loser|terrible (?:mom|mother|dad|father|person)|bad (?:mom|mother|dad|father|person)|not good enough|good for nothing)\b[^.;!?]*|(?:(?:and|because|so|but|,)\s+)?i (?:hate|loathe) myself[^.;!?]*|(?:(?:and|because|so|but|,)\s+)?i suck\b[^.;!?]*/i,
}
/** « Je suis nulle » n'est pas un fait. On rend ce qui s'est passé sans le jugement ; « fact » est vide s'il ne reste rien. */
export function harsh(s: string, l: Lang): { fact: string } | null { const x = clean(s); if (!DUR[l].test(x)) return null; const f = clean(x.replace(DUR[l], ' ').replace(/^\s*(?:et|car|parce que|donc|mais|and|because|so|but|,)\s+/i, '').replace(/\s+([,.])/g, '$1').replace(/[,\s]+(?:et|car|parce que|donc|mais|and|because|so|but)?\s*$/i, '')); return { fact: f.length > 7 ? sentence(f) : '' } }
const PEINE: Record<Lang, RegExp> = {
  fr: /(?<!\p{L})(?:pleur\p{L}*|larmes?|tristes?|tristesse|chagrin|peur|angoiss\p{L}*|paniqu\p{L}*|honte|coupable|fatiguée?|épuisée?|difficile|dur|dure|ratée?s?|échouée?|refus\p{L}*|abandonnée?|malade|hôpital|négatif|disputée?s?|dispute|crise|craquée?|suis tue?|manque|manquée?|perdue?|bafouill\p{L}*|bégay\p{L}*|trembl\p{L}*|figée?|bloquée?|(?<!pas )mal|seule?|(?:n[’'])?ai (?:pas|rien)|(?:ne |n[’'])\p{L}+ (?:pas|rien|plus)|pas (?:pu|osée?|réussi|fait|écrit|avancée?|dormi|bougée?|sortie?|eu)|rien (?:pu|fait|écrit|avancé|dit|réussi))(?!\p{L})/iu,
  en: /\b(?:cried|cry(?:ing)?|tears?|sad|grief|scared|afraid|anxious|anxiety|panic\w*|ashamed|guilty|tired|exhausted|hard|rough|awful|failed|rejected|refused|gave up|sick|hospital|negative|argu\w+|fight|fought|missed|lost|alone|lonely|didn[’']?t|couldn[’']?t|can[’']?t|wasn[’']?t|nothing (?:done|written|went)|stayed silent|kept quiet|stammer\w*|stutter\w*|froze|choked)\b/i,
}
const REMONTE: Record<Lang, RegExp> = {
  fr: /(?<!\p{L})(?:quand même|malgré|mais|pourtant|finalement|et puis|réussi à|j[’']ai (?:tenu|osé|demandé|dit|fini|fait face)|j[’']y suis allée?|soulag\p{L}*|mieux|fière?|fier)(?!\p{L})/iu,
  en: /\b(?:anyway|even though|but|still did|in the end|finally|i (?:held on|dared|asked|said|finished|went)|managed|relie\w+|better|proud)\b/i,
}
/** Une journée difficile, dite dans la preuve du soir : l'histoire l'accueille sans la maquiller. Un doute ne coûte rien : les phrases de ces soirs-là vont à tout le monde. */
export const peine = (s: string, l: Lang) => PEINE[l].test(s)
/** … et rien qui remonte dans la même phrase : elle reste au carnet, on ne la ressort pas comme un encouragement. */
export const sombre = (s: string, l: Lang) => peine(s, l) && !REMONTE[l].test(s)
const PERS = '(maman|papa|mamie|papi|papy|mère|père|sœur|soeur|frère|fils|fille|mari|femme|compagnon|compagne|grand-mère|grand-père|ami|amie|meilleure amie|meilleur ami|tante|oncle|cousin|cousine|chien|chienne|chat|chatte|mom|mum|dad|mother|father|sister|brother|son|daughter|husband|wife|partner|grandma|grandpa|grandmother|grandfather|friend|best friend|aunt|uncle|cousin|dog|cat)'
const RETROUVER: Record<Lang, RegExp> = {
  fr: new RegExp(`(?<!\\p{L})(?:reparl\\p{L}*|parler encore|revoi[rs]|entendre la voix de|retrouv\\p{L}*|serr\\p{L}*|une dernière fois|me manque)(?!\\p{L})(?:\\s+(?!(?:travail|emploi|relation|lien|liens|complicité|confiance|paix)(?!\\p{L}))\\S+){0,3}?\\s+${PERS}(?!\\p{L})|(?<!\\p{L})${PERS}(?!\\p{L}).*(?:me manque|une dernière fois)`, 'iu'),
  en: new RegExp(`\\b(?:talk to|speak to|see|hear|hug|hold|be with|miss)\\b.*\\b(?:my )?${PERS}\\b.*(?:again|one last time|one more time|$)`, 'i'),
}
/** « Reparler à maman » : une brouille, ou une absence ? On demande, on ne devine pas. */
export const loin = (s: string, l: Lang) => RETROUVER[l].test(s) && (l === 'fr' || /\b(?:again|one last time|one more time|miss)\b/i.test(s))
/** La place gardée pour quelqu'un : « Pour maman. » avec le mot de la personne, ou rien si elle ne l'a pas nommée. */
export function pourQui(s: string, l: Lang): string | null {
  const m = l === 'fr' ? s.match(new RegExp(`(?<!\\p{L})(?:(ma|mon|notre) )?${PERS}(?!\\p{L})`, 'iu')) : s.match(new RegExp(`\\b(?:(my|our) )?${PERS}\\b`, 'i')); if (!m) return null; const q = m[2].toLowerCase()
  if (l === 'fr') return /^(maman|papa|mamie|papi|papy)$/.test(q) ? `Pour ${q}.` : m[1] ? `Pour ${m[1].toLowerCase()} ${q}.` : null
  return m[1] ? `For ${m[1].toLowerCase()} ${q}.` : /^(mom|mum|dad|grandma|grandpa)$/.test(q) ? `For ${cap(q)}.` : null
}
const POIDS = /(?:\bkilos?\b|\bkg\b|\bpoids\b|maigrir|mincir|\btaille \d|calorie|\bpounds\b|\blbs?\b|\bweight\b|\bsize \d)/i
const UNITES: [RegExp, string][] = [[/^(?:€|euros?\b)/i, '€'], [/^(?:\$|dollars?\b)/i, '$'], [/^(?:km\b|kilomètres?\b|kilometers?\b)/i, 'km'], [/^(?:miles?\b)/i, 'miles'], [/^(abonné(?:e?s)?|followers?|subscribers?|clients?|clientes?|lecteurs?|lectrices?|readers?|pages?|mots|words|ventes?|sales|commandes?|orders?|exemplaires?|copies|livres|books|élèves?|students?|vidéos?|videos?|concerts?|séances?|sessions?|inscrits?|inscrites?|consultations?|vues|views)(?![\p{L}])/iu, '']]
/** Un vœu chiffré peut se compter, si la personne le demande. Jamais le poids. */
export function goalOf(s: string): { n: number; unit: string } | null {
  if (POIDS.test(s)) return null
  // une distance connue : on compte sa plus longue sortie
  const m = s.match(/(?<!\p{L})(semi[- ]?marathon|half[- ]marathon|semi|marathon)(?!\p{L})/iu); if (m && !/\d/.test(s)) return { n: /^(?:semi|half)/i.test(m[1]) ? 21 : 42, unit: 'km' }
  const pre = s.match(/([$€])\s?(\d[\d,.\s\u202f\u00a0]*)(k\b)?/i); const num = (x: string, k?: string) => { const y = x.trim().replace(/[\s\u202f\u00a0]/g, ''); const v = Number(/[.,]\d{3}(?!\d)/.test(y) ? y.replace(/[.,]/g, '') : y.replace(',', '.')); return v * (k ? 1000 : 1) }
  if (pre) { const n = num(pre[2], pre[3]); return n >= 2 ? { n, unit: pre[1] } : null }
  for (const m of s.matchAll(/(\d[\d\s\u202f\u00a0.,]*)(k\b|mille\b|thousand\b)?\s*(?=(\S.*)?$)/giu)) { const n = num(m[1], m[2]); const r = (m[3] ?? '').replace(/^(?:de |d[’']|d[’']autres |vrais? |vraies? |more |paid |new |nouveaux? |nouvelles? )/i, ''); if (!(n >= 2)) continue; for (const [x, u] of UNITES) { const q = r.match(x); if (q) return { n, unit: u || q[1].toLowerCase() } } }
  return null
}
/** « 10 000 € », « $10,000 », « 1 000 abonnés ». */
/** Le prochain palier d'un compteur : 1, 2 ou 5 fois une puissance de dix, jamais au-delà du but. */
export function palier(at: number, n: number): number | null { for (let k = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 2)); k < n; k *= 10) for (const m of [1, 2, 5]) if (m * k > at && m * k < n && m * k >= n / 50) return m * k; return at < n ? n : null }
export const amount = (n: number, unit: string, l: Lang) => { const f = new Intl.NumberFormat(l === 'fr' ? 'fr-FR' : 'en-US').format(n); return unit === '$' && l === 'en' ? '$' + f : unit === '€' && l === 'en' ? '€' + f : `${f} ${unit}` }

/** Le petit pas proposé (« ton CV ») devient ce qu'on note soi-même (« mon CV »). */
export function mine(s: string, l: Lang) {
  if (l === 'fr') return s.replace(/\btu\s+(ne |n[’'])?(te |t[’'])?(\p{L}+)/giu, (_, ne = '', te = '', v: string) => { const w = v === 'as' ? 'ai' : /[^s]es$/.test(v) && v !== 'es' ? v.slice(0, -1) : v; const me = te ? (/^t[’']/.test(te) ? 'm’' : 'me ') : ''; const h = ne + me + w; return (/^[aeiouyhâéèê]/i.test(h) ? 'j’' : 'je ') + h }).replace(/(?<![\p{L}])t[’'](?=\p{L})/giu, 'm’').replace(/(?<![\p{L}’'])(te|ton|ta|tes|toi)(?![\p{L}])/giu, (m) => ({ te: 'me', ton: 'mon', ta: 'ma', tes: 'mes', toi: 'moi' })[m.toLowerCase()] ?? m)
  return s.replace(/\bthank you\b/gi, 'thank\u0001').replace(/\byourself\b/gi, 'myself').replace(/\byou were\b/gi, 'I was').replace(/\byours\b/gi, 'mine').replace(/\byour\b/gi, 'my').replace(/\byou[’']re\b/gi, 'I’m').replace(/\b(scares|asked|made|just|for|to) you\b(?! want| dream| see| do)/gi, '$1 me').replace(/\byou\b/gi, 'I').replace(/\u0001/g, ' you')
}
