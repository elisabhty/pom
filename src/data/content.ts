// Tout le contenu écrit de Pom, en français et en anglais (US). Les phrases françaises évitent les accords genrés.
export type Theme = 'work' | 'love' | 'money' | 'self' | 'home' | 'travel'
export type Feel = 'calm' | 'free' | 'proud' | 'loved' | 'safe' | 'alive'
export type Lang = 'fr' | 'en'
export const THEMES: Theme[] = ['work', 'love', 'money', 'self', 'home', 'travel']
export const FEELS: Feel[] = ['calm', 'free', 'proud', 'loved', 'safe', 'alive']

type Pack = { affirm: string[]; step: string[]; wish: string[] }

export const CONTENT: Record<Lang, Record<Theme, Pack>> = {
  fr: {
    work: {
      wish: ['Je fais un travail qui me ressemble.', 'On me confie le projet que je voulais.', 'Je vis de ce que je crée.'],
      affirm: [
        'Ma place, je la prends.', 'Ce que je sais faire a de la valeur.', 'Je parle, et ma voix compte.', 'Je peux apprendre ce que je ne sais pas encore.',
        'Je termine ce qui compte, le reste attend.', 'Mon travail avance, même les jours lents.', 'Je demande ce que je vaux.', 'Une porte s’ouvre quand je frappe.',
        'Je commence, même si ce n’est pas parfait.', 'Mes idées méritent d’exister.',
      ],
      step: [
        'Écris un message à une personne dont le métier te fait envie.', 'Note trois choses que tu as bien faites cette semaine.', 'Ajoute une ligne à ton CV, même petite.',
        'Bloque trente minutes demain pour ton projet à toi.', 'Dis une idée à voix haute aujourd’hui, en réunion ou à quelqu’un.', 'Range ton bureau, juste la moitié.',
        'Repère une offre, sans postuler. Regarde ce qui t’attire.',
      ],
    },
    love: {
      wish: ['Je partage ma vie avec quelqu’un qui me fait du bien.', 'On se parle vraiment, tous les deux.', 'Je m’entoure de personnes qui restent.'],
      affirm: [
        'Je mérite un amour simple.', 'Je n’ai pas à deviner pour qu’on m’aime.', 'Je sais donner, je sais recevoir.', 'Les bonnes personnes me trouvent quand je me montre.',
        'Mon cœur est ouvert, et il est à moi.', 'Je dis ce que je ressens, doucement.', 'Je garde ma taille, même pour plaire.', 'La tendresse a sa place dans ma vie.',
        'Je choisis ce qui est doux et clair.', 'Je suis déjà quelqu’un qu’on aime.',
      ],
      step: [
        'Envoie un message à quelqu’un qui te manque.', 'Fais un compliment précis à une personne que tu croises.', 'Pose une vraie question ce soir, et écoute la réponse.',
        'Écris trois choses que tu veux dans une relation.', 'Dis oui à une invitation.', 'Range ton téléphone pendant un repas.',
        'Remercie quelqu’un pour une chose qu’il a oubliée.',
      ],
    },
    money: {
      wish: ['Mon argent me laisse respirer.', 'J’ai six mois d’avance de côté.', 'Je gagne bien ma vie, et j’en profite.'],
      affirm: [
        'Je regarde mes comptes sans peur.', 'L’argent est un outil, et je sais m’en servir.', 'Je peux gagner plus en restant moi.', 'Ce que je mets de côté travaille pour moi.',
        'J’ai le droit de demander un prix juste.', 'Je dépense pour ce qui me nourrit.', 'Je sais dire non à un achat.', 'Un petit montant, chaque mois, ça compte.',
        'Je peux parler d’argent calmement.', 'Je construis, lentement et sûrement.',
      ],
      step: [
        'Ouvre ton compte et regarde le solde, sans juger.', 'Mets un petit montant de côté, même deux euros.', 'Résilie un abonnement que tu n’utilises plus.',
        'Écris ce que tu gagnerais dans ta vie rêvée, au chiffre près.', 'Vends une chose qui dort dans un placard.', 'Note tes trois dernières dépenses qui t’ont fait plaisir.',
        'Demande un devis, ou compare un prix.',
      ],
    },
    self: {
      wish: ['Je me fais confiance.', 'Je me sens bien dans ma peau.', 'Je dis non sans m’excuser.'],
      affirm: [
        'Je me tiens compagnie, et c’est une belle compagnie.', 'J’ai le droit de prendre de la place.', 'Je fais de mon mieux, et mon mieux change chaque jour.', 'Mon avis compte, surtout pour moi.',
        'Je peux avoir peur et y aller quand même.', 'Je me parle comme à quelqu’un que j’aime.', 'Je n’ai rien à prouver aujourd’hui.', 'Je change à mon rythme.',
        'Ce que je pense de moi m’appartient.', 'Je suis assez, là, tout de suite.',
      ],
      step: [
        'Écris une chose que tu as réussie et que personne n’a vue.', 'Dis non à une petite demande aujourd’hui.', 'Porte le vêtement que tu gardais pour une occasion.',
        'Réponds juste « merci » au prochain compliment.', 'Marche dix minutes sans téléphone.', 'Fais une chose que tu fais bien, pour le plaisir.',
        'Écris-toi une phrase gentille et colle-la sur le miroir.',
      ],
    },
    home: {
      wish: ['J’habite un endroit où je me sens chez moi.', 'La clé de mon appartement est dans ma poche.', 'Ma maison est calme et pleine de lumière.'],
      affirm: [
        'Il existe un lieu pour moi.', 'Je crée du calme là où je suis.', 'Chez moi commence aujourd’hui.', 'Je mérite un endroit doux.',
        'Chaque petit pas me rapproche de la clé.', 'Je sais ce que je veux voir par la fenêtre.', 'Mon espace me ressemble un peu plus chaque semaine.', 'Je peux attendre le bon endroit.',
        'La lumière entre, et moi aussi.', 'Je pose mes valises en paix.',
      ],
      step: [
        'Enregistre une photo d’intérieur qui te fait rêver.', 'Fais une place nette sur une seule étagère.', 'Écris les trois choses que ton futur chez-toi doit avoir.',
        'Va te promener dans le quartier où tu te vois vivre.', 'Calcule combien il te manque, sur un papier.', 'Change une ampoule, une housse ou l’odeur d’une pièce.',
        'Appelle ou écris pour une visite, juste pour voir.',
      ],
    },
    travel: {
      wish: ['Je pars là où je rêvais d’aller.', 'Je me réveille avec la mer en face.', 'Je voyage une fois par saison.'],
      affirm: [
        'Le monde est ouvert, et j’y ai ma place.', 'Je peux partir et revenir.', 'La curiosité me va bien.', 'Je dis oui à l’inconnu, à mon rythme.',
        'Mon prochain départ existe déjà dans ma tête.', 'Je me débrouille partout.', 'Je mérite de vraies pauses.', 'Le chemin compte autant que l’arrivée.',
        'Je collectionne les matins, pas les objets.', 'Il y a de l’air dans ma vie.',
      ],
      step: [
        'Regarde le prix d’un billet pour l’endroit dont tu rêves.', 'Apprends à dire bonjour et merci dans sa langue.', 'Vérifie la date de ton passeport.',
        'Mets un petit montant dans une cagnotte voyage.', 'Prends un autre chemin pour rentrer ce soir.', 'Demande à quelqu’un son plus beau souvenir de voyage.',
        'Pose une date dans ton calendrier, même au crayon.',
      ],
    },
  },
  en: {
    work: {
      wish: ['I do work that feels like me.', 'They gave me the project I wanted.', 'I make a living from what I create.'],
      affirm: [
        'I take my seat at the table.', 'What I know how to do is valuable.', 'I speak up, and my voice counts.', 'I can learn what I don’t know yet.',
        'I finish what matters. The rest can wait.', 'My work moves forward, even on slow days.', 'I ask for what I’m worth.', 'Doors open when I knock.',
        'I don’t have to be perfect to begin.', 'My ideas deserve to exist.',
      ],
      step: [
        'Message someone whose job you’d love to have.', 'Write down three things you did well this week.', 'Add one line to your résumé, even a small one.',
        'Block thirty minutes tomorrow for your own project.', 'Say one idea out loud today, in a meeting or to a friend.', 'Tidy your desk. Just half of it.',
        'Find one job posting. Don’t apply, just notice what pulls you in.',
      ],
    },
    love: {
      wish: ['I share my life with someone who is good for me.', 'We really talk to each other.', 'I’m surrounded by people who stay.'],
      affirm: [
        'I deserve an easy love.', 'I don’t have to guess to be loved.', 'I know how to give, and how to receive.', 'The right people find me when I let myself be seen.',
        'My heart is open, and it’s mine.', 'I say what I feel, gently.', 'I don’t make myself small to be liked.', 'There is room for tenderness in my life.',
        'I choose what is kind and clear.', 'I am already someone people love.',
      ],
      step: [
        'Text someone you miss.', 'Give one specific compliment today.', 'Ask a real question tonight, and listen to the answer.',
        'Write down three things you want in a relationship.', 'Say yes to an invitation.', 'Put your phone away for one meal.',
        'Thank someone for something they’ve forgotten they did.',
      ],
    },
    money: {
      wish: ['My money gives me room to breathe.', 'I have six months of savings set aside.', 'I earn well, and I enjoy it.'],
      affirm: [
        'I can look at my accounts without fear.', 'Money is a tool, and I know how to use it.', 'I can earn more and still be me.', 'What I set aside works for me.',
        'I’m allowed to ask for a fair price.', 'I spend on what feeds me.', 'I can say no to a purchase.', 'A small amount every month adds up.',
        'I can talk about money calmly.', 'I’m building, slow and steady.',
      ],
      step: [
        'Open your account and look at the balance. No judging.', 'Set a little aside, even two dollars.', 'Cancel one subscription you don’t use.',
        'Write down what you’d earn in your dream life, to the dollar.', 'Sell one thing that’s been sitting in a closet.', 'List your last three purchases that truly made you happy.',
        'Ask for a quote, or compare one price.',
      ],
    },
    self: {
      wish: ['I trust myself.', 'I feel good in my own skin.', 'I say no without apologizing.'],
      affirm: [
        'I keep myself company, and it’s good company.', 'I’m allowed to take up space.', 'I do my best, and my best changes every day.', 'My opinion counts, especially to me.',
        'I can be scared and go anyway.', 'I talk to myself like someone I love.', 'I have nothing to prove today.', 'I change at my own pace.',
        'What I think of me belongs to me.', 'I am enough, right here, right now.',
      ],
      step: [
        'Write down one win nobody noticed.', 'Say no to one small request today.', 'Wear the thing you were saving for a special occasion.',
        'Answer the next compliment with just “thank you.”', 'Walk for ten minutes without your phone.', 'Do one thing you’re good at, just for fun.',
        'Write yourself a kind sentence and stick it on the mirror.',
      ],
    },
    home: {
      wish: ['I live somewhere that feels like home.', 'The key to my place is in my pocket.', 'My home is quiet and full of light.'],
      affirm: [
        'There is a place for me.', 'I create calm wherever I am.', 'Home starts today.', 'I deserve somewhere soft to land.',
        'Every small step brings me closer to the key.', 'I know what I want to see out the window.', 'My space feels more like me every week.', 'I can wait for the right place.',
        'The light comes in, and so do I.', 'I set my bags down in peace.',
      ],
      step: [
        'Save one photo of a room you love.', 'Clear a single shelf.', 'Write the three things your future home has to have.',
        'Take a walk in the neighborhood you picture yourself in.', 'Work out how much is missing, on paper.', 'Change a bulb, a pillowcase, or the way a room smells.',
        'Call or write about a viewing, just to see.',
      ],
    },
    travel: {
      wish: ['I’m going where I always dreamed of going.', 'I wake up facing the sea.', 'I take a trip every season.'],
      affirm: [
        'The world is open, and I belong in it.', 'I can leave and come back.', 'Curiosity looks good on me.', 'I say yes to the unknown, at my own pace.',
        'My next trip already exists in my head.', 'I figure things out wherever I go.', 'I deserve real breaks.', 'The road matters as much as the arrival.',
        'I collect mornings, not things.', 'There is fresh air in my life.',
      ],
      step: [
        'Look up the price of a ticket to the place you dream about.', 'Learn to say hello and thank you in its language.', 'Check the date on your passport.',
        'Put a small amount in a travel fund.', 'Take a different way home tonight.', 'Ask someone about their best travel memory.',
        'Put a date in your calendar, even in pencil.',
      ],
    },
  },
}

export const PROMPTS: Record<Lang, string[]> = {
  fr: ['Un petit signe que j’ai remarqué aujourd’hui…', 'Une chose qui a été plus facile que prévu…', 'Je dis merci pour…', 'Une personne qui m’a fait du bien…', 'Ce que je veux garder de cette journée…', 'Un pas que j’ai fait vers mon vœu…'],
  en: ['A small sign I noticed today…', 'Something that was easier than I expected…', 'I’m thankful for…', 'Someone who did me good…', 'What I want to keep from today…', 'One step I took toward my wish…'],
}
