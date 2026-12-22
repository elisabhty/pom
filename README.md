# Pom

L'appli de manifestation qui apprend ce qui te fait avancer. Tu dis ton vœu, Pom parie sur ton humeur, écrit ta minute, te donne un signe à guetter et un petit pas. Le soir, une vraie chose de ta journée entre dans un épisode. Tout se passe sur le téléphone.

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
| `src/brain` | Ce que Pom apprend : paris d'humeur, choix de l'écoute, taille du pas, signes, bilans |
| `src/story` | La banque de phrases (français, anglais), la composition, l'accord des mots de la personne |
| `src/voice` | La voix sur l'appareil, le ralenti, le mixage, la lecture |
| `src/flows` | Les parcours : première fois, minute, souffle, soir, doute, appel |
| `src/screens`, `src/sheets` | Les trois étages (vœux, aujourd'hui, preuves) et les feuilles |
| `src/ui` | Le décor unique et sa caméra, Pom animé (WebGL), l'aigrette en 3D, les bulles, les galets, les mots faits de graines |
| `scripts/voix` | Enregistrer la banque, la vérifier par reconnaissance vocale, poser le débit |
| `scripts/*.py`, `art-src` | Images (agrandies puis découpées), aperçus, icône, ambiances et musique |
| `tests` | Mots, apprentissage, histoires, souffle |

## L'interface

Le ciel est la page. Quelques règles, à garder quand on ajoute un écran :

- **Une phrase dans le ciel, une action en bas.** Pas de panneau dans les parcours, jamais plus d'un bouton plein par écran.
- **Pom parle en droit, la personne en italique** (classe `mots`). Une seule police à empattements, sans gras ; le reste est dans la police d'Apple.
- **Pom n'est jamais coupé** : `useFit(bas, haut)` lui donne la place qui reste entre la phrase et l'action, et l'efface quand il n'y en a plus.
- **Le doré veut dire « allumé »** : une graine gagnée, un choix fait, l'avancée d'une écoute.
- **Le verre s'anime lui-même** (`rise` sur l'élément `glass`, pas sur son parent) : fondre le groupe éteindrait son flou.
- **Rien n'apparaît ni ne disparaît d'un coup** : `Say`, `Sous`, `Fuite` et `useSortie` s'en chargent.
- **Les bords** : Safari prolonge la page sous ses barres avec la couleur du bord. Un écran plein annonce la sienne avec `useBord`.

Les classes `jour` et `nuit` règlent l'encre et le verre selon le décor, `dedans` selon le réglage clair ou sombre du téléphone.

### Refaire les images

`scripts/agrandit.py` agrandit `art-src` quatre fois sur le processeur, puis `monde.py`, `pom_hd.py` et `objets_hd.py` en tirent les images de l'appli. Ensuite `apercus.py` (les paysages flous du premier affichage). `bulle.py`, `galet.py` et `humeurs.py` calculent les bulles, les galets et les quatre petits Pom ; `vitrine.py`, l'icône et l'image d'aperçu du lien.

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
