# Pom

L'appli de manifestation qui apprend ce qui te fait avancer. Tu dis ton vœu, Pom comprend de quoi il parle, parie sur ton humeur, écrit ta minute et te propose un petit pas, au moment que tu choisis. Le soir, une vraie chose de ta journée entre dans un épisode. Tout se passe sur le téléphone.

En ligne : https://elisabhty.github.io/pom/

## Lancer

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tests, types, puis dist/
npm run ios        # construit et ouvre Xcode (sur un Mac)
```

Pour essayer un autre moment : `?heure=21` (l'heure) et `?jour=2026-12-24` (la date).

## Ce que ça coûte

| Étage | Qui parle | Coût par écoute |
| --- | --- | --- |
| Les phrases de Pom et environ 400 prénoms | Enregistrés une fois ici, avec un modèle libre | 0 € |
| Les mots de la personne (vœu, lieu, preuves) | Le même modèle, sur le téléphone, après un téléchargement d'environ 130 Mo | 0 € |
| Le vœu et l'appel | La personne elle-même, enregistrée | 0 € |

Le texte est composé sur l'appareil à partir d'une banque de phrases et de ce que Pom sait. Aucun serveur, aucune clé, aucun abonnement à une voix en ligne.

## Où est quoi

| Dossier | Contenu |
| --- | --- |
| `src/brain` | Ce que Pom apprend : paris d'humeur, choix de l'écoute, taille du pas, clins d'œil, bilans |
| `src/story` | La banque de phrases (français, anglais), la composition, les sujets reconnus (`topics.ts`), les mots de la personne (`words.ts`) |
| `src/voice` | La voix sur l'appareil, le ralenti, le mixage, la lecture |
| `src/flows` | Les parcours : première fois, minute, version courte, souffle, soir, doute, appel, et le filet devant les mots lourds |
| `src/screens`, `src/sheets` | Les trois étages (vœux, aujourd'hui, preuves) et les feuilles |
| `src/ui` | Le décor unique et sa caméra, Pom animé (WebGL), l'aigrette en 3D, les bulles, les galets, les mots faits de graines |
| `scripts/voix` | Enregistrer la banque, la vérifier par reconnaissance vocale, poser le débit |
| `scripts/*.py`, `art-src` | Images (agrandies puis découpées), aperçus, icône, ambiances et musique |
| `tests` | Vœux et mots, apprentissage, histoires, souffle |

## Ce que Pom ne fait pas

Ces règles viennent de trois séances d'essai avec des personnes jouées par des IA (trente, cinq réunions, trente de nouveau, puis les quinze les plus gênées). Elles sont vérifiées dans `tests/voeux.test.mjs`.

- **Les mots de la personne ne sont jamais retouchés.** Une version « comme si c'était fait » peut être proposée, seulement si elle est sûre (`present`) ; au moindre doute, rien.
- **Le sujet se dit avec ses mots, et se corrige** : « J'ai compris : partir seul à Lisbonne. » (`sesMots`), le nom du sujet en petit, « Corriger ». Quand Pom ne sait pas, il demande. Les pas, les scènes (`topics.ts`, `scenes.ts`) et les épisodes suivent ce sujet.
- **Un vœu fragile** (santé, enfant attendu, absence) n'est jamais nommé. Pas de clin d'œil, pas de « c'est arrivé », pas de « dans un an », pas de caillou. Après une perte, le mot « vœu » n'est plus jamais dit (`ok`, dans `compose.ts`) : il devient « Pour maman. », et sa plante n'a ni étape ni compte à rebours. « Reparler à maman » : une distance ou une absence ? On demande (`loin`).
- **Des mots lourds** ouvrent une question et un numéro, jamais un nuage à rouvrir. « Je suis nulle » n'est pas une preuve : on propose le fait, et rien n'est relu. La détection se fait sur l'appareil ; elle ratera des phrases, donc « Parler à quelqu'un » reste dans les réglages.
- **Un soir de peine n'est pas maquillé** : quand la preuve dit une peine (`peine`), l'épisode l'accueille sans en faire une réussite, et elle ne revient jamais comme un encouragement (`encourage`). C'est vrai aussi quand elle garde ses mots « sans les relire » (`dure`).
- **On ne joue pas avec quelqu'un qui va mal** : pas de pari pour un vœu fragile, ni quand on se dit à plat. Le pari se coupe là où il gêne.
- **Ce qu'elle raconte revient** : le lieu, les gens et le détail qu'elle a donnés sont dits dès la minute suivante, puis au moins tous les trois jours (`mien`). La boîte du premier soir porte quelque chose de son vœu (`OBJET`).
- **Une date proche ne saute pas un an** : l'histoire se passe quelques mois plus tard (`near`).
- **Son propre pas reste** jusqu'à ce qu'elle le change. Le « quand » se demande une fois, et rien n'est coché à sa place.
- **Le clin d'œil est un rappel**, dit une fois, et on peut s'en passer. Le premier n'oblige pas à voir. 11:11 n'est jamais proposé d'office.
- **Le rythme se règle** : silences vifs, posés ou lents (Réglages) ; une respiration, elle, n'est jamais pressée.
- **Rien n'avance ni ne s'achète par surprise** : Pom+ et ses prix sont dits avant le toucher, en grand un seul soir, « C'est fait » et « C'est arrivé » se défont, un compteur ne s'allume que si on le demande, et jamais pour un poids.

## L'interface

Le ciel est la page. Quelques règles, à garder quand on ajoute un écran :

- **Une phrase dans le ciel, une action en bas.** Pas de panneau dans les parcours, jamais plus d'un bouton plein par écran.
- **L'accueil ne porte que le pas** : le pas, son moment, « C'est fait ». Le clin d'œil flotte près de Pom ; le reste attend son heure. Vingt-deux personnes sur trente ont trouvé trop chargée la carte qui disait tout.
- **Pom parle en droit, la personne en italique** (classe `mots`). Une seule police à empattements, sans gras ; le reste est dans la police d'Apple.
- **Pom n'est jamais coupé** : `useFit(bas, haut)` lui donne la place qui reste entre la phrase et l'action, et l'efface quand il n'y en a plus.
- **Le doré veut dire « allumé »** : une graine gagnée, un choix fait, l'avancée d'une écoute.
- **Le verre s'anime lui-même** (`rise` sur l'élément `glass`, pas sur son parent) : fondre le groupe éteindrait son flou.
- **Rien n'apparaît ni ne disparaît d'un coup** : `Say`, `Sous`, `Fuite` et `useSortie` s'en chargent.
- **Un grand texte passe toujours** : une carte défile (`scroll`) au lieu de recouvrir la phrase, et ce qui compte pour la sécurité reste visible.
- **Un seul bouton par geste pour VoiceOver** : le rond d'une capsule porte `dup`.
- **Les bords** : Safari prolonge la page sous ses barres avec la couleur du bord. Un écran plein annonce la sienne avec `useBord`.

Les classes `jour` et `nuit` règlent l'encre et le verre selon le décor, `dedans` selon le réglage clair ou sombre du téléphone.

### Refaire les images

`scripts/agrandit.py` agrandit `art-src` quatre fois sur le processeur, puis `monde.py`, `pom_hd.py` et `objets_hd.py` en tirent les images de l'appli. Ensuite `apercus.py` (les paysages flous du premier affichage). `bulle.py`, `galet.py` et `humeurs.py` calculent les bulles, les galets et les quatre petits Pom ; `vitrine.py`, l'icône et l'image d'aperçu du lien. `fond_magenta.py` découpe une planche d'objets dessinée sur fond rose (les clins d'œil sans les yeux, les objets des sujets).

## Changer une phrase

1. Modifier `src/story/fr.ts` ou `en.ts`.
2. `node --experimental-strip-types scripts/voix/lignes.mjs > lignes.json`
3. `python3 scripts/voix/enregistre.py fr <modèle> lignes.json <travail> public/audio/v` : seules les phrases nouvelles sont enregistrées.
4. `npm test` : un test échoue si une phrase n'a pas de voix.

Le modèle se récupère avec `node scripts/voix/telecharge.mjs voix`. En local, le relier : `ln -s ../voix public/voix`.

## Achats

`VITE_RC_IOS_KEY` (fichier `.env`) : clé publique RevenueCat, droit `plus`, une offre annuelle et une mensuelle. Sans elle, les prix affichés (39,99 € par an, 6,99 € par mois) sont des exemples, dans `src/lib/plus.ts`, et Pom+ s'active pour tester.

## Vie privée

Vœux, preuves, peurs, humeurs, photos et voix restent sur l'appareil. Le micro du souffle est analysé en direct et n'enregistre rien.

## Crédits

Voix : [Pocket TTS](https://huggingface.co/kyutai/pocket-tts) de Kyutai (CC BY 4.0), Estelle en français, une voix du corpus VCTK en anglais. Conversion pour le navigateur : [justdataplz/pocket-tts-web](https://huggingface.co/justdataplz/pocket-tts-web). Musique et ambiances calculées pour Pom.

Polices : [Newsreader](https://github.com/productiontype/Newsreader) et [Inter](https://github.com/rsms/inter) (licence OFL). Agrandissement des images : [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) (BSD-3).

## TestFlight

Onglet Actions > TestFlight > Run workflow. Secrets du dépôt : `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (les mêmes que NIDOO). L'appli doit exister dans App Store Connect avec l'identifiant `com.getupworkspace.pom`.
