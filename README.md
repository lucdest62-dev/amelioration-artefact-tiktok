# amelioration-artefact-tiktok

Brat Studio : l'outil (une seule page HTML) qui sert à faire les vidéos de paroles style « brat » pour TikTok.
Paroles → son → tap du rythme → style → export MP4.

## Contenu

| Dossier | Quoi |
|---|---|
| `studio/brat-studio.html` | Le studio complet, identique à la version publiée de l'artefact. S'ouvre directement dans un navigateur. |
| `studio/kinetic-studio.html` | Kinetic Studio : même moteur (tap, synchro, export), autre look. Typo géante Bebas en capitales, petite italique minuscule placée automatiquement sur les fins de phrase où le son redescend, lettres qui ondulent, noir et blanc à la main (mot par mot, ou « Inverser » en pleine lecture) ou automatique sur le rythme (1, 2 ou 4 temps), interface reprise de Brat Studio. Mot à mot : un ou deux mots par écran, comme dans les vidéos. |
| `tests/` | Tests automatiques Playwright (Chromium) : démarrage, export, synchro, latence du tap, fondus, aimant noir/blanc… avec deux sons de test synthétiques (`clicks.wav`, `song.wav`). |
| `tests/ios/` | Test d'export en émulation iPhone (WebKit). |
| `tools/fade.py` | Script ffmpeg/numpy qui adoucit les passages au noir d'une vidéo déjà exportée (fondu + moins de scintillement). |

## Lancer les tests

```bash
cd tests
node smoke.js "$PWD/../studio/brat-studio.html"     # démarrage, aucune erreur
node e2e.js   "$PWD/../studio/brat-studio.html"     # tap + export MP4
node kinetic.js  "$PWD/../studio/kinetic-studio.html" /tmp  # Kinetic Studio : tap + export dans tous les formats
node snaptest.js "$PWD/../studio/brat-studio.html"  # noir/blanc aimantés aux paroles
```

Il faut Node et `playwright` (Chromium). Pour iPhone : `cd tests/ios && npm install && npx playwright install webkit`.

## Points clés du studio

- Synchro verrouillée (`SYNC_LOCK_MS = 60`) : ce qu'on voit en tapant = ce qui sort à l'export.
- Rythme sauvegardé dans le compte (cloud) et sur le téléphone.
- Inversion « blanc puis ta couleur », fondus Net / léger / doux dans les deux sens.
- Passages noir/blanc aimantés au mot le plus proche (−0,25 s / +0,35 s).
- Export WebCodecs H.264 haute qualité, son PCM (fiable sur iPhone), repli MediaRecorder.
