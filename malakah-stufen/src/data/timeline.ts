// Zeitleiste aus der Aufnahme „Sprache_261128_153120.m4a“ (92,39 s).
// Gemessen mit Whisper large-v3 (Wort-Zeitstempel), Wortanfänge an den Pausen im Signal
// korrigiert (silencedetect −38 dB). Die beiden Rezitationen hat Whisper im deutschen Lauf
// übersprungen; sie wurden getrennt auf Arabisch gemessen. Alle Zeiten in Sekunden.

export type Step = {
  id: string;
  /** arabisches Wort mit allen Vokalzeichen */
  ar: string;
  /** Umschrift nach Hans Wehr */
  umschrift: string;
  stichwort: string;
  /** Wort-Zeitstempel: Hier wird das arabische Wort gesprochen, die Stufe zündet. */
  t: number;
  /** Wort-Zeitstempel des Stichworts */
  stichwortT: number;
  /** Lichtstärke der Laterne 0..1 (unten kühl, oben warm) */
  licht: number;
  /** Abstand der Figuren (Welt-Einheiten); null = keine Figuren */
  abstand: number | null;
  /** Zeitpunkt im Rückblick „Rahmen, Weg, Gefühl …“ */
  rueckblickT: number;
  /** bleibt beim Bröckeln in Szene 13 stehen (warmes Licht) */
  bleibt: boolean;
  extra?: {ar: string; umschrift: string; t: number; wurzel: string};
};

export const STEPS: Step[] = [
  {id: 'zamil', ar: 'الزَّمِيل', umschrift: 'az-Zamīl', stichwort: 'Rahmen', t: 17.56, stichwortT: 20.44, licht: 0.2, abstand: 1.15, rueckblickT: 67.81, bleibt: false},
  {id: 'rafiq', ar: 'الرَّفِيق', umschrift: 'ar-Rafīq', stichwort: 'Weg', t: 22.71, stichwortT: 26.42, licht: 0.32, abstand: 0.95, rueckblickT: 68.76, bleibt: false},
  {id: 'anis', ar: 'الْأَنِيس', umschrift: 'al-Anīs', stichwort: 'Gefühl', t: 28.83, stichwortT: 30.5, licht: 0.46, abstand: 0.76, rueckblickT: 69.69, bleibt: false},
  {id: 'sahib', ar: 'الصَّاحِب', umschrift: 'aṣ-Ṣāḥib', stichwort: 'Zeit', t: 37.0, stichwortT: 40.26, licht: 0.6, abstand: 0.6, rueckblickT: 70.69, bleibt: false},
  {id: 'sadiq', ar: 'الصَّدِيق', umschrift: 'aṣ-Ṣadīq', stichwort: 'Aufrichtigkeit', t: 42.77, stichwortT: 45.02, licht: 0.74, abstand: 0.44, rueckblickT: 71.63, bleibt: true,
    extra: {ar: 'صِدْق', umschrift: 'Ṣidq', t: 44.18, wurzel: 'ص د ق'}},
  {id: 'najiy', ar: 'النَّجِيّ', umschrift: 'an-Naǧīy', stichwort: 'Geheimnisse', t: 50.54, stichwortT: 54.44, licht: 0.87, abstand: 0.32, rueckblickT: 72.9, bleibt: true},
  {id: 'khalil', ar: 'الْخَلِيل', umschrift: 'al-Ḫalīl', stichwort: 'das ganze Herz', t: 56.66, stichwortT: 59.9, licht: 1, abstand: null, rueckblickT: 74.62, bleibt: true},
];

// ---------- Szenen-Anker ----------
export const A = {
  hookEnd: 0.5,
  // Szene 1: drei Lichtmomente
  weg: 1.34,
  geheimnisse: 2.64,
  herz: 4.84,
  // Szene 2
  freund: 6.84,
  abstufungen: 10.78,
  // Szene 3
  treppe: 14.84,
  ganzUnten: 16.48,
  // Szene 10 → 11
  soNahm: 61.9,
  vers1: {start: 65.01, end: 67.26},
  // Szene 12
  rueckblick: 67.81,
  // Szene 13
  dochAllah: 76.07,
  vers2: {start: 77.24, end: 82.27},
  uebersetzung2: [82.77, 86.06],
  // Szene 14
  frage: 87.8,
  frageEnd: 90.78,
  stimmeEnde: 90.86,
  audioEnde: 92.39,
};

// Verse: Text 1:1 aus dem KFGQPC-Hafs-Datensatz (QPC Hafs, über QUL/Quran.com, Feld text_qpc_hafs),
// gesetzt in KFGQPC Uthmanic Script HAFS. Übersetzung: Bubenheim & Elyas (Tanzil de.bubenheim, gegengeprüft).
export type Vers = {
  label: string;
  woerter: {ar: string; t: number}[];
  /** Verszahl (Endzeichen), steht nach dem letzten Wort; null bei Teil-Versen */
  nummer: string | null;
  schluessel: number[];
  uebersetzung: string[];
  uebersetzungT: number[];
  /** Schlüsselbegriff in der Übersetzung, gleichzeitig mit dem Vers unterstrichen */
  schluesselDe: string;
  quelle: string;
};

export const VERS1: Vers = {
  label: 'an-Nisāʾ 4:125 · Teil',
  woerter: [
    {ar: 'وَٱتَّخَذَ', t: 65.01},
    {ar: 'ٱللَّهُ', t: 65.58},
    {ar: 'إِبۡرَٰهِيمَ', t: 66.08},
    {ar: 'خَلِيلٗا', t: 66.7},
  ],
  nummer: null,
  schluessel: [3],
  uebersetzung: ['Und Allah nahm sich Ibrahim zum Freund.'],
  uebersetzungT: [65.01],
  schluesselDe: 'Freund',
  quelle: 'Übersetzung: Bubenheim & Elyas',
};

export const VERS2: Vers = {
  label: 'az-Zuḫruf 43:67',
  woerter: [
    {ar: 'ٱلۡأَخِلَّآءُ', t: 77.24},
    {ar: 'يَوۡمَئِذِۭ', t: 78.07},
    {ar: 'بَعۡضُهُمۡ', t: 78.91},
    {ar: 'لِبَعۡضٍ', t: 79.61},
    {ar: 'عَدُوٌّ', t: 80.33},
    {ar: 'إِلَّا', t: 81.17},
    {ar: 'ٱلۡمُتَّقِينَ', t: 81.78},
  ],
  nummer: '٦٧',
  schluessel: [0],
  uebersetzung: ['Die Freunde werden an jenem Tag einer des anderen Feind sein,', 'außer den Gottesfürchtigen.'],
  uebersetzungT: [82.77, 86.06],
  schluesselDe: 'Die Freunde',
  quelle: 'Übersetzung: Bubenheim & Elyas',
};

// ---------- Untertitel (Wort für Wort) ----------
// Jeder Block 2–7 Wörter, an Satzgrenzen getrennt. [Wort, Start]. key = Hervorhebung (gold-hell).
type W = [string, number] | [string, number, 'key'];
export const SUBTITLES: W[][] = [
  [['Manche', 0.23], ['teilen', 0.56], ['mit', 0.9], ['dir', 1.02], ['einen', 1.18], ['Weg,', 1.34, 'key']],
  [['andere', 2.25], ['deine', 2.42], ['Geheimnisse', 2.64, 'key']],
  [['und', 3.34], ['manche', 3.6], ['dein', 4.12], ['ganzes', 4.44], ['Herz.', 4.84, 'key']],
  // „Freund“ steht groß im Bild (hero-wort) → kein Untertitel dafür
  [['Im', 5.78], ['Deutschen', 5.95], ['ist', 6.08], ['das', 6.28], ['alles', 6.42], ['ein', 6.66]],
  [['oder', 7.22], ['vielleicht', 7.58], ['ein', 7.82], ['„Kumpel“.', 8.04]],
  [['Im', 8.92], ['Arabischen', 9.1], ['gibt', 9.46], ['es', 9.66], ['aber', 9.84], ['dafür', 10.04]],
  [['komplette', 10.22], ['Abstufungen.', 10.78, 'key']],
  [['Aus', 12.14], ['den', 12.3], ['Bedeutungen', 12.4], ['dieser', 12.9], ['Wörter', 13.12]],
  [['können', 13.54], ['wir', 13.94], ['eine', 14.1], ['symbolische', 14.24]],
  [['Treppe', 14.84, 'key'], ['der', 15.18], ['Nähe', 15.3, 'key'], ['bilden.', 15.54]],
  [['Ganz', 16.48], ['unten:', 16.75], ['az-Zamīl,', 17.56, 'key']],
  [['der', 18.63], ['Kollege –', 18.8]],
  [['ihr', 19.79], ['teilt', 19.98], ['nur', 20.14], ['einen', 20.26], ['Rahmen.', 20.44]],
  [['Dann', 21.52], ['haben', 21.72], ['wir', 21.95], ['ar-Rafīq,', 22.71, 'key']],
  [['der', 23.89], ['Weggefährte –', 24.05]],
  [['ihr', 25.28], ['teilt', 25.42], ['einen', 25.62], ['gemeinsamen', 25.8], ['Weg.', 26.42]],
  [['Und', 26.7], ['dann', 27.58], ['haben', 27.72], ['wir', 27.94], ['al-Anīs –', 28.83, 'key']],
  [['und', 29.91], ['hier', 30.0], ['beginnt', 30.08], ['das', 30.38], ['Gefühl:', 30.5]],
  [['Seine', 31.43], ['Nähe', 31.7], ['schenkt', 32.1], ['dir', 32.52], ['Geborgenheit', 32.64]],
  [['und', 33.88], ['vertreibt', 34.02], ['die', 34.4], ['Einsamkeit.', 34.52]],
  [['Daraufhin', 36.1], ['aṣ-Ṣāḥib,', 37.0, 'key']],
  [['der', 38.0], ['Begleiter –', 38.1]],
  [['mit', 39.18], ['ihm', 39.25], ['teilst', 39.44], ['du', 39.88], ['deine', 40.08], ['Zeit.', 40.26]],
  [['Daraufhin', 41.67], ['aṣ-Ṣadīq –', 42.77, 'key']],
  [['kommt', 43.92], ['von', 44.06], ['Ṣidq,', 44.18, 'key']],
  [['die', 44.94], ['Wahrhaftigkeit:', 45.02]],
  [['Seine', 46.33], ['Zuneigung', 46.66], ['zu', 47.12], ['dir', 47.34]],
  [['ist', 47.54], ['wahrhaftig', 47.8], ['und', 48.56], ['echt.', 48.66]],
  [['Hierauf', 49.77], ['folgt', 50.04], ['an-Naǧīy,', 50.54, 'key']],
  [['der', 51.75], ['Vertraute –', 51.85]],
  [['ihm', 52.99], ['erzählst', 53.1], ['du', 53.58], ['deine', 53.7]],
  [['innersten', 53.9], ['Geheimnisse.', 54.44]],
  [['Und', 55.88], ['ganz', 55.98], ['oben:', 56.14], ['al-Ḫalīl –', 56.66, 'key']],
  [['ein', 58.25], ['Freund,', 58.36], ['dessen', 58.84], ['Liebe', 59.34]],
  [['dein', 59.62], ['ganzes', 59.9], ['Herz', 60.46], ['durchdringt.', 60.7]],
  [['So', 61.9], ['nahm', 62.0], ['Allah', 62.34], ['(subḥānahū', 62.58], ['wa-taʿālā)', 63.1]],
  [['Ibrāhīm', 63.34], ['zum', 63.78], ['Ḫalīl:', 64.02, 'key']],
  // Vers 1 (65,01–67,26): Vers steht in mushaf im Bild, keine Untertitel
  // Rückblick 67,81–75,6: Stichwörter leuchten groß auf der Treppe, kein Untertitel dafür
  [['und', 74.0], ['zu', 74.15], ['guter', 74.3], ['Letzt', 74.4]],
  [['Doch', 76.07], ['Allah', 76.3], ['sagt:', 76.55]],
  // Vers 2 + gesprochene Übersetzung: Übersetzung steht unter dem Vers, kein Untertitel
  // Frage 87,8–90,78: als seiten-frage, kein Untertitel
];

/** Ende des Blocks = Start des nächsten Blocks bzw. letztes Wort + 0,9 s (max.) */
export const subtitleBlocks = SUBTITLES.map((b, i) => {
  const start = b[0][1];
  const last = b[b.length - 1][1];
  const next = SUBTITLES[i + 1]?.[0][1] ?? last + 1.2;
  const end = Math.min(next - 0.05, last + 1.1);
  return {start, end, words: b.map((w) => ({w: w[0], t: w[1], key: w[2] === 'key'}))};
});
