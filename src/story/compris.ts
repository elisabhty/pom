// « J'ai compris : courir. » : le sujet redit avec le verbe et le nom de la personne, quand on en est sûr. Sinon, le nom général du sujet.
import type { Lang } from './types.ts'
import { TOPICS, type Topic } from './topics.ts'
import { low, sesMots } from './words.ts'
type R = [RegExp, string | ((m: RegExpMatchArray, x: string) => string | null)][]
const B = '(?<![\\p{L}])', r = (s: string) => new RegExp(B + `(?:${s})`, 'iu')
/** Les proches, avec le bon possessif. */
const QUI: Record<string, string> = { sœur: 'ta sœur', soeur: 'ta sœur', frère: 'ton frère', mère: 'ta mère', maman: 'ta mère', père: 'ton père', papa: 'ton père', fille: 'ta fille', fils: 'ton fils', enfants: 'tes enfants', parents: 'tes parents', filles: 'tes filles', amis: 'tes amis', famille: 'ta famille', cousine: 'ta cousine', cousin: 'ton cousin', 'grand-mère': 'ta grand-mère', 'grand-père': 'ton grand-père', 'meilleure amie': 'ta meilleure amie' }
const AVEC = '(?:ma|mon|mes|notre) (grand-mère|grand-père|meilleure amie|s(?:œ|oe)ur|frère|mère|maman|père|papa|filles?|fils|enfants|parents|amis|famille|cousine?)(?!\\p{L})'
/** Les lieux à soi : leur possessif. */
const LIEU: Record<string, string> = { salon: 'ton', studio: 'ton', restaurant: 'ton', café: 'ton', cabinet: 'ton', atelier: 'ton', institut: 'ton', magasin: 'ton', local: 'ton', commerce: 'ton', centre: 'ton', boutique: 'ta', marque: 'ta', boîte: 'ta', entreprise: 'ton', agence: 'ton', école: 'ton', salle: 'ta', librairie: 'ta', boulangerie: 'ta', ferme: 'ta' }
const LX = Object.keys(LIEU).join('|')
/** Le verbe de la personne, pas un autre : reparler n'est pas renouer. */
const LIENS: Record<string, string> = { réconcili: 'te réconcilier avec ', renouer: 'renouer avec ', reparl: 'reparler à ', rapprocher: 'te rapprocher de ', retrouv: 'retrouver ', revoi: 'revoir ', appel: 'appeler ' }
const VILLE = '(à|au|aux|en) (?:la |l[’\'])?(\\p{Lu}[\\p{L}-]+(?: \\p{Lu}[\\p{L}-]+)?)'
const propre = (s: string) => new RegExp(B + s, 'u')
const FR: Partial<Record<Topic, R>> = {
  sport: [[r('semi'), 'courir ton semi'], [r('marathon'), 'courir ton marathon'], [r('cour(?:ir|s\\b)|course à pied|trail'), 'courir'], [r('nag(?:er|e\\b)|natation'), 'nager'], [r('escalad'), 'grimper'], [r('randonn'), 'marcher loin'], [r('muscu|force'), 'gagner en force'], [r('jeux olympiques|championnat|compétition'), 'préparer ta compétition']],
  study: [[r('concours'), 'réussir ton concours'], [r('permis'), 'avoir ton permis'], [r('examen|bac\\b|partiels?'), 'réussir ton examen'], [r('apprendre (l[’\']\\p{L}+|le \\p{L}+|la \\p{L}+)'), (m) => 'apprendre ' + m[1]], [r('(?:reprendre|finir|terminer) (?:mes|ses|des) études'), (m) => m[0].replace(/^reprendre.*/i, 'reprendre tes études').replace(/^(finir|terminer).*/i, 'finir tes études')], [r('diplôme|licence|master'), 'avoir ton diplôme']],
  write: [[r('(?:finir|terminer) (?:d[’\']écrire )?(?:mon|un) (?:premier )?(roman|livre|manuscrit|scénario|recueil)'), (m) => 'finir ton ' + m[1].toLowerCase()], [r('publier (?:mon|un) (?:premier )?(roman|livre|recueil)'), (m) => 'publier ton ' + m[1].toLowerCase()], [r('roman|livre|scénario|recueil'), (m) => 'écrire ton ' + m[0].toLowerCase()], [r('thèse'), 'écrire ta thèse']],
  create: [[r('beaux[- ]arts|école d[’\']art'), 'entrer dans ton école d’art'], [r('peind|peins|peinture'), 'peindre'], [r('dessin'), 'dessiner'], [r('danse'), 'danser'], [r('photo'), 'faire tes photos'], [r('théâtre|acteur|actrice|comédien'), 'jouer sur scène'], [r('coutur|coudre'), 'coudre'], [r('expos'), 'exposer ton travail']],
  sound: [[r('album'), 'sortir ton album'], [r('chant'), 'chanter'], [r('musique|chanson|guitare|piano'), 'faire de la musique']],
  film: [[r('court[- ]métrage'), 'finir ton court-métrage'], [r('film|cinéma'), 'faire ton film']],
  launch: [[r(`(?:deuxième|second) (${LX})`), (m) => (LIEU[m[1].toLowerCase()] === 'ta' ? `ouvrir ta deuxième ${m[1].toLowerCase()}` : /^(entreprise|agence|école)$/i.test(m[1]) ? null : `ouvrir ton deuxième ${m[1].toLowerCase()}`)], [r(`ouvr\\p{L}* (?:\\p{L}+ ){1,3}(${LX})(?!\\p{L})`), (m) => `ouvrir ${LIEU[m[1].toLowerCase()]} ${m[1].toLowerCase()}`], [r(`(?:lanc|cré|mont)\\p{L}* (?:\\p{L}+ ){1,3}(${LX})(?!\\p{L})`), (m) => `lancer ${LIEU[m[1].toLowerCase()]} ${m[1].toLowerCase()}`], [r('viv?[res]+ de (?:ma|mon|mes|ce que)'), 'vivre de ce que tu fais'], [r('freelance|à mon compte|indépendante?'), 'te mettre à ton compte']],
  clients: [[r('retraite(?: (?:de |d[’\'])\\p{L}+)?'), (m) => 'remplir ta ' + m[0].toLowerCase()], [r('stage|atelier'), (m) => 'remplir tes ' + m[0].toLowerCase() + 's'], [r('agenda|planning'), 'remplir ton agenda']],
  build: [[r('jeu'), 'sortir ton jeu'], [r('appli'), 'sortir ton appli'], [r('site'), 'faire ton site'], [r('robot'), 'fabriquer ton robot'], [r('meuble'), 'fabriquer ton meuble']],
  sell: [[r(`(?:vendre|céder|revendre) (?:mon|ma) (${LX})`), (m) => `vendre ${LIEU[m[1].toLowerCase()]} ${m[1].toLowerCase()}`], [r('(?:vendre|revendre) (?:mon|ma|notre) (maison|appartement)'), (m) => 'vendre ' + (/maison/i.test(m[1]) ? 'ta maison' : 'ton appartement')]],
  job: [[r('cdi\\b'), 'décrocher un CDI'], [r('retrouver (?:du|un) (?:travail|emploi|boulot|job)'), 'retrouver du travail'], [r('promotion|promue?'), 'avoir ta promotion'], [r('stage'), 'trouver un stage'], [r('alternance'), 'trouver une alternance'], [r('changer de (?:travail|boulot|métier|job)|reconver'), 'changer de travail'], [r('travaill|travail|emploi|boulot|job|poste'), 'trouver un travail qui te va']],
  audience: [[r('consultations?'), 'vivre de tes consultations'], [r('podcast'), 'faire vivre ton podcast'], [r('chaîne|youtube|vidéos'), 'faire vivre ta chaîne']],
  earn: [[r('augmentation'), 'avoir ton augmentation']],
  save: [[r('dettes?|rembours|crédit'), 'rembourser'], [r('de côté|épargn|économis'), 'mettre de côté']],
  couple: [[r('mari(?:er|age)|épous'), 'te marier']],
  family: [[r(`(?:partir|pars|voyage|week-end|voir la mer|vacances).*${AVEC}`), (m) => 'partir avec ' + QUI[m[1].toLowerCase()]], [r(`(réconcili|renouer|reparl|rapprocher|retrouv|revoi|appel).*${AVEC}`), (m) => LIENS[m[1].toLowerCase()] + QUI[m[2].toLowerCase()]], [r('(réconcili|renouer|reparl|rapprocher|retrouv|revoi|appel).*(maman|papa)'), (m) => LIENS[m[1].toLowerCase()] + (/maman/i.test(m[2]) ? 'ta mère' : 'ton père')]],
  habit: [[r('fum|cigarette'), 'arrêter de fumer'], [r('scroll|écran|téléphone'), 'lâcher ton téléphone'], [r('me lev\\p{L}+ (?:plus )?tôt'), 'te lever plus tôt'], [r('sucre'), 'lever le pied sur le sucre']],
  peace: [[r('congés?'), 'prendre un vrai congé'], [r('stress'), 'moins stresser'], [r('ralentir'), 'ralentir']],
  buy: [[r('maison'), 'acheter ta maison'], [r('appart|studio'), 'acheter ton appartement']],
  move: [[r('appart|studio|t[1-5]\\b'), 'trouver ton appartement']],
  trip: [[r('tour du monde'), 'faire le tour du monde']],
}
const PLACE = 'salon|studio|bakery|shop|store|restaurant|café|cafe|coffee shop|practice|school|gym'
const EN: Partial<Record<Topic, R>> = {
  sport: [[r('half[- ]marathon'), 'running your half marathon'], [r('marathon'), 'running your marathon'], [r('run(?:ning)?\\b'), 'running'], [r('swim'), 'swimming'], [r('climb'), 'climbing'], [r('strong|gym'), 'getting stronger']],
  study: [[r('(nursing|med|medical|art|law|grad) school'), (m) => `getting into ${m[1].toLowerCase()} school`], [r('driver|driving|license'), 'getting your license'], [r('exam|bar\\b'), 'passing your exam'], [r('(?:learn|speak|fluent in) (spanish|french|english|japanese|korean|italian|german|portuguese|arabic)'), (m) => `learning ${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()}`], [r('degree|graduat'), 'getting your degree']],
  write: [[r('(?:finish|complete)\\w* (?:my|a) (?:first )?(novel|book|memoir|screenplay)'), (m) => `finishing your ${m[1].toLowerCase()}`], [r('publish\\w* (?:my|a) (?:first )?(novel|book|memoir)'), (m) => `publishing your ${m[1].toLowerCase()}`], [r('novel|book|memoir|screenplay'), (m) => `writing your ${m[0].toLowerCase()}`]],
  sound: [[r('album'), 'releasing your album'], [r('music|song|guitar|piano'), 'making music']],
  film: [[r('film|movie'), 'making your film']],
  build: [[r('game'), 'releasing your game'], [r('app'), 'launching your app']],
  create: [[r('paint'), 'painting'], [r('draw'), 'drawing'], [r('danc'), 'dancing'], [r('photo'), 'taking your photos'], [r('act(?:ing|or|ress)|theater'), 'acting']],
  launch: [[r(`second (${PLACE})`), (m) => `opening your second ${m[1].toLowerCase()}`], [r(`open\\w* (?:\\p{L}+ ){1,3}(${PLACE})(?!\\p{L})`), (m) => `opening your ${m[1].toLowerCase()}`], [r('(?:start|launch|build|grow)\\w* (?:\\p{L}+ ){1,3}(business|company|brand|studio|agency)(?!\\p{L})'), (m) => `starting your ${m[1].toLowerCase()}`], [r('freelanc|self[- ]employed'), 'working for yourself']],
  sell: [[r('sell\\w* (?:my|our) (business|company|house|home|agency|shop|store)'), (m) => `selling your ${m[1].toLowerCase()}`]],
  job: [[r('promot'), 'getting promoted'], [r('internship'), 'finding an internship'], [r('new (?:job|role)|change (?:jobs|careers)'), 'changing jobs']],
  earn: [[r('raise\\b'), 'getting your raise']],
  save: [[r('debt|pay(?:ing)? off|loan'), 'paying it off'], [r('sav(?:e|ed|ing)|aside'), 'saving up']],
  couple: [[r('marr|wedding'), 'getting married']],
  habit: [[r('smok|cigarette|vap'), 'quitting smoking'], [r('scroll|phone|screen'), 'putting your phone down'], [r('wak\\w+ up early|get up early'), 'getting up earlier']],
  buy: [[r('house|home'), 'buying your house'], [r('condo|apartment'), 'buying your apartment']],
  move: [[r('apartment'), 'finding your apartment']],
  trip: [[r('around the world'), 'going around the world']],
}
/** Dit au plus près de ses mots ; toujours à la deuxième personne, jamais pour un vœu fragile. */
export function compris(k: Topic, text: string, l: Lang): string {
  const x = text.trim(), base = low(TOPICS[k][l].name); if (TOPICS[k].soft || /^que\b/i.test(x)) return base
  const eux = sesMots(x, l); if (eux) return eux
  // une ville ou un pays, repris tel qu'elle l'a écrit
  const v = (k === 'trip' || k === 'move') && (l === 'fr' ? x.match(propre(VILLE)) : x.match(/\b(?:to|in) (\p{Lu}[\p{L}-]+(?: \p{Lu}[\p{L}-]+)?)/u)); /* « seul », c'est parfois tout le vœu */ const seul = (l === 'fr' ? x.match(/(?<!\p{L})(?:toute? )?seule?(?!\p{L})/iu)?.[0].toLowerCase() : /\b(?:alone|on my own|by myself|solo)\b/i.test(x) ? 'on your own' : '') ?? ''; if (v) return l === 'fr' ? `${k === 'trip' ? 'partir' : 'vivre'}${seul ? ` ${seul}` : ''} ${v[0].trim()}` : `${k === 'trip' ? 'going' : 'moving'} to ${v[1]}${seul ? ` ${seul}` : ''}`
  for (const [q, f] of (l === 'fr' ? FR : EN)[k] ?? []) { const m = x.match(q); if (!m || !f) continue; const y = typeof f === 'string' ? f : f(m, x); if (y && !/undefined/.test(y)) return y }
  return base
}
