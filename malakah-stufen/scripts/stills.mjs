// Mehrere Standbilder in einem Durchgang: node scripts/stills.mjs name:sek [name:sek ...] [--scale=0.5]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const args = process.argv.slice(2);
const scale = Number((args.find((a) => a.startsWith('--scale=')) ?? '--scale=1').split('=')[1]);
const specs = args.filter((a) => !a.startsWith('--'));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
fs.mkdirSync(path.join(root, 'out/stills'), {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const chromiumOptions = {gl: 'swangle'};
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const composition = await selectComposition({serveUrl, id: 'StufenDesFreundes', puppeteerInstance, browserExecutable, chromiumOptions});
for (const s of specs) {
  const [name, sec] = s.split(':');
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(sec) * 30));
  await renderStill({composition, serveUrl, output: path.join(root, `out/stills/${name}.png`), frame, puppeteerInstance, browserExecutable, chromiumOptions, scale});
  console.log('ok', name, sec);
}
await puppeteerInstance.close({silent: true});
