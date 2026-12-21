# Pom

Appli iPhone de vœux et de petits pas, portée par Pom, un pissenlit : tu écris un vœu, tu souffles dans le micro, la graine s'envole et pousse un peu chaque jour.

En ligne : https://elisabhty.github.io/pom/

## Lancer

```bash
npm install
npm run dev        # http://localhost:5173 (ajouter ?heure=22 pour voir la nuit)
npm run build      # tests, types, puis dist/
npm run ios        # construit et ouvre Xcode (sur un Mac)
```

## Où est quoi

| Dossier | Contenu |
| --- | --- |
| `src/screens` | Les écrans : accueil, Aujourd'hui, souffle, Prairie, Moments, Journal, réglages, Pom+ |
| `src/ui/Pom.tsx` | Pom animé en direct (WebGL) et son visage |
| `src/lib/breath.js` | Reconnaître un souffle (et ignorer une voix), testé |
| `src/lib/growth.js` | Stades de pousse, série de jours, testé |
| `src/data/content.ts`, `src/lib/i18n.ts` | Tous les textes, français et anglais |
| `src/data/moments.json` | Les phrases des moments, calées sur les voix |
| `art-src`, `scripts` | Dessins d'origine et scripts qui préparent images, voix et musique |
| `ios` | Le projet Xcode et les widgets |
| `supabase/functions/story` | Histoires sur mesure écrites et lues (facultatif) |

## Réglages (fichier `.env`)

| Nom | Sert à |
| --- | --- |
| `VITE_RC_IOS_KEY` | Clé publique RevenueCat : active les vrais achats Pom+ (droit `plus`, une offre annuelle et une mensuelle) |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Active les histoires écrites par Claude et lues par ElevenLabs. Sans elles, l'histoire est écrite sur l'appareil et se lit en musique |

Les prix affichés sans RevenueCat (39,99 par an, 6,99 par mois) sont des exemples, dans `src/lib/plus.ts`.

## Vie privée

Vœux, journal et voix restent sur l'appareil (stockage local et IndexedDB). Le micro du souffle est analysé en direct et n'enregistre rien.
