import {continueRender, delayRender, staticFile} from 'remotion';

const faces = [
  new FontFace('Cormorant Garamond', `url(${staticFile('fonts/CormorantGaramond-latin.woff2')}) format("woff2")`, {weight: '300 700'}),
  new FontFace('KFGQPC Uthmanic Script HAFS', `url(${staticFile('fonts/KFGQPC-UthmanicHafs.otf')}) format("opentype")`, {weight: '400'}),
];

let started = false;
export const loadFonts = () => {
  if (started) return;
  started = true;
  const handle = delayRender('Schriften laden');
  Promise.all(faces.map((f) => f.load().then((l) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(l))))
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
