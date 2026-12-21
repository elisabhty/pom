import type { Feel, Lang, Theme } from '../data/content'

const fr = {
  tabs: { today: 'Aujourd’hui', meadow: 'Prairie', moments: 'Moments', journal: 'Journal' },
  theme: { work: 'Travail', love: 'Amour', money: 'Argent', self: 'Confiance', home: 'Maison', travel: 'Voyage' } as Record<Theme, string>,
  feel: { calm: 'Le calme', free: 'La liberté', proud: 'La fierté', loved: 'L’amour', safe: 'La sécurité', alive: 'La joie' } as Record<Feel, string>,
  feelIn: { calm: 'du calme', free: 'de la liberté', proud: 'de la fierté', loved: 'de l’amour', safe: 'de la sécurité', alive: 'de la joie' } as Record<Feel, string>,
  stage: ['Graine', 'Pousse', 'Bouton', 'Fleur', 'Aigrette'],
  close: 'Fermer', back: 'Retour', cont: 'Continuer', cancel: 'Annuler', save: 'Enregistrer', undo: 'Annuler', later: 'Plus tard', done: 'C’est fait', del: 'Supprimer', share: 'Partager', edit: 'Modifier',
  you: 'toi',
  onb: {
    hi: 'Moi, c’est Pom.', hiSub: 'Confie-moi un vœu, souffle, et on le fait pousser ensemble. Un petit pas par jour.', start: 'On commence', legal: 'En continuant, tu acceptes les conditions et la confidentialité.',
    name: 'Comment tu t’appelles ?', namePh: 'Ton prénom',
    themes: (n: string) => `Tu rêves de quoi${n ? `, ${n}` : ''} ?`, themesSub: 'Choisis tout ce qui compte pour toi.',
    feel: 'Quand ce sera là, tu veux ressentir quoi ?', feelSub: 'C’est ce qu’on ira chercher, au fond.',
    wish: 'Ton premier vœu', wishSub: 'Écris-le au présent, comme si c’était déjà là.', wishPh: 'Je…', ideas: 'Des idées',
    tense: 'Essaie sans « je veux » : raconte-le comme si c’était arrivé.',
    when: 'On se retrouve quand ?', whenSub: 'Deux minutes par jour suffisent. Pom t’attend à cette heure-là.', morning: 'Le matin', noon: 'À midi', evening: 'Le soir', remind: 'Me le rappeler', remindSub: 'Une notification douce par jour, jamais plus.',
    planT: (n: string) => (n ? `Ta première semaine, ${n}` : 'Ta première semaine'),
    plan: [['Aujourd’hui', 'Ta graine est plantée.'], ['Demain', 'Elle sort de terre.'], ['Jour 3', 'Un bouton se forme.'], ['Jour 7', 'Ta première fleur s’ouvre.']],
    planCta: 'Voir ma prairie',
    skip: 'Passer',
  },
  blow: {
    title: 'Souffle ton vœu', titleDaily: 'Dis-le, puis souffle', near: 'Approche le téléphone de ta bouche et souffle doucement.', allow: 'Activer le micro', why: 'Le micro sert seulement à sentir ton souffle. Rien n’est enregistré, rien ne sort du téléphone.',
    hold: 'Ou garde le doigt sur Pom', holdOnly: 'Garde le doigt sur Pom pour souffler', keep: 'Continue…', gone: 'Il est parti.', goneSub: 'Il va pousser dans ta prairie.', goneDaily: 'C’est semé pour aujourd’hui.', denied: 'Le micro est coupé. Tu peux garder le doigt sur Pom, ça marche aussi.',
    holdBtn: 'Souffler en gardant le doigt appuyé',
  },
  today: {
    morning: 'Bonjour', day: 'Coucou', evening: 'Bonsoir', night: 'Douce nuit',
    ritual: 'Ton rituel', left: (n: number): string => (n === 3 ? 'Trois petits gestes' : n === 2 ? 'Encore deux gestes' : n === 1 ? 'Plus qu’un geste' : 'Tout est fait pour aujourd’hui'),
    listen: 'Écouter ton moment', listenSub: (d: string) => `${d} avec Pom`, breathe: 'Souffler ta phrase', step: 'Ton petit pas', doneAt: 'Fait',
    streak: (n: number) => (n === 1 ? '1 jour' : `${n} jours`), streakA: (n: number) => `Série : ${n} jour${n > 1 ? 's' : ''} d’affilée`,
    say0: ['Prends deux minutes, je suis là.', 'Un souffle, et la journée change un peu.', 'On commence par quoi ?'], say1: ['Ça repousse, tu vois ?', 'Je sens la différence.'], say2: ['Encore un, et je serai tout rond.', 'Presque tout doux.'], say3: ['Regarde-moi ça, tout rond !', 'À demain. Je garde ta graine au chaud.'], sayNight: ['Chut… je dors à moitié.', 'La graine travaille la nuit.'], tap: ['Hihi !', 'Ça chatouille.', 'Doucement, mes graines !'],
    phrase: 'Ta phrase du jour', wish: 'Ton vœu', grew: 'a poussé aujourd’hui', other: 'Un autre pas', week: 'Ta semaine', forgive: 'Un jour manqué ? Rien ne fane ici.', noWish: 'Ta prairie attend un vœu', noWishBtn: 'Écrire un vœu',
    allDone: 'Pom est tout rond.', allDoneSub: 'Tes trois gestes sont faits. Ton vœu a pris un jour de plus.',
  },
  meadow: {
    title: 'Ta prairie', add: 'Nouveau vœu', growing: 'En train de pousser', came: 'Arrivés', empty: 'Rien n’a encore poussé ici.', emptySub: 'Écris un vœu, souffle dessus, et reviens demain voir.', days: (n: number) => (n <= 1 ? `${n} jour` : `${n} jours`),
    next: (n: number, s: string) => `${s} dans ${n} jour${n > 1 ? 's' : ''}`, ripe: 'Prête à s’envoler', main: 'Vœu du moment', setMain: 'En faire mon vœu du moment', arrived: 'C’est arrivé', arrivedT: 'C’est arrivé !', arrivedSub: 'Garde une trace : qu’est-ce qui s’est passé ?', arrivedPh: 'Raconte en deux mots…', since: (d: string) => `Semé le ${d}`, on: (d: string) => `Arrivé le ${d}`, deleted: 'Vœu supprimé', plant: 'Souffler et planter', newT: 'Un nouveau vœu', theme: 'C’est pour quoi ?', limit: 'Avec Pom+, plante autant de vœux que tu veux.', care: (n: number) => (n <= 1 ? 'Tu en as pris soin aujourd’hui.' : `Tu en as pris soin ${n} jours.`),
  },
  voice: {
    t: 'Ta voix', sub: 'Dis ton vœu avec ta voix. Tu l’entendras au milieu de ton moment.', rec: 'Enregistrer ma voix', stop: 'Terminer', play: 'Écouter', redo: 'Recommencer', local: 'L’enregistrement reste sur ton iPhone.', saved: 'Ta voix est dans ton moment.', no: 'Le micro est coupé. Tu peux l’activer dans Réglages > Pom.', live: 'Ça enregistre…',
  },
  moments: {
    title: 'Moments', sub: 'Ferme les yeux, Pom te raconte.', all: 'Tous', mine: 'Sur mesure', own: 'Une histoire rien qu’à toi', ownSub: 'Trois détails, et Pom écrit la journée où ton vœu est là.', ownCta: 'Écrire mon histoire', dur: (s: number) => `${Math.floor(s / 60)} min ${String(Math.floor((s % 60) / 5) * 5).padStart(2, '0')}`, heard: (n: number) => (n === 1 ? 'Écouté une fois' : `Écouté ${n} fois`), nev: 'Pas encore écouté',
    names: { work: 'Un mardi qui te ressemble', love: 'Deux tasses sur la table', money: 'La fin du mois, tranquille', self: 'Bonjour, toi', home: 'La clé tourne', travel: 'Du sable plein les chaussures' } as Record<Theme, string>,
    listen: 'Écouter', read: 'Lire', reads: 'À lire en musique',
  },
  story: {
    t: 'Ton histoire', where: 'Où es-tu ?', whereP: 'à Lisbonne, dans ma cuisine…', who: 'Qui est avec toi ?', whoP: 'ma sœur, Karim, personne…', what: 'Un détail que tu sens ou que tu entends', whatP: 'le café, la pluie sur la vitre…', make: 'Écrire mon histoire', making: 'Pom écrit…', again: 'Réécrire', keep: 'Garder', kept: 'Gardée dans tes moments', noone: 'personne',
  },
  player: { you: 'C’est ta voix', say: 'Dis-le à voix haute', add: 'Enregistrer ma voix', music: 'Musique', text: 'Texte', play: 'Lire', pause: 'Pause', back: 'Reculer de 10 secondes', fwd: 'Avancer de 10 secondes', end: 'Bien joué.', endSub: 'Reste encore un peu, ou repars avec ton petit pas.', finish: 'Terminer', pos: 'Position' },
  journal: {
    title: 'Journal', sub: 'Les petits signes, ça se note.', add: 'Noter un signe', ph: 'Écris ici…', how: 'Tu te sens comment ?', moods: ['Lourd', 'Bof', 'Ça va', 'Bien', 'Rayonnant'], empty: 'Ton premier signe t’attend.', emptySub: 'Un détail suffit : un sourire, une réponse, une idée.', another: 'Une autre question', deleted: 'Signe supprimé', stepDone: 'Petit pas', arrived: 'Vœu arrivé', month: 'Ce mois-ci', count: (n: number) => (n === 0 ? 'Rien pour l’instant' : n === 1 ? '1 signe' : `${n} signes`),
  },
  set: {
    title: 'Réglages', profile: 'Toi', name: 'Prénom', lang: 'Langue', remind: 'Rappel du jour', at: 'Heure', sound: 'Sons', haptics: 'Vibrations', music: 'Musique dans les moments', plus: 'Pom+', plusOn: 'Actif', plusOff: 'Découvrir', manage: 'Gérer l’abonnement', restore: 'Restaurer mes achats', restored: 'Tes achats sont à jour.', export: 'Exporter mes vœux et mon journal', replay: 'Revoir l’accueil', wipe: 'Tout effacer', wipeT: 'Tout effacer ?', wipeSub: 'Tes vœux, ton journal et ta voix seront supprimés de cet iPhone. On ne pourra pas les récupérer.', wipeOk: 'Tout effacer', privacy: 'Confidentialité', terms: 'Conditions', web: 'Les rappels arrivent avec l’appli iPhone.', denied: 'Les notifications sont coupées pour Pom. Active-les dans Réglages.', care: 'Pom aide à garder le cap, il ne remplace pas un soin. Si tu traverses un moment difficile, parles-en à quelqu’un de confiance ou à un professionnel de santé.', data: 'Tes données', app: 'L’appli', local: 'Tout reste sur ton iPhone.', version: 'Version',
  },
  plus: {
    t: 'Fais pousser toute la prairie', sub: 'Pom+ ouvre tout, sans rien enlever à ton rituel gratuit.', perks: [['Autant de vœux que tu veux', 'Une prairie entière, pas une seule graine.'], ['Tous les moments', 'Les six univers, avec ta voix dedans.'], ['Des histoires sur mesure', 'Pom écrit la journée où ton vœu est là.']],
    year: 'Un an', month: 'Un mois', per: (p: string) => `soit ${p} par mois`, trial: '7 jours offerts', tl: [['Aujourd’hui', 'Tu ouvres tout, sans payer.'], ['Jour 5', 'Pom te prévient avant la fin.'], ['Jour 7', 'L’abonnement commence. Tu peux arrêter avant.']], ctaTrial: 'Essayer 7 jours offerts', cta: 'Continuer', after: (p: string) => `Puis ${p} par an. Tu arrêtes quand tu veux.`, monthly: (p: string) => `${p} par mois. Tu arrêtes quand tu veux.`, no: 'Rester en gratuit', preview: 'Aperçu web : aucun paiement ici, Pom+ s’active juste pour tester.', on: 'Pom+ est ouvert', err: 'L’achat n’a pas abouti. Rien n’a été débité.', best: 'Le plus doux',
  },
  shareCard: { t: 'À partager', sub: 'Une image prête pour ta story.', wish: 'Mon vœu', phrase: 'Ma phrase', save: 'Partager l’image', by: 'Semé avec Pom' },
  notif: (n: string) => [
    [n ? `${n}, c’est l’heure` : 'C’est l’heure', 'Deux minutes avec Pom, et ta graine prend un jour de plus.'], ['Pom t’attend dans l’herbe', 'Un souffle, une phrase, un petit pas.'], ['Ta graine a soif', 'Viens lui dire ta phrase du jour.'], ['Ferme les yeux deux minutes', 'Pom a une journée à te raconter.'], ['Un petit pas aujourd’hui ?', 'Le plus petit compte aussi.'], ['Ça pousse, chez toi', 'Viens voir où en est ton vœu.'], ['Et si tu soufflais un coup ?', 'Pom a remis toutes ses graines.'],
  ],
}
type Dict = typeof fr
const en: Dict = {
  tabs: { today: 'Today', meadow: 'Meadow', moments: 'Moments', journal: 'Journal' },
  theme: { work: 'Work', love: 'Love', money: 'Money', self: 'Confidence', home: 'Home', travel: 'Travel' },
  feel: { calm: 'Calm', free: 'Freedom', proud: 'Pride', loved: 'Love', safe: 'Safety', alive: 'Joy' },
  feelIn: { calm: 'calm', free: 'freedom', proud: 'pride', loved: 'love', safe: 'safety', alive: 'joy' },
  stage: ['Seed', 'Sprout', 'Bud', 'Flower', 'Puffball'],
  close: 'Close', back: 'Back', cont: 'Continue', cancel: 'Cancel', save: 'Save', undo: 'Undo', later: 'Later', done: 'Done', del: 'Delete', share: 'Share', edit: 'Edit',
  you: 'you',
  onb: {
    hi: 'Hi, I’m Pom.', hiSub: 'Tell me a wish, blow, and we’ll grow it together. One small step a day.', start: 'Let’s begin', legal: 'By continuing, you accept the terms and privacy policy.',
    name: 'What’s your name?', namePh: 'Your first name',
    themes: (n) => `What are you dreaming of${n ? `, ${n}` : ''}?`, themesSub: 'Pick everything that matters to you.',
    feel: 'When it’s here, what do you want to feel?', feelSub: 'That’s what we’re really after.',
    wish: 'Your first wish', wishSub: 'Write it in the present, as if it’s already here.', wishPh: 'I…', ideas: 'Ideas',
    tense: 'Try it without “I want”: tell it as if it already happened.',
    when: 'When should we meet?', whenSub: 'Two minutes a day is enough. Pom will be waiting.', morning: 'Morning', noon: 'Midday', evening: 'Evening', remind: 'Remind me', remindSub: 'One gentle notification a day, never more.',
    planT: (n) => (n ? `Your first week, ${n}` : 'Your first week'),
    plan: [['Today', 'Your seed is planted.'], ['Tomorrow', 'It breaks through.'], ['Day 3', 'A bud appears.'], ['Day 7', 'Your first flower opens.']],
    planCta: 'See my meadow',
    skip: 'Skip',
  },
  blow: {
    title: 'Blow your wish', titleDaily: 'Say it, then blow', near: 'Bring your phone close and blow softly.', allow: 'Turn on the mic', why: 'The mic is only used to feel your breath. Nothing is recorded, nothing leaves your phone.',
    hold: 'Or hold your finger on Pom', holdOnly: 'Hold your finger on Pom to blow', keep: 'Keep going…', gone: 'Off it goes.', goneSub: 'It will grow in your meadow.', goneDaily: 'Planted for today.', denied: 'The mic is off. Holding your finger on Pom works too.',
    holdBtn: 'Blow by pressing and holding',
  },
  today: {
    morning: 'Morning', day: 'Hello', evening: 'Evening', night: 'Good night',
    ritual: 'Your ritual', left: (n) => (n === 3 ? 'Three small things' : n === 2 ? 'Two to go' : n === 1 ? 'One to go' : 'All done for today'),
    listen: 'Listen to your moment', listenSub: (d) => `${d} with Pom`, breathe: 'Blow your affirmation', step: 'Your small step', doneAt: 'Done',
    streak: (n) => (n === 1 ? '1 day' : `${n} days`), streakA: (n) => `Streak: ${n} day${n > 1 ? 's' : ''} in a row`,
    say0: ['Take two minutes, I’m right here.', 'One breath, and the day shifts a little.', 'Where do we start?'], say1: ['It’s growing back, see?', 'I can feel the difference.'], say2: ['One more and I’ll be all fluffed up.', 'Almost there. So fluffy.'], say3: ['Look at me, all fluffed up!', 'See you tomorrow. I’ll keep your seed warm.'], sayNight: ['Shh… I’m half asleep.', 'Seeds do their work at night.'], tap: ['Hehe!', 'That tickles.', 'Easy, my seeds!'],
    phrase: 'Today’s affirmation', wish: 'Your wish', grew: 'grew today', other: 'Another step', week: 'Your week', forgive: 'Missed a day? Nothing wilts here.', noWish: 'Your meadow is waiting for a wish', noWishBtn: 'Write a wish',
    allDone: 'Pom is all fluffed up.', allDoneSub: 'You did all three. Your wish is one day taller.',
  },
  meadow: {
    title: 'Your meadow', add: 'New wish', growing: 'Growing', came: 'Came true', empty: 'Nothing has grown here yet.', emptySub: 'Write a wish, blow on it, and come back tomorrow.', days: (n) => (n === 1 ? '1 day' : `${n} days`),
    next: (n, s) => `${s} in ${n} day${n > 1 ? 's' : ''}`, ripe: 'Ready to fly', main: 'Current wish', setMain: 'Make this my current wish', arrived: 'It came true', arrivedT: 'It came true!', arrivedSub: 'Keep a trace: what happened?', arrivedPh: 'In a few words…', since: (d) => `Planted ${d}`, on: (d) => `Came true ${d}`, deleted: 'Wish deleted', plant: 'Blow and plant', newT: 'A new wish', theme: 'What is it about?', limit: 'With Pom+, plant as many wishes as you like.', care: (n) => (n <= 1 ? 'You took care of it today.' : `You’ve taken care of it for ${n} days.`),
  },
  voice: {
    t: 'Your voice', sub: 'Say your wish in your own voice. You’ll hear it in the middle of your moment.', rec: 'Record my voice', stop: 'Finish', play: 'Listen', redo: 'Start over', local: 'The recording stays on your iPhone.', saved: 'Your voice is in your moment.', no: 'The mic is off. You can turn it on in Settings > Pom.', live: 'Recording…',
  },
  moments: {
    title: 'Moments', sub: 'Close your eyes, Pom will tell you.', all: 'All', mine: 'Made for you', own: 'A story that’s only yours', ownSub: 'Three details, and Pom writes the day your wish is here.', ownCta: 'Write my story', dur: (s) => `${Math.floor(s / 60)}:${String(Math.floor((s % 60) / 5) * 5).padStart(2, '0')} min`, heard: (n) => (n === 1 ? 'Played once' : `Played ${n} times`), nev: 'Not played yet',
    names: { work: 'A Tuesday that feels like you', love: 'Two cups on the table', money: 'End of the month, at ease', self: 'Hi, you', home: 'The key turns', travel: 'Shoes full of sand' },
    listen: 'Listen', read: 'Read', reads: 'Read along with music',
  },
  story: {
    t: 'Your story', where: 'Where are you?', whereP: 'in Lisbon, in my kitchen…', who: 'Who is with you?', whoP: 'my sister, Sam, no one…', what: 'Something you smell or hear', whatP: 'coffee, rain on the window…', make: 'Write my story', making: 'Pom is writing…', again: 'Rewrite', keep: 'Keep', kept: 'Saved to your moments', noone: 'no one',
  },
  player: { you: 'This is your voice', say: 'Say it out loud', add: 'Record my voice', music: 'Music', text: 'Text', play: 'Play', pause: 'Pause', back: 'Back 10 seconds', fwd: 'Forward 10 seconds', end: 'Well done.', endSub: 'Stay a little longer, or head off with your small step.', finish: 'Finish', pos: 'Position' },
  journal: {
    title: 'Journal', sub: 'Small signs are worth writing down.', add: 'Note a sign', ph: 'Write here…', how: 'How do you feel?', moods: ['Heavy', 'Meh', 'Okay', 'Good', 'Glowing'], empty: 'Your first sign is waiting.', emptySub: 'One detail is enough: a smile, a reply, an idea.', another: 'Another question', deleted: 'Sign deleted', stepDone: 'Small step', arrived: 'Wish came true', month: 'This month', count: (n) => (n === 0 ? 'Nothing yet' : n === 1 ? '1 sign' : `${n} signs`),
  },
  set: {
    title: 'Settings', profile: 'You', name: 'First name', lang: 'Language', remind: 'Daily reminder', at: 'Time', sound: 'Sounds', haptics: 'Haptics', music: 'Music in moments', plus: 'Pom+', plusOn: 'Active', plusOff: 'Discover', manage: 'Manage subscription', restore: 'Restore purchases', restored: 'Your purchases are up to date.', export: 'Export my wishes and journal', replay: 'Replay the welcome', wipe: 'Erase everything', wipeT: 'Erase everything?', wipeSub: 'Your wishes, journal and voice will be removed from this iPhone. They can’t be recovered.', wipeOk: 'Erase everything', privacy: 'Privacy', terms: 'Terms', web: 'Reminders come with the iPhone app.', denied: 'Notifications are off for Pom. Turn them on in Settings.', care: 'Pom helps you stay on course. It is not a treatment. If you’re going through a hard time, talk to someone you trust or a health professional.', data: 'Your data', app: 'The app', local: 'Everything stays on your iPhone.', version: 'Version',
  },
  plus: {
    t: 'Grow the whole meadow', sub: 'Pom+ opens everything, and your free ritual stays free.', perks: [['As many wishes as you like', 'A whole meadow, not a single seed.'], ['Every moment', 'All six worlds, with your voice inside.'], ['Stories made for you', 'Pom writes the day your wish is here.']],
    year: 'One year', month: 'One month', per: (p) => `that’s ${p} a month`, trial: '7 days free', tl: [['Today', 'Everything opens. You pay nothing.'], ['Day 5', 'Pom lets you know before it ends.'], ['Day 7', 'Your plan starts. You can cancel before.']], ctaTrial: 'Try 7 days free', cta: 'Continue', after: (p) => `Then ${p} a year. Cancel anytime.`, monthly: (p) => `${p} a month. Cancel anytime.`, no: 'Stay on free', preview: 'Web preview: no payment here, Pom+ just turns on for testing.', on: 'Pom+ is open', err: 'The purchase didn’t go through. You were not charged.', best: 'Best value',
  },
  shareCard: { t: 'Share it', sub: 'An image ready for your story.', wish: 'My wish', phrase: 'My affirmation', save: 'Share the image', by: 'Planted with Pom' },
  notif: (n) => [
    [n ? `${n}, it’s time` : 'It’s time', 'Two minutes with Pom, and your seed grows a day.'], ['Pom is waiting in the grass', 'One breath, one affirmation, one small step.'], ['Your seed is thirsty', 'Come tell it today’s affirmation.'], ['Close your eyes for two minutes', 'Pom has a day to tell you about.'], ['One small step today?', 'The tiniest one counts too.'], ['Something’s growing', 'Come see how your wish is doing.'], ['How about one good breath?', 'Pom has all its seeds back.'],
  ],
}
export const DICT: Record<Lang, Dict> = { fr, en }
export type { Dict }
