# Malakah – „Die Stufen des Freundes“ (Teil 0 · al-Iǧmāl)

Remotion + `@remotion/three`. Gebaut nach dem Malakah Motion Blueprint.

## Aufbau

- `src/data/timeline.ts` – Wort-Zeitstempel der Aufnahme, `STEPS` (Wort, Umschrift, Stichwort,
  Zeitstempel, Lichtstärke, Abstand der Figuren), Verse, Untertitel. Für die Tafṣīl-Folgen nur
  diese Datei austauschen.
- `src/scene/` – 3D-Treppe (Stufen, Laternen, Figuren, Rahmen, Fußspuren, Mashrabiyya, Lichtkegel)
  und Kamera.
- `src/overlay/` – 2D-Ebene: Feder, arabische Schrift (Maske rechts → links), Stichwörter,
  Untertitel, Verse, Frage, Endkarte, nonverbaler CTA.

## Private Dateien (nicht im Repo)

Nach `public/` legen: `audio/mix.wav`, `fonts/CormorantGaramond-latin.woff2`,
`fonts/KFGQPC-UthmanicHafs.otf`, `logos/malakah-logo-gold.png`, `logos/malakah-kreislogo-gold.png`.

## Standbilder / Render

```bash
npm install
scripts/stills.sh stufe1:21.3 stufe6:55.4 stufe7:61.0
npm run render
```
