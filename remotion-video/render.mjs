import path from 'path';
import { fileURLToPath } from 'url';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Chromium sin interfaz: REMOTION_BROWSER lo cambia; por defecto el que trae Playwright en este entorno.
const BROWSER = process.env.REMOTION_BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
// Composición y datos: REMOTION_ID=ConVoz REMOTION_PROPS=ruta/props.json
const COMP_ID = process.env.REMOTION_ID || 'HestiaReel';
const inputProps = process.env.REMOTION_PROPS ? JSON.parse(readFileSync(process.env.REMOTION_PROPS, 'utf8')) : {};
// Prueba rápida: REMOTION_FRAMES=0-59 renderiza solo esos fotogramas.
const FRAMES = process.env.REMOTION_FRAMES ? process.env.REMOTION_FRAMES.split('-').map(Number) : null;

const OUT_DIR  = path.join(__dirname, 'out');
const OUT_FILE = path.join(OUT_DIR, process.env.REMOTION_OUT || 'hestia-reel.mp4');

import { mkdirSync, readFileSync } from 'fs';
mkdirSync(OUT_DIR, { recursive: true });

console.log('Bundling composition...');
const bundled = await bundle({
  entryPoint: path.join(__dirname, 'src/index.jsx'),
  webpackOverride: (cfg) => cfg,
  publicDir: path.join(__dirname, 'public'),
});

console.log('Selecting composition...');
const composition = await selectComposition({
  serveUrl: bundled,
  id: COMP_ID,
  inputProps,
  browserExecutable: BROWSER,
  chromiumOptions: { disableWebSecurity: true },
});

console.log(`Rendering ${composition.durationInFrames} frames @ ${composition.fps}fps (${composition.durationInFrames / composition.fps}s)...`);
await renderMedia({
  composition,
  inputProps,
  serveUrl: bundled,
  codec: 'h264',
  outputLocation: OUT_FILE,
  ...(FRAMES ? { frameRange: FRAMES } : {}),
  browserExecutable: BROWSER,
  chromiumOptions: { disableWebSecurity: true },
  imageFormat: 'jpeg',
  jpegQuality: 90,
  crf: 18,
  concurrency: 4,
  onProgress: ({ progress, renderedFrames, encodedFrames }) => {
    if (renderedFrames % 60 === 0 || progress >= 0.99) {
      process.stdout.write(`\r  Rendered ${renderedFrames}/${composition.durationInFrames}  [${Math.round(progress * 100)}%]`);
    }
  },
});

console.log(`\nDone → ${OUT_FILE}`);
