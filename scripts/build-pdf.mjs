#!/usr/bin/env node
/**
 * scripts/build-pdf.mjs
 *
 * Genera PDFs editoriales (A4) de la Guía del huésped para cada Hestía
 * a partir de los datos en docs/components/apartment-guide.jsx y
 * docs/components/apartment-page.jsx.
 *
 * Output: docs/downloads/Hestia-{Mar|Thalassa|Salinas}-Guia.pdf
 *
 * Uso:
 *   node scripts/build-pdf.mjs            # genera los 3 en español
 *   node scripts/build-pdf.mjs vm         # solo Mar
 *   node scripts/build-pdf.mjs vm en      # Mar en inglés
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createContext, runInContext } from 'node:vm';
import * as babel from '@babel/core';
import preset from '@babel/preset-react';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const ROOT = resolve(dirname(__filename), '..');
const DOCS = join(ROOT, 'docs');
const OUT  = join(DOCS, 'downloads');
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------
// 1) Carga de datos: extrae las constantes de los JSX vía Babel + vm
// ---------------------------------------------------------------
function loadGuideData() {
  // shared.jsx tiene miles de líneas de UI dependientes del DOM real
  // (IntersectionObserver, HTMLVideoElement...) que no sobreviven en este
  // sandbox mínimo. apartment-guide.jsx solo necesita de ahí HESTIA_RULES
  // (normas de la casa, fuente única desde el refactor), así que se extrae
  // ese bloque en vez de evaluar el archivo entero.
  const sharedFull = readFileSync(join(DOCS, 'components/shared.jsx'), 'utf8');
  const rulesMatch = sharedFull.match(/const HESTIA_RULES = \{[\s\S]*?\nwindow\.HESTIA_RULES = HESTIA_RULES;\n/);
  if (!rulesMatch) throw new Error('No se encontró HESTIA_RULES en shared.jsx');
  // Las normas y la guía citan el suplemento de mascota con petSuppLabel, que
  // lee prices.json: se extrae también ese bloque para no duplicar el importe.
  const petMatch = sharedFull.match(/const PET_RULES = [\s\S]*?\nconst petSuppLabel = [\s\S]*?\n\};\n/);
  if (!petMatch) throw new Error('No se encontró petSuppLabel en shared.jsx');
  const arrivalMatch = sharedFull.match(/const _arrivalPolicy = [\s\S]*?\n\};\n/);
  if (!arrivalMatch) throw new Error('No se encontró _arrivalPolicy en shared.jsx');
  const sharedSrc = petMatch[0] + 'window.petSuppLabel = petSuppLabel;\n' + arrivalMatch[0] + rulesMatch[0];
  const guideSrc = readFileSync(join(DOCS, 'components/apartment-guide.jsx'), 'utf8');
  const aptSrc   = readFileSync(join(DOCS, 'components/apartment-page.jsx'),  'utf8');
  // Expone los consts/lets top-level como globalThis para que sobrevivan
  // entre llamadas a runInContext (const en vm aísla por script).
  const exposeTopLevel = (src) => src.replace(/^(const|let) (\w+) = /gm, 'globalThis.$2 = ');
  const transpile = (src) => babel.transformSync(exposeTopLevel(src), {
    presets: [[preset, { runtime: 'classic' }]],
    babelrc: false,
    configFile: false,
    sourceMaps: false,
    compact: false,
  }).code;

  // Sandbox con stubs mínimos
  const ReactStub = new Proxy(function ReactStub() {}, {
    get(_, key) {
      if (key === 'createElement') return () => null;
      if (key === 'Fragment')      return Symbol('Fragment');
      if (key === 'useState')      return (init) => [typeof init === 'function' ? init() : init, () => {}];
      if (key === 'useEffect')     return () => {};
      if (key === 'useRef')        return () => ({ current: null });
      if (key === 'useCallback')   return (fn) => fn;
      if (key === 'useMemo')       return (fn) => fn();
      return () => null;
    },
  });
  const sandbox = {
    React: ReactStub,
    ReactDOM: { createRoot: () => ({ render: () => {} }), render: () => {} },
    window: { PRICES_V2: JSON.parse(readFileSync(join(DOCS, 'data/prices.json'), 'utf8')) },
    document: {
      addEventListener: () => {},
      createElement: () => ({}),
      getElementById: () => ({}),
      dispatchEvent: () => {},
    },
    fetch: () => Promise.reject(new Error('no fetch in build sandbox')),
    sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    console,
  };
  createContext(sandbox);

  try { runInContext(transpile(sharedSrc), sandbox, { filename: 'shared.jsx' }); }
  catch (e) { console.error('Error evaluando shared.jsx:', e.message); throw e; }
  try { runInContext(transpile(guideSrc), sandbox, { filename: 'apartment-guide.jsx' }); }
  catch (e) { console.error('Error evaluando apartment-guide.jsx:', e.message); throw e; }
  try { runInContext(transpile(aptSrc), sandbox, { filename: 'apartment-page.jsx' }); }
  catch (e) { console.error('Error evaluando apartment-page.jsx:', e.message); throw e; }

  return {
    GUIDE_SHARED:    sandbox.GUIDE_SHARED,
    GUIDE_BY_APT:    sandbox.GUIDE_BY_APT,
    ROOM_PHOTOS:     Object.fromEntries(Object.entries(sandbox.APT_DATA || {}).map(([id, apt]) => [id, sandbox.roomPhotoMap(apt)])),
    URB_FALLBACK:    sandbox.URB_FALLBACK,
    CATEGORIES:      sandbox.CATEGORIES,
    PLACES:          sandbox.PLACES,
    ICONIC_DISHES:   sandbox.ICONIC_DISHES,
    DAY_PLAN_GROUPS: sandbox.DAY_PLAN_GROUPS,
    DAY_PLANS:       sandbox.DAY_PLANS,
    GUIDE_SECTIONS:  sandbox.GUIDE_SECTIONS,
    APT_DATA:        sandbox.APT_DATA,
    ARRIVAL_EATS:    sandbox.ARRIVAL_EATS,
    HESTIA_RULES:    sandbox.HESTIA_RULES,
  };
}

// ---------------------------------------------------------------
// 2) Helpers HTML
// ---------------------------------------------------------------
const esc = (s) => (s == null ? '' : String(s)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;'));

const fileUrl = (relPath) => pathToFileURL(join(DOCS, relPath)).href;

// ---------------------------------------------------------------
// Marca: PNG real del logo Hestía (assets/logo-teal-transparent.png)
// Usado en cover, contraportada, sello de sección y watermark.
// Se aplica filter CSS distinto según contexto:
//   - default (teal):       sin filtro
//   - .logo--white:         brightness(0) invert(1) → blanco
//   - .logo--cream:         brightness(0) saturate(100%) invert(94%) sepia(13%) saturate(417%) hue-rotate(354deg) brightness(99%) contrast(96%) → crema
//   - .logo--apt:           hue-rotate + saturate según --apt-c-dk
// ---------------------------------------------------------------
const logoIMG = (cls = '') =>
  `<img src="${fileUrl('assets/logo-teal-transparent.png')}" alt="Hestía" class="logo ${cls}"/>`;

// Helper: foto enmarcada (img + watermark) — wrapper con overflow
// hidden y border-radius para que el badge no sobresalga.
const photoFrame = (src) => `
<span class="photo-frame">
  <img src="${fileUrl(src)}" alt=""/>
  <div class="wm-badge" aria-hidden="true">${logoIMG('logo--white')}</div>
</span>`;

// Watermark suelto (caso especial — sin wrapper)
const watermarkBadge = () => `
<div class="wm-badge" aria-hidden="true">${logoIMG('logo--white')}</div>`;

// Sello de sección — logo + nombre Hestía en el top de cada sección.
const sectionMark = (aptData, lang) =>
  `<div class="sect-mark">
    <div class="sect-mark-logo">${logoIMG('logo--apt')}</div>
    <div class="sect-mark-text">
      <span class="sect-mark-name">Hestía · ${esc(aptData.name_short)}</span>
      <span class="sect-mark-meta">${esc(lang === 'es' ? 'Guía del huésped' : 'Guest guide')} · ${esc(aptData.num)}</span>
    </div>
    <div class="sect-mark-rule"></div>
  </div>`;

// ---------------------------------------------------------------
// 3) CSS de marca + print
// ---------------------------------------------------------------
const CSS = `
@page {
  size: A4 portrait;
  margin: 18mm 16mm 18mm 16mm;
}
@page :first {
  margin: 0;
}
@page cover { margin: 0; }

* { box-sizing: border-box; }

:root {
  --crema:      #F6F5F4;
  --crema-warm: #E0DDD9;
  --crema-dawn: #E3E1DD;
  --ber:        #3D1A35;
  --ber-dk:     #2A0F2E;
  --ber-lt:     #4E2446;
  --teal:       #3AAABB;
  --teal-dk:    #176E80;
  --teal-lt:    #6FC4D1;
  --sol:        #E8C26B;
  --ink:        #2A1A28;
  --ink-soft:   #5B4A57;
  --hair:       rgba(61,26,53,0.12);
  --hair-strong:rgba(61,26,53,0.32);
  --apt-c:      var(--ber);
  --apt-c-dk:   var(--ber-dk);
}

html, body {
  margin: 0;
  padding: 0;
  background: #FFFFFF;
  color: var(--ink);
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 10.5pt;
  line-height: 1.55;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
  orphans: 3;
  widows: 3;
}

/* ============ Tipografía ============ */
h1, h2, h3, h4 {
  font-family: 'Cormorant Garamond', 'Playfair Display', Georgia, serif;
  font-weight: 500;
  color: var(--ber-dk);
  margin: 0 0 12pt;
  line-height: 1.18;
}
h1 { font-size: 36pt; letter-spacing: -0.01em; }
h2 { font-size: 26pt; letter-spacing: -0.005em; }
h3 { font-size: 18pt; }
h4 { font-size: 13pt; font-weight: 600; letter-spacing: 0.02em; }
/* Evitar títulos huérfanos al final de página */
h2, h3, h4 { break-after: avoid; page-break-after: avoid; }
p { margin: 0 0 9pt; }
em { font-style: italic; color: var(--ber); }
a { color: var(--teal-dk); text-decoration: none; }

.eyebrow {
  font-family: 'Inter', sans-serif;
  font-size: 8.5pt;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--ink-soft);
  margin-bottom: 8pt;
}

.subtle { color: var(--ink-soft); }

/* ============ Cover ============ */
.cover {
  page: cover;
  position: relative;
  z-index: 100;
  width: 210mm;
  height: 297mm;
  overflow: hidden;
  break-after: page;
  page-break-after: always;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-color: var(--ber-dk);
  color: var(--crema);
}
.cover::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg,
    rgba(42,15,46,0.20) 0%,
    rgba(42,15,46,0.55) 55%,
    rgba(42,15,46,0.92) 100%);
}
.cover-content {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 22mm 18mm;
  color: var(--crema);
}
.cover-mark {
  position: absolute;
  top: 18mm;
  left: 18mm;
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: 'Cormorant Garamond', serif;
  font-size: 14pt;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--crema);
}
.cover-mark .logo { width: 22px; height: 22px; }

/* Variantes de color del logo (PNG teal con filter CSS) */
.logo { display: inline-block; vertical-align: middle; }
.logo--white {
  filter: brightness(0) invert(1);
}
.logo--cream {
  /* Convierte el teal a crema cálida (#E0DDD9) */
  filter: brightness(0) invert(1) sepia(60%) saturate(450%) hue-rotate(355deg) brightness(98%);
}
.logo--apt {
  /* Convierte el teal al accent oscuro de cada Hestía */
  filter: brightness(0) saturate(100%);
}
.logo--ber {
  /* Convierte el teal a berenjena oscuro */
  filter: brightness(0) saturate(100%) invert(8%) sepia(31%) saturate(2200%) hue-rotate(280deg);
}
.cover-eyebrow {
  font-family: 'Inter', sans-serif;
  font-size: 9.5pt;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: var(--crema-warm);
  margin-bottom: 10mm;
  opacity: 0.85;
}
.cover-title {
  font-family: 'Cormorant Garamond', serif;
  font-weight: 400;
  font-size: 64pt;
  line-height: 0.96;
  letter-spacing: -0.015em;
  margin: 0 0 8mm;
  color: var(--crema);
}
.cover-title em {
  font-style: italic;
  color: var(--crema-warm);
}
.cover-tagline {
  font-family: 'Cormorant Garamond', serif;
  font-style: italic;
  font-size: 18pt;
  line-height: 1.35;
  max-width: 120mm;
  color: var(--crema);
  opacity: 0.95;
  margin: 0 0 10mm;
}
.cover-foot {
  position: absolute;
  bottom: 14mm;
  left: 18mm;
  right: 18mm;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  font-family: 'Inter', sans-serif;
  font-size: 8pt;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--crema-warm);
  opacity: 0.78;
}

/* ============ Sections ============ */
section {
  break-before: page;
  page-break-before: always;
}
/* Secciones cortas que fluyen unas tras otras en la misma página
   para mantener el PDF en ~40-50 páginas. Solo se rompe página si
   el contenido no cabe físicamente. */
section.compact {
  break-before: auto;
  page-break-before: auto;
  margin-top: 8mm;
  padding-top: 4mm;
  border-top: 0.3pt solid rgba(61, 26, 53, 0.10);
}
section.compact:first-of-type,
section.compact + section.compact {
  border-top: none;
  padding-top: 0;
}
section.no-break {
  break-before: auto;
  page-break-before: auto;
}
.section-hd {
  margin-bottom: 16pt;
  padding-bottom: 10pt;
  border-bottom: 1px solid var(--hair);
  break-after: avoid;
  page-break-after: avoid;
  break-inside: avoid;
  page-break-inside: avoid;
}
.section-hd .eyebrow { color: var(--apt-c); }
.section-hd h2 { margin-bottom: 0; color: var(--apt-c-dk); }

/* Sello de marca al inicio de cada sección. Layout horizontal:
   logo + nombre Hestía a la izquierda, meta a la derecha, regla
   en color del acento de la Hestía debajo. Sin fondos pesados. */
.sect-mark {
  display: flex;
  align-items: center;
  gap: 8pt;
  margin: 0 0 14pt;
  padding-bottom: 6pt;
  position: relative;
  break-after: avoid;
  page-break-after: avoid;
  break-inside: avoid;
  page-break-inside: avoid;
}
.sect-mark-logo {
  width: 14pt;
  height: 14pt;
  display: flex;
  align-items: center;
}
.sect-mark-logo .logo { width: 100%; height: 100%; }
.sect-mark-text {
  flex: 1;
  display: flex;
  align-items: baseline;
  gap: 10pt;
}
.sect-mark-name {
  font-family: 'Cormorant Garamond', serif;
  font-size: 11pt;
  font-style: italic;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--apt-c-dk);
}
.sect-mark-meta {
  font-family: 'Inter', sans-serif;
  font-size: 7.5pt;
  font-weight: 600;
  letter-spacing: 0.20em;
  text-transform: uppercase;
  color: var(--ink-soft);
  margin-left: auto;
}
.sect-mark-rule {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1.5pt;
  background: linear-gradient(90deg, var(--apt-c) 0%, var(--apt-c) 22mm, transparent 22mm);
}

/* ============ Welcome ============ */
.welcome {
  padding-top: 6mm;
}
.welcome p {
  font-family: 'Cormorant Garamond', serif;
  font-size: 14pt;
  line-height: 1.55;
  color: var(--ber);
  max-width: 150mm;
  margin: 0 0 10pt;
}
.welcome-sign {
  margin-top: 14mm;
  font-family: 'Cormorant Garamond', serif;
  font-style: italic;
  font-size: 14pt;
  color: var(--ber);
}
.welcome-signer {
  font-family: 'Cormorant Garamond', serif;
  font-weight: 600;
  font-size: 16pt;
  color: var(--ber-dk);
  margin-top: 3pt;
}
.welcome-pd {
  margin-top: 8mm;
  padding: 3mm 4mm;
  background: rgba(232, 194, 107, 0.10);
  break-inside: avoid;
  font-size: 9.5pt;
  line-height: 1.55;
  font-style: italic;
  color: var(--ink-soft, #6b5d63);
}
.welcome-pd-tag {
  font-family: 'Cormorant Garamond', serif;
  font-style: normal;
  font-weight: 700;
  font-size: 9pt;
  letter-spacing: 0.06em;
  color: var(--ber);
  margin-right: 1.5mm;
}
.welcome-pd-link {
  font-style: italic;
  color: var(--apt-c-dk);
  text-decoration: underline;
  white-space: nowrap;
}
.welcome-photo {
  margin: 14mm 0 0;
  break-inside: avoid;
  position: relative;
}
.wifi-photo {
  margin: 12mm 0 0;
  break-inside: avoid;
  position: relative;
}

/* ============ WiFi card ============ */
/* Versión print-friendly: sin fondo de color, solo borde fino con
   acento de la Hestía. Marca visible sin gastar tinta de fondo. */
.wifi-card {
  margin: 8mm 0 0;
  padding: 12mm 14mm;
  background: transparent;
  border-radius: 8mm 0 8mm 0;
  border: 1.5pt solid var(--apt-c);
  break-inside: avoid;
  position: relative;
}
.wifi-card::before {
  content: '';
  position: absolute;
  top: -1pt;
  left: -1pt;
  width: 18mm;
  height: 6pt;
  background: var(--apt-c);
  border-radius: 8mm 0 0 0;
}
.wifi-row { display: flex; align-items: baseline; gap: 14pt; margin-bottom: 8pt; }
.wifi-lbl {
  font-family: 'Inter', sans-serif;
  font-size: 8.5pt;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-soft);
  min-width: 32mm;
}
.wifi-val {
  font-family: 'JetBrains Mono', 'Courier New', monospace;
  font-size: 16pt;
  font-weight: 600;
  color: var(--ber-dk);
  letter-spacing: 0.02em;
}
.wifi-note {
  margin-top: 8mm;
  font-size: 9pt;
  color: var(--ink-soft);
  line-height: 1.55;
}

/* ============ Two-col text ============ */
.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10mm;
  margin-top: 4mm;
}
.two-col h3 { margin-top: 0; }

/* ============ Room sections ============ */
/* En modo compacto las habitaciones fluyen unas tras otras y
   sólo se rompe página si una no cabe. */
.room {
  break-before: auto;
  page-break-before: auto;
}
.room-body {
  font-family: 'Cormorant Garamond', serif;
  font-size: 13pt;
  line-height: 1.55;
  color: var(--ber);
  max-width: 145mm;
  margin-bottom: 8mm;
}
.recs {
  margin-top: 4mm;
  padding-top: 6mm;
  border-top: 1px solid var(--hair);
  break-inside: avoid;
  page-break-inside: avoid;
}
.recs-title {
  font-family: 'Inter', sans-serif;
  font-size: 8.5pt;
  font-weight: 700;
  letter-spacing: 0.20em;
  text-transform: uppercase;
  color: var(--apt-c);
  margin-bottom: 6pt;
}
.recs ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.recs li {
  padding: 4pt 0 4pt 18pt;
  border-bottom: 1px solid var(--hair);
  position: relative;
  font-size: 10pt;
  color: var(--ink);
  line-height: 1.55;
  break-inside: avoid;
}
.recs li:last-child { border-bottom: none; }
.recs li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 12pt;
  width: 8pt;
  height: 1px;
  background: var(--apt-c);
}

/* ============ Photo grid ============ */
/* Firma de marca: border-radius asimétrico 10px 0 10px 0
   (escalado a mm para A4) — esquinas top-left y bottom-right
   redondeadas, las otras dos rectas. */
.photos {
  margin: 8mm 0 0;
}
.photos-page {
  break-before: page;
  page-break-before: always;
  margin: 0;
}
.photos-page-eyebrow {
  font-family: 'Inter', sans-serif;
  font-size: 8.5pt;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--apt-c);
  margin-bottom: 7mm;
}
/* Fotos de galería con altura fija para llenar el A4 sin huecos.
   - cols-2 (3-4 fotos en 2x2): cada foto ~115mm de alto
   - cols-1 con 2 fotos: 115mm cada una, stacked
   - cols-1 con 1 foto: gran panorámica 190mm */
.photos-page .photos-grid.cols-2 .photo img {
  aspect-ratio: auto;
  height: 115mm;
}
.photos-page .photos-grid.cols-1 .photo img {
  aspect-ratio: auto;
  height: 115mm;
}
.photos-page .photos-grid.cols-1.single .photo img {
  height: 190mm;
}
/* Trío: 2 fotos arriba + 1 abajo a ancho completo */
.photos-page .photos-grid.trio .photo:nth-child(3) {
  grid-column: 1 / -1;
}
.photos-page .photos-grid.trio .photo:nth-child(3) img {
  height: 95mm;
}
.photos-grid {
  display: grid;
  gap: 6mm;
}
.photos-grid.cols-2 { grid-template-columns: 1fr 1fr; }
.photos-grid.cols-1 { grid-template-columns: 1fr; }
.photo {
  break-inside: avoid;
  page-break-inside: avoid;
  margin: 0;
}
/* Wrapper que recorta foto + watermark con la asimetría de marca.
   El badge nunca puede sobresalir de las esquinas redondeadas. */
.photo-frame {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 5mm 0 5mm 0;
  line-height: 0;
  background: var(--hair);
}
.photo-frame img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  display: block;
}
/* Room hero: wrapper más grande con asimetría más pronunciada */
.room-hero .photo-frame {
  border-radius: 8mm 0 8mm 0;
}
.room-hero .photo-frame img {
  aspect-ratio: auto;
  height: 115mm;
}
/* Welcome / wifi / feedback decorative photo */
.welcome-photo .photo-frame,
.wifi-photo .photo-frame {
  border-radius: 8mm 0 8mm 0;
}
.welcome-photo .photo-frame img,
.wifi-photo .photo-frame img {
  aspect-ratio: auto;
  height: 95mm;
}

/* Marca de agua sobre cada foto: caja oscura con logo blanco
   translúcido en la esquina inferior derecha. Firma de marca
   en cada imagen del PDF — igual concepto que la web. */
.wm-badge {
  position: absolute;
  bottom: 6pt;
  right: 6pt;
  width: 16pt;
  height: 16pt;
  background: rgba(42,15,46,0.42);
  border-radius: 2mm 0 2mm 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2pt;
  pointer-events: none;
}
.wm-badge .logo {
  width: 100%;
  height: 100%;
  opacity: 0.70;
  display: block;
  object-fit: contain;
}
.room-hero .wm-badge,
.welcome-photo .wm-badge,
.wifi-photo .wm-badge {
  width: 22pt;
  height: 22pt;
  bottom: 8pt;
  right: 8pt;
}
.photos-grid.cols-1 .photo .photo-frame {
  border-radius: 7mm 0 7mm 0;
}
.photos-grid.cols-1 .photo .photo-frame img {
  aspect-ratio: 16 / 9;
}
.photo figcaption {
  margin-top: 4pt;
  font-family: 'Cormorant Garamond', serif;
  font-style: italic;
  font-size: 10pt;
  letter-spacing: 0.01em;
  color: var(--ink-soft);
  line-height: 1.45;
}

.room-points {
  margin: 0 0 6mm;
  padding: 0;
  list-style: none;
}
.room-points li {
  padding: 4pt 0 4pt 14pt;
  position: relative;
  font-size: 10pt;
  line-height: 1.5;
  color: var(--ink);
  border-bottom: 1px solid var(--hair);
}
.room-points li::before {
  content: '·';
  position: absolute;
  left: 0;
  top: 2pt;
  color: var(--apt-c);
  font-weight: 700;
  font-size: 14pt;
  line-height: 1;
}

/* Hero photo (room intro) — más grande, marca asimétrica */
.room-hero {
  margin: 0 0 7mm;
  break-inside: avoid;
  position: relative;
}
.room-hero figcaption {
  margin-top: 6pt;
  font-family: 'Cormorant Garamond', serif;
  font-style: italic;
  font-size: 11pt;
  color: var(--ink-soft);
}

/* ============ Rules grid ============ */
.rules-intro {
  margin-bottom: 6mm;
  color: var(--ink-soft);
  font-size: 10.5pt;
  max-width: 150mm;
}
.rules {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4mm 8mm;
  margin-top: 4mm;
}
.rule {
  break-inside: avoid;
  page-break-inside: avoid;
  padding: 4mm 0;
  border-top: 1px solid var(--hair);
}
.rule-hd {
  display: flex;
  align-items: baseline;
  gap: 6pt;
  margin-bottom: 3pt;
}
.rule-icon { font-size: 14pt; }
.rule-title {
  font-family: 'Inter', sans-serif;
  font-size: 10pt;
  font-weight: 600;
  color: var(--ber-dk);
  letter-spacing: 0.01em;
}
.rule-d {
  margin-left: 22pt;
  font-size: 9pt;
  line-height: 1.5;
  color: var(--ink-soft);
}

/* ============ Categories list ============ */
/* Print-friendly: sin fondo, solo borde fino con accent. */
.cat-block {
  margin-bottom: 6mm;
  break-inside: avoid;
  padding: 5mm 6mm;
  border: 0.8pt solid color-mix(in srgb, var(--apt-c) 32%, transparent);
  border-radius: 6mm 0 6mm 0;
  background: transparent;
}
.cat-title {
  font-family: 'Cormorant Garamond', serif;
  font-size: 14pt;
  font-weight: 600;
  color: var(--apt-c-dk);
  margin-bottom: 5pt;
  padding-bottom: 3pt;
  border-bottom: 1px solid color-mix(in srgb, var(--apt-c) 25%, transparent);
}
.cat-items { margin: 0; padding: 0; list-style: none; }
.cat-items li {
  padding: 3pt 0;
  font-size: 9.5pt;
  line-height: 1.55;
  color: var(--ink);
  padding-left: 12pt;
  position: relative;
}
.cat-items li::before {
  content: '·';
  position: absolute;
  left: 0;
  top: 0;
  color: var(--apt-c);
  font-weight: 700;
  font-size: 14pt;
  line-height: 1.2;
}

/* ============ Restaurants ============ */
.resto-list {
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: r;
}
.resto-list li {
  break-inside: avoid;
  page-break-inside: avoid;
  position: relative;
  padding: 6pt 0 6pt 32pt;
  border-bottom: 1px solid var(--hair);
  font-size: 10pt;
  line-height: 1.5;
  color: var(--ink);
}
.resto-list li:last-child { border-bottom: none; }
.resto-list li::before {
  counter-increment: r;
  content: counter(r, decimal-leading-zero);
  position: absolute;
  left: 0;
  top: 7pt;
  font-family: 'Cormorant Garamond', serif;
  font-size: 14pt;
  font-weight: 600;
  color: var(--apt-c);
}

/* ============ PLACES enriquecidos (rating, specialty, tip, best) ============ */
.places-cat {
  break-inside: auto;
  page-break-inside: auto;
  margin: 3mm 0 5mm;
}
.places-cat-h {
  display: flex;
  align-items: baseline;
  gap: 5pt;
  margin-bottom: 2mm;
  padding-bottom: 1mm;
  border-bottom: 0.5pt solid var(--hair);
}
.places-cat-icon {
  font-size: 11pt;
}
.places-cat-name {
  font-family: 'Cormorant Garamond', serif;
  font-size: 12pt;
  font-weight: 600;
  color: var(--apt-c-dk);
  letter-spacing: 0.02em;
}
.places-cat-count {
  font-size: 8pt;
  color: var(--ink-soft, #6b5d63);
  font-style: italic;
  margin-left: auto;
}
.places-cat-more {
  font-size: 8pt;
  color: var(--ink-soft, #6b5d63);
  font-style: italic;
  margin: 1mm 0 0;
  padding-left: 4mm;
}
.place-item {
  break-inside: avoid;
  page-break-inside: avoid;
  margin-bottom: 1.5mm;
  padding: 1mm 0 1.5mm;
  border-bottom: 0.3pt dotted var(--hair);
  font-size: 8.5pt;
  line-height: 1.35;
}
.place-item:last-child { border-bottom: none; }
.place-item.is-featured {
  background: rgba(var(--apt-rgb, 122, 90, 35), 0.04);
  padding-left: 3mm;
  padding-right: 3mm;
  border-radius: 10pt 0 10pt 0;
  border-bottom: none;
}
.place-head {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4pt 8pt;
}
.place-star {
  color: var(--apt-c-dk);
  font-size: 9pt;
}
.place-name {
  font-weight: 600;
  color: var(--ink);
  font-size: 10pt;
}
.place-tier {
  font-size: 8pt;
  color: var(--apt-c-dk);
  letter-spacing: 0.06em;
}
.place-rating {
  font-size: 9pt;
  color: var(--ink-soft, #6b5d63);
  font-variant-numeric: tabular-nums;
}
.place-desc {
  margin-top: 1.5mm;
  color: var(--ink);
}
.place-meta {
  margin-top: 1.5mm;
  font-size: 9pt;
  color: var(--ink);
}
.place-meta-tag {
  font-weight: 600;
  color: var(--apt-c-dk);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 7.5pt;
}
.place-level {
  margin-top: 2mm;
  padding: 1.5mm 2.5mm;
  font-size: 9pt;
  line-height: 1.45;
  color: var(--ber-dk);
  background: rgba(232, 194, 107, 0.18);
  border-radius: 1mm;
}
.place-level-tag {
  font-weight: 600;
  color: var(--ber);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 7.5pt;
  margin-right: 1mm;
}
.disclaimer-box {
  margin: 4mm 0 5mm;
  padding: 3mm 4mm;
  background: rgba(141, 110, 99, 0.08);
  border-radius: 1mm;
  page-break-inside: avoid;
}
.disclaimer-tag {
  font-size: 7.5pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ber-dk);
  margin-bottom: 1.5mm;
}
.disclaimer-body {
  margin: 0;
  font-size: 9pt;
  line-height: 1.55;
  color: var(--ink);
}

.checkin-intro { margin: 0 0 4mm; font-size: 10pt; line-height: 1.6; color: var(--ink); }
.checkin-notice { margin: 0 0 4mm; padding: 3mm 3.5mm; background: rgba(58,170,187,.10); border-radius: 0 1.5mm 1.5mm 0; page-break-inside: avoid; }
.checkin-notice strong { display: block; margin-bottom: 1mm; font-size: 10.5pt; color: var(--ink); }
.checkin-notice p { margin: 0; font-size: 9.5pt; line-height: 1.55; color: var(--ink); }
.checkin-notice .checkin-notice-c { margin-top: 1.5mm; font-weight: 700; }
.checkin-mode:only-child { grid-column: 1 / -1; }
.checkin-h3 { margin: 6mm 0 2mm; font-size: 12pt; color: var(--apt-c-dk); }
.checkin-h4 { margin: 4mm 0 1.5mm; font-size: 10.5pt; font-weight: 700; color: var(--ink); }
.checkin-h5 { margin: 3mm 0 1mm; font-size: 9.5pt; font-weight: 700; color: var(--apt-c-dk); }
.arrmode-block { margin: 0 0 2mm; padding-bottom: 1mm; }
.before-list { margin: 1.5mm 0 2.5mm; padding-left: 5mm; }
.before-list li { font-size: 9.5pt; line-height: 1.5; margin-bottom: 1mm; }
.packlight { padding: 2.5mm 3mm; background: rgba(214,158,46,.12); border: 0.4pt solid rgba(214,158,46,.4); border-radius: 1.5mm; font-size: 9pt; line-height: 1.5; }
.arrival-closer { margin-top: 3mm; padding-top: 2mm; border-top: 0.4pt solid var(--apt-c); font-size: 10pt; color: var(--apt-c-dk); }
.checkin-modes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3mm;
  margin: 2mm 0 3mm;
}
.checkin-mode {
  padding: 3mm 3.5mm;
  border: 0.5pt solid rgba(0,0,0,0.15);
  border-radius: 2mm;
  background: rgba(250, 250, 249, 0.6);
  page-break-inside: avoid;
}
.checkin-mode-tag {
  display: inline-block;
  font-size: 7.5pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--apt-c-dk);
  background: rgba(58, 170, 187, 0.14);
  padding: 0.5mm 2mm;
  border-radius: 1mm;
  margin-bottom: 1.5mm;
}
.checkin-mode-body {
  margin: 0;
  font-size: 9pt;
  line-height: 1.55;
  color: var(--ink);
}
.checkin-garage {
  display: inline-block;
  padding: 2mm 4mm;
  background: rgba(232, 194, 107, 0.18);
  border-radius: 1mm;
  margin: 1mm 0 1.5mm;
}
.checkin-garage-apt {
  font-weight: 600;
  font-size: 10pt;
  margin-right: 2mm;
}
.checkin-garage-sep { color: var(--ink-soft); margin-right: 2mm; }
.checkin-garage-label {
  font-size: 7.5pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ber-dk);
  margin-right: 2mm;
}
.checkin-garage-num {
  font-size: 16pt;
  font-weight: 700;
  color: var(--ber-dk);
  font-variant-numeric: tabular-nums;
}
.checkin-note {
  font-size: 8.5pt;
  color: var(--ink-soft);
  margin-top: 0;
}
.airports-table { width: 100%; border-collapse: collapse; margin: 2mm 0 3mm; font-size: 9pt; }
.airports-table th, .airports-table td { padding: 1.2mm 2mm; border-bottom: 0.3pt solid rgba(0,0,0,.15); text-align: left; vertical-align: top; }
.airports-table th { font-size: 7.5pt; text-transform: uppercase; letter-spacing: 0.04em; color: var(--apt-c-dk); background: rgba(250,250,249,.6); }
.airports-table td.num, .airports-table th.num { text-align: right; font-variant-numeric: tabular-nums; }
.ap-code { font-family: monospace; font-weight: 700; color: var(--apt-c-dk); }
.ap-notes { font-size: 8.5pt; color: var(--ink); line-height: 1.4; }
.checkin-garbage { padding: 2mm 3mm; background: rgba(106,122,58,.08); border-radius: 1mm; margin-top: 1.5mm; }
.checkin-garbage p { margin: 0; font-size: 9pt; }
.ae-route { margin: 3mm 0 0; }
.ae-road { font-size: 9.5pt; font-weight: 700; color: var(--apt-c-dk); margin-bottom: 1.5mm; }
.ae-item { margin: 0 0 2mm; padding-left: 3mm; }
.ae-item strong { font-size: 10pt; color: var(--ink); }
.ae-town { font-size: 8.5pt; color: var(--ink-soft); }
.ae-note { font-size: 9pt; color: var(--ink-soft); line-height: 1.5; }
.ae-sublabel { font-size: 7.5pt; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-soft); margin: 2mm 0 1.2mm; }
.ae-kind { display: inline-block; font-size: 7pt; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: #fff; background: var(--apt-c-dk); border-radius: 2mm; padding: 0.2mm 1.6mm; margin-right: 1.2mm; }
.ae-kind-comprar { background: #B05A3C; }
.ae-kind-descansar { background: #6E7F4E; }

.events-cal { margin: 5mm 0 6mm; page-break-inside: auto; }
.events-cal h3 { margin: 0 0 1.5mm; font-size: 12pt; color: var(--apt-c-dk); }
.events-cal > p { font-size: 9.5pt; color: var(--ink-soft); margin: 0 0 3mm; }
.events-cal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
.events-cal-month { border: 0.5pt solid rgba(0,0,0,.15); border-radius: 1.5mm; padding: 2mm 3mm; background: rgba(250,250,249,.5); page-break-inside: avoid; }
.events-cal-head { display: flex; align-items: baseline; gap: 1.5mm; margin-bottom: 1mm; border-bottom: 0.3pt solid rgba(0,0,0,.1); padding-bottom: 1mm; }
.events-cal-num { font-size: 8pt; color: var(--ink-soft); font-weight: 700; }
.events-cal-name { font-size: 11pt; font-weight: 600; text-transform: capitalize; color: var(--apt-c-dk); }
.events-cal-month ul { list-style: none; margin: 0; padding: 0; }
.events-cal-month li { padding: 1mm 0 1.5mm; border-bottom: 0.2pt dotted rgba(0,0,0,.1); }
.events-cal-month li:last-child { border-bottom: none; }
.events-cal-name-row { font-size: 9pt; }
.events-cal-meta { font-size: 8pt; color: var(--ink-soft); }
.events-cal-desc { font-size: 8pt; color: var(--ink); line-height: 1.4; margin-top: 0.5mm; }

.dishes-section {
  margin: 6mm 0 8mm;
  page-break-inside: auto;
}
.dishes-title {
  margin: 0 0 1.5mm;
  font-size: 13pt;
  color: var(--apt-c-dk);
}
.dishes-intro {
  margin: 0 0 4mm;
  font-size: 9.5pt;
  color: var(--ink-soft);
  line-height: 1.5;
}
.dishes-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3mm;
}
.dish-card {
  border: 0.5pt solid rgba(0,0,0,0.15);
  border-radius: 2mm;
  padding: 3mm 3.5mm;
  background: rgba(250, 250, 249, 0.6);
  page-break-inside: avoid;
}
.dish-head {
  display: flex;
  align-items: flex-start;
  gap: 3mm;
  margin-bottom: 1.5mm;
}
.dish-icon {
  font-size: 14pt;
  line-height: 1;
}
.dish-titles { flex: 1; }
.dish-name {
  font-size: 10.5pt;
  font-weight: 600;
  line-height: 1.25;
  color: var(--ink);
  margin-bottom: 0.5mm;
}
.dish-region {
  display: inline-block;
  font-size: 7.5pt;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--apt-c-dk);
  background: rgba(202, 75, 38, 0.10);
  padding: 0.5mm 1.5mm;
  border-radius: 1mm;
}
.dish-desc {
  margin: 0 0 1.5mm;
  font-size: 9pt;
  line-height: 1.5;
  color: var(--ink);
}
.dish-tip {
  margin: 1.5mm 0;
  padding: 1.5mm 2.5mm;
  background: rgba(232, 194, 107, 0.14);
  border-radius: 0.8mm;
  font-size: 8.5pt;
  line-height: 1.5;
  color: var(--ink);
}
.dish-tip-tag {
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 7.5pt;
  color: var(--ber);
  margin-right: 1mm;
}
.dish-where {
  font-size: 8.5pt;
  line-height: 1.5;
  color: var(--ink);
  margin-top: 1.5mm;
}
.dish-where-tag {
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 7.5pt;
  color: var(--ber-dk);
  margin-right: 1mm;
}
.place-events {
  margin-top: 2mm;
  padding: 2mm 3mm;
  background: rgba(var(--apt-rgb, 122, 90, 35), 0.04);
  border-radius: 8pt 0 8pt 0;
  break-inside: avoid;
  page-break-inside: avoid;
}
.place-events-tag {
  font-weight: 700;
  color: var(--apt-c-dk);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-size: 7.5pt;
  margin-bottom: 1mm;
}
.place-events ul {
  margin: 0;
  padding-left: 4mm;
  font-size: 9pt;
  line-height: 1.45;
}
.place-events li { margin: 0.5mm 0; }
.place-event-when {
  color: var(--ink-soft, #6b5d63);
  font-style: italic;
  font-size: 8.5pt;
}

/* ============ Sites grid ============ */
.sites-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8mm;
}
.site-col h4 {
  font-size: 10pt;
  text-transform: uppercase;
  letter-spacing: 0.10em;
  color: var(--apt-c);
  border-bottom: 1px solid var(--hair-strong);
  padding-bottom: 2pt;
  margin-bottom: 4pt;
}
.site-col ul { margin: 0; padding: 0; list-style: none; }
.site-col li {
  padding: 2pt 0;
  font-size: 9pt;
  line-height: 1.45;
  color: var(--ink);
}
.site-col li a { color: var(--ink); }
.site-col li small {
  display: block;
  font-size: 7pt;
  color: var(--ink-soft);
  word-break: break-all;
}

/* ============ Phones ============ */
.phones-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 8mm;
}
.phone-row {
  break-inside: avoid;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 6pt 0;
  border-bottom: 1px solid var(--hair);
}
.phone-lbl {
  font-size: 10pt;
  color: var(--ink);
}
.phone-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11pt;
  font-weight: 600;
  color: var(--ber-dk);
  letter-spacing: 0.02em;
}

/* ============ Day plan ============ */
/* Print-friendly: sin fondo de color, borde + acento a la izquierda */
.dayplan {
  break-inside: avoid;
  page-break-inside: avoid;
  margin-bottom: 8mm;
  padding: 5mm 7mm;
  background: transparent;
  border: 0.8pt solid color-mix(in srgb, var(--apt-c) 30%, transparent);
  border-radius: 6mm 0 6mm 0;
}
.dayplan-title {
  font-family: 'Cormorant Garamond', serif;
  font-size: 13pt;
  font-weight: 600;
  color: var(--ber-dk);
  margin: 0 0 1mm;
}
.dayplan-meta {
  font-size: 8pt;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  color: var(--ink-soft);
  margin-bottom: 3mm;
}
.dayplan ol {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dayplan li {
  display: flex;
  gap: 8pt;
  padding: 3pt 0;
  font-size: 9.5pt;
  line-height: 1.45;
}
.dayplan-t {
  font-family: 'JetBrains Mono', monospace;
  font-weight: 600;
  font-size: 9pt;
  color: var(--apt-c);
  min-width: 36pt;
}
.dayplan-d {
  font-size: 8.5pt;
  color: var(--ink-soft);
  margin-top: 1pt;
}
.dayplan-tip {
  margin-top: 4mm;
  padding-top: 3mm;
  border-top: 1px dashed var(--hair-strong);
  font-style: italic;
  font-size: 9pt;
  color: var(--ink-soft);
}

/* ============ Closing / back cover ============ */
.closing-quote {
  font-family: 'Cormorant Garamond', serif;
  font-style: italic;
  font-size: 16pt;
  line-height: 1.45;
  color: var(--ber);
  max-width: 130mm;
  margin: 0 0 8mm;
}

/* ============ Por qué Hestía ============ */
.porque .section-hd h2 { font-size: 28pt; }
.porque-sub {
  font-family: 'Cormorant Garamond', serif;
  font-style: italic;
  font-size: 14pt;
  color: var(--ber);
  margin-top: 4pt;
}
.porque-origin,
.porque-values,
.porque-traveler {
  break-inside: avoid-page;
  margin-top: 10mm;
}
.porque-origin .eyebrow,
.porque-values .eyebrow,
.porque-traveler .eyebrow {
  color: var(--apt-c);
  font-size: 9pt;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}
.porque-h3 {
  font-family: 'Cormorant Garamond', serif;
  font-weight: 500;
  font-size: 20pt;
  line-height: 1.18;
  color: var(--ber-dk);
  margin: 4pt 0 8pt;
  max-width: 150mm;
}
.porque-p {
  font-family: 'Cormorant Garamond', serif;
  font-size: 13pt;
  line-height: 1.55;
  color: var(--ber);
  max-width: 150mm;
  margin: 0 0 8pt;
}
.porque-quote {
  margin: 10mm 0 0;
  padding: 0 0 0 8mm;
  break-inside: avoid;
}
.porque-quote p {
  font-family: 'Cormorant Garamond', serif;
  font-style: italic;
  font-size: 16pt;
  line-height: 1.45;
  color: var(--ber-dk);
  margin: 0 0 4pt;
}
.porque-quote-attr {
  font-family: 'Inter', sans-serif;
  font-size: 9pt;
  letter-spacing: 0.10em;
  color: var(--ink-soft);
}
.porque-closing {
  font-family: 'Cormorant Garamond', serif;
  font-style: italic;
  font-size: 14pt;
  color: var(--apt-c-dk);
  margin: 8mm 0 0;
  text-align: center;
}

/* HESTIA letters — H E S T I A */
.hestia-letters {
  display: grid;
  gap: 5mm;
  margin: 7mm 0 0;
}
.hestia-letter {
  break-inside: avoid;
  display: grid;
  grid-template-columns: 32pt 1fr;
  gap: 10pt;
  align-items: start;
  padding: 4mm 0;
  border-top: 0.6pt solid var(--hair);
}
.hl-letter {
  font-family: 'Cormorant Garamond', serif;
  font-size: 34pt;
  font-weight: 500;
  line-height: 1;
  color: var(--apt-c);
}
.hl-name {
  font-family: 'Inter', sans-serif;
  font-size: 10pt;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ber-dk);
  margin-bottom: 3pt;
}
.hl-desc {
  font-family: 'Cormorant Garamond', serif;
  font-size: 12pt;
  line-height: 1.5;
  color: var(--ink);
}

.traveler-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 6mm;
  margin-top: 6mm;
}
.traveler-card {
  break-inside: avoid;
  padding: 4mm 4mm;
  border: 0.8pt solid color-mix(in srgb, var(--apt-c) 30%, transparent);
  border-radius: 5mm 0 5mm 0;
}
.traveler-icon {
  font-size: 22pt;
  margin-bottom: 3pt;
}
.traveler-t {
  font-family: 'Cormorant Garamond', serif;
  font-size: 13pt;
  font-weight: 500;
  color: var(--ber-dk);
  margin-bottom: 3pt;
  line-height: 1.25;
}
.traveler-d {
  font-size: 9pt;
  line-height: 1.45;
  color: var(--ink-soft);
}

.back-cover {
  page: cover;
  position: relative;
  z-index: 100;
  width: 210mm;
  height: 297mm;
  margin: 0;
  background: var(--ber-dk);
  color: var(--crema);
  break-before: page;
}
.back-cover-inner {
  padding: 30mm 22mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
}
.back-mark {
  display: flex;
  align-items: center;
  gap: 12pt;
  font-family: 'Cormorant Garamond', serif;
  font-size: 28pt;
  font-style: italic;
  color: var(--crema-warm);
  margin-bottom: 8mm;
}
.back-mark .logo {
  width: 38pt;
  height: 38pt;
}
.back-meta {
  font-family: 'Inter', sans-serif;
  font-size: 9pt;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--crema-warm);
  opacity: 0.75;
}
.back-meta a { color: var(--crema-warm); }
.back-meta div { margin-bottom: 4pt; }
`;

// ---------------------------------------------------------------
// 4) HTML por sección
// ---------------------------------------------------------------
function renderCover(aptId, lang, aptData, byApt) {
  const guideData = byApt[aptId][lang];
  // Cover photo: el mismo hero que abre la página de cada Hestía en la web
  const heroImg = aptData.hero_img || aptData.gallery_imgs[0];
  return `
  <div class="cover" style="background-image: url('${fileUrl(heroImg)}')">
    <div class="cover-mark">
      ${logoIMG('logo--cream')}
      Hestía
    </div>
    <div class="cover-content">
      <div class="cover-eyebrow">${esc(lang === 'es' ? 'Guía del huésped · ' : 'Guest guide · ')}${esc(aptData.num)}</div>
      <h1 class="cover-title">Hestía <em>${esc(aptData.name_short)}</em></h1>
      <p class="cover-tagline">${esc(guideData.cover_tagline)}</p>
    </div>
    <div class="cover-foot">
      <span>${esc(aptData.license)}</span>
      <span>${esc(lang === 'es' ? 'Vera Playa · Almería' : 'Vera Playa · Almería, Spain')}</span>
    </div>
  </div>`;
}

function renderWelcome(shared, aptData, lang) {
  const w = shared.welcome;
  return `
  <section class="welcome compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(w.title.split(' ')[0]).toUpperCase()}</div>
      <h2>${esc(w.title)}</h2>
    </div>
    ${w.paras.map(p => `<p>${esc(p)}</p>`).join('\n')}
    <div class="welcome-sign">${esc(w.sign)}</div>
    <div class="welcome-signer">${esc(w.signer)}</div>

    ${w.pdNote ? `
      <p class="welcome-pd">
        <span class="welcome-pd-tag">${lang === 'es' ? 'P.D.' : 'P.S.'}</span> ${esc(w.pdNote)}
        <a class="welcome-pd-link" href="${esc(w.pdLinkHref)}">${esc(w.pdLinkLabel)} →</a>
      </p>
    ` : ''}
  </section>`;
}

function renderEquipo(shared, aptData, lang) {
  const e = shared.equipo;
  if (!e) return '';
  return `
  <section class="welcome compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(e.title.split(' ')[0]).toUpperCase()}</div>
      <h2>${esc(e.title)}</h2>
    </div>
    ${e.intro ? `<p>${esc(e.intro)}</p>` : ''}
    <div class="rules">
      ${e.members.map(m => `
        <div class="rule">
          <div class="rule-hd">
            <span class="rule-title">${esc(m.name)} · ${esc(m.role)}</span>
          </div>
          <div class="rule-d">${esc(m.body)}</div>
        </div>`).join('\n')}
    </div>
    ${e.pdNote ? `
      <p class="welcome-pd">
        <span class="welcome-pd-tag">${lang === 'es' ? 'P.D.' : 'P.S.'}</span> ${esc(e.pdNote)}
        <a class="welcome-pd-link" href="${esc(e.pdLinkHref)}">${esc(e.pdLinkLabel)} →</a>
      </p>
    ` : ''}
  </section>`;
}

function renderRegistro(shared, aptData, aptId, lang) {
  const r = shared.registro;
  if (!r) return '';
  const href = `https://www.hestiayourhome.com/registro.html?apt=${aptId}`;
  return `
  <section class="welcome compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(r.title.split(' ')[0]).toUpperCase()}</div>
      <h2>${esc(r.title)}</h2>
    </div>
    <p>${esc(r.intro)}</p>
    <p class="welcome-pd"><a class="welcome-pd-link" href="${esc(href)}">${esc(r.cta)} →</a></p>
  </section>`;
}

function renderPretrip(shared, aptData, lang) {
  const p = shared.pretrip;
  if (!p) return '';
  return `
  <section class="compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(p.title.toUpperCase())}</div>
      <h2>${esc(p.title)}</h2>
    </div>
    <p class="rules-intro">${esc(p.intro)}</p>
    <div class="rules">
      ${p.items.map(item => `
        <div class="rule">
          <div class="rule-hd">
            <span class="rule-icon">${item.icon}</span>
            <span class="rule-title">${esc(item.t)}</span>
          </div>
          <div class="rule-d">${esc(item.d)}</div>
        </div>`).join('\n')}
    </div>
  </section>`;
}

function renderExpectativas(shared, aptData, lang) {
  const x = shared.expectativas;
  if (!x) return '';
  return `
  <section class="welcome compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(x.title.split(' ')[0]).toUpperCase()}</div>
      <h2>${esc(x.title)}</h2>
    </div>
    ${x.paras.map(p => `<p>${esc(p)}</p>`).join('\n')}
  </section>`;
}

function renderCheckin(shared, aptData, aptGuide, lang) {
  const c = shared.checkin;
  if (!c) return '';
  const garageSpot = (aptGuide && aptGuide.garageSpot) || aptData.garageSpot || '—';
  const aptName = (aptData[lang] && aptData[lang].name) || aptData.name || '';
  return `
  <section class="checkin">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc((c.title.split(' ')[0]).toUpperCase())}</div>
      <h2>${esc(c.title)}</h2>
    </div>
    <p class="checkin-intro">${esc(c.intro)}</p>
    ${c.arrivalNotice ? `<div class="checkin-notice"><strong>${esc(c.arrivalNotice.title)}</strong><p>${esc(c.arrivalNotice.body)}</p>${c.arrivalNotice.contacts ? `<p class="checkin-notice-c">${esc(c.arrivalNotice.contacts)}</p>` : ''}</div>` : ''}

    ${c.beforeItems ? `
    <h3 class="checkin-h3">${esc(c.beforeTitle)}</h3>
    <p>${esc(c.beforeIntro)}</p>
    <ul class="before-list">
      ${c.beforeItems.map(it => `<li>${esc(it)}</li>`).join('')}
    </ul>
    ${c.packLightBody ? `<div class="packlight"><strong>${esc(c.packLightTitle)}</strong> ${esc(c.packLightBody)}</div>` : ''}
    ` : ''}

    <h3 class="checkin-h3">${lang === 'es' ? 'Cómo llegar a Hestía' : 'How to get to Hestía'}</h3>
    <p>${lang === 'es'
      ? 'Vengas como vengas, en avión, autobús, tren o coche, esto es lo que necesitas saber según tu medio de transporte. Te enviamos siempre las indicaciones exactas para los últimos kilómetros.'
      : 'However you come, by plane, bus, train or car, here is what you need to know by transport mode. We always send you the exact directions for the last few kilometres.'}</p>

    ${c.airports ? `
    <h4 class="checkin-h4">${lang === 'es' ? 'En avión' : 'By plane'}</h4>
    <p>${esc(c.airportsIntro)}</p>
    <table class="airports-table">
      <thead><tr><th>${lang === 'es' ? 'Código' : 'Code'}</th><th>${lang === 'es' ? 'Aeropuerto' : 'Airport'}</th><th class="num">km</th><th class="num">${lang === 'es' ? 'Tiempo' : 'Time'}</th><th>${lang === 'es' ? 'Notas' : 'Notes'}</th></tr></thead>
      <tbody>
        ${c.airports.map(a => `<tr>
          <td class="ap-code">${esc(a.code)}</td>
          <td><strong>${esc(a.name)}</strong></td>
          <td class="num">${a.km}</td>
          <td class="num">${esc(a.time)}</td>
          <td class="ap-notes">${esc(a.notes)}</td>
        </tr>`).join('')}
      </tbody>
    </table>
    <p class="checkin-note"><em>${esc(c.airportsTip)}</em></p>
    ` : ''}

    ${(c.stations && c.stations.some(st => st.type === 'BUS')) ? `
    <h4 class="checkin-h4">${lang === 'es' ? 'En autobús' : 'By bus'}</h4>
    <p>${lang === 'es'
      ? 'La estación de autobuses de Vera está a 5-10 min en taxi desde Hestía. ALSA la conecta con Almería, Murcia, Mojácar, Cuevas del Almanzora y Águilas.'
      : 'Vera bus station is a 5-10 min taxi from Hestía. ALSA links it with Almería, Murcia, Mojácar, Cuevas del Almanzora and Águilas.'}</p>
    <table class="airports-table">
      <tbody>
        ${c.stations.filter(st => st.type === 'BUS').map(st => `<tr>
          <td class="ap-code">${esc(st.type)}</td>
          <td><strong>${esc(st.name)}</strong></td>
          <td class="num">${st.km}</td>
          <td class="num">${esc(st.time)}</td>
          <td class="ap-notes">${esc(st.notes)}</td>
        </tr>`).join('')}
      </tbody>
    </table>
    ` : ''}

    ${(c.stations && c.stations.some(st => st.type === 'TRN')) ? `
    <h4 class="checkin-h4">${lang === 'es' ? 'En tren' : 'By train'}</h4>
    <p>${lang === 'es'
      ? 'Todavía no hay tren directo a Vera: lo más práctico es bajar en Almería capital o Murcia y seguir en bus, taxi o coche de alquiler.'
      : 'There is no direct train to Vera yet: the easiest is to get off in Almería city or Murcia and continue by bus, taxi or rental car.'}</p>
    <table class="airports-table">
      <tbody>
        ${c.stations.filter(st => st.type === 'TRN').map(st => `<tr>
          <td class="ap-code">${esc(st.type)}</td>
          <td><strong>${esc(st.name)}</strong></td>
          <td class="num">${st.km}</td>
          <td class="num">${esc(st.time)}</td>
          <td class="ap-notes">${esc(st.notes)}</td>
        </tr>`).join('')}
      </tbody>
    </table>
    ${c.stationsAve ? `<div class="checkin-garbage"><p><strong>${esc(c.stationsAveTitle)}</strong> ${esc(c.stationsAve)}</p></div>` : ''}
    ` : ''}

    <h4 class="checkin-h4">${lang === 'es' ? 'En coche' : 'By car'}</h4>
    ${c.carText ? `<p>${esc(c.carText)}</p>` : ''}
    ${c.carAccompany ? `<p class="checkin-note"><em>${esc(c.carAccompany)}</em></p>` : ''}
    ${shared.__arrivalEats ? `
    <h3 class="checkin-h3">${esc(shared.__arrivalEats.title)}</h3>
    <p>${esc(shared.__arrivalEats.intro)}</p>
    ${shared.__arrivalEats.routes.map(r => `
      <div class="ae-route">
        <div class="ae-road">${esc(r.road)}</div>
        ${shared.__arrivalEats.eatLabel ? `<div class="ae-sublabel">${esc(shared.__arrivalEats.eatLabel)}</div>` : ''}
        ${r.stops.map(sp => `
          <div class="ae-item">
            <strong>${esc(sp.name)}</strong> <span class="ae-town">· ${esc(sp.town)}</span><br/>
            <span class="ae-note">${esc(sp.note)}</span>
          </div>`).join('')}
        ${(r.breaks && r.breaks.length) ? `
        ${shared.__arrivalEats.breakLabel ? `<div class="ae-sublabel">${esc(shared.__arrivalEats.breakLabel)}</div>` : ''}
        ${r.breaks.map(sp => `
          <div class="ae-item ae-item-break">
            <span class="ae-kind ae-kind-${sp.kind}">${esc((shared.__arrivalEats.kinds || {})[sp.kind] || '')}</span>
            <strong>${esc(sp.name)}</strong> <span class="ae-town">· ${esc(sp.town)}</span><br/>
            <span class="ae-note">${esc(sp.note)}</span>
          </div>`).join('')}` : ''}
      </div>`).join('')}
    ${shared.__arrivalEats.closer ? `<p class="arrival-closer"><em>${esc(shared.__arrivalEats.closer)}</em></p>` : ''}
    ` : ''}

    <h3 class="checkin-h3">${esc(c.modalitiesTitle)}</h3>
    <div class="checkin-modes">
      ${c.modalities.map((m, i) => `
        <div class="checkin-mode">
          <div class="checkin-mode-tag">${esc(m.tag)}</div>
          <p class="checkin-mode-body">${esc(m.body)}</p>
          ${i === 0 && aptGuide && aptGuide.selfCheckinVideo ? `<p class="checkin-mode-body"><a href="${esc(aptGuide.selfCheckinVideo)}"><strong>${lang === 'es' ? 'Vídeo de la llegada autónoma, paso a paso' : 'Self check-in video, step by step'}</strong></a>: ${esc(aptGuide.selfCheckinVideo.replace(/^https:\/\/www\./, ''))}</p>` : ''}
        </div>`).join('')}
    </div>

    <h3 class="checkin-h3">${esc(c.garageTitle)}</h3>
    <p>${esc(c.garageIntro)}</p>
    <div class="checkin-garage">
      <span class="checkin-garage-apt">${esc(aptName)}</span>
      <span class="checkin-garage-sep">·</span>
      <span class="checkin-garage-label">${lang === 'es' ? 'Plaza' : 'Spot'}</span>
      <span class="checkin-garage-num">${esc(garageSpot)}</span>
    </div>
    <p class="checkin-note"><em>${esc(c.garageNote)}</em></p>

    <h3 class="checkin-h3">${esc(c.checkoutTitle)}</h3>
    <p>${esc(c.checkoutBody)}</p>

    ${c.garbageBody ? `
    <h3 class="checkin-h3">${esc(c.garbageTitle)}</h3>
    <div class="checkin-garbage"><p>${esc(c.garbageBody)}</p></div>
    ` : ''}
  </section>`;
}

// Calendario consolidado de eventos por mes (escanea PLACES.events)
function renderEventsCalendar(PLACES, lang) {
  if (!Array.isArray(PLACES)) return '';
  const MONTHS_ES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const MONTHS = lang === 'es' ? MONTHS_ES : MONTHS_EN;
  function monthIdx(when) {
    if (!when) return -1;
    const lower = when.toLowerCase();
    for (let i = 0; i < MONTHS_ES.length; i++) if (lower.includes(MONTHS_ES[i])) return i;
    const m = lower.match(/(\d{1,2})[\/\-](\d{1,2})/);
    if (m) { const mo = parseInt(m[2], 10); if (mo >= 1 && mo <= 12) return mo - 1; }
    return -1;
  }
  const all = [];
  PLACES.forEach(p => {
    if (Array.isArray(p.events)) p.events.forEach(e => {
      const mi = monthIdx(e.when);
      if (mi >= 0) all.push({ ...e, place: p.name, monthIdx: mi });
    });
  });
  if (all.length === 0) return '';
  const byMonth = Array.from({ length: 12 }, () => []);
  all.forEach(e => byMonth[e.monthIdx].push(e));
  return `
    <div class="events-cal">
      <h3>${lang === 'es' ? 'Eventos y fiestas patronales · año a vista de pájaro' : 'Events & patron-saint festivals · year at a glance'}</h3>
      <p>${lang === 'es' ? 'Calendario consolidado de fiestas y eventos de los pueblos del entorno.' : 'Consolidated calendar of festivals and events from the surrounding villages.'}</p>
      <div class="events-cal-grid">
        ${MONTHS.map((mname, mi) => {
          const evs = byMonth[mi];
          if (evs.length === 0) return '';
          return `<div class="events-cal-month">
            <div class="events-cal-head"><span class="events-cal-num">${String(mi+1).padStart(2,'0')}</span> <span class="events-cal-name">${esc(mname.charAt(0).toUpperCase() + mname.slice(1))}</span></div>
            <ul>
              ${evs.map(e => `<li>
                <div class="events-cal-name-row"><strong>${esc(e.name)}</strong></div>
                <div class="events-cal-meta">${esc(e.when)} · <em>${esc(e.place)}</em></div>
                ${e.d ? `<div class="events-cal-desc">${esc(e.d)}</div>` : ''}
              </li>`).join('')}
            </ul>
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

function renderWifi(shared, aptData, aptGuide, lang) {
  const w = { ...shared.wifi, ...((aptGuide && aptGuide[lang] && aptGuide[lang].wifi) || {}) };
  return `
  <section class="compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(w.title.toUpperCase())}</div>
      <h2>${esc(w.title)}</h2>
    </div>
    <p>${esc(w.intro)}</p>
    <div class="wifi-card">
      <div class="wifi-row">
        <span class="wifi-lbl">${esc(w.ssidLabel)}</span>
        <span class="wifi-val">${esc(w.ssidValue)}</span>
      </div>
      <div class="wifi-row">
        <span class="wifi-lbl">${esc(w.passLabel)}</span>
        <span class="wifi-val">${esc(w.passValue)}</span>
      </div>
      <div class="wifi-note">${esc(w.note)}</div>
    </div>
  </section>`;
}

function renderNameAndWhy(shared, aptData, lang) {
  const w = shared.why;
  if (!w) return '';
  return `
  <section class="compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(w.title.toUpperCase())}</div>
      <h2>${esc(w.title)}</h2>
    </div>
    ${w.paras.map(p => `<p style="font-family:'Cormorant Garamond',serif;font-size:13pt;line-height:1.55;color:var(--ber);max-width:150mm">${esc(p)}</p>`).join('\n')}
  </section>`;
}

function renderCleaning(shared, aptData, lang) {
  const c = shared.cleaning;
  return `
  <section class="compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(c.title.toUpperCase())}</div>
      <h2>${esc(c.title)}</h2>
    </div>
    <p>${esc(c.intro)}</p>
    <p class="subtle" style="font-size:9.5pt">${esc(c.note)}</p>
    <div class="recs">
      <div class="recs-title">${esc({ es: 'Para que sea perfecto', en: 'To keep it perfect' }[shared.__lang] || 'Para que sea perfecto')}</div>
      <ul>${c.recs.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
    </div>
  </section>`;
}

function renderRules(shared, aptData, lang) {
  const r = shared.rules;
  return `
  <section class="compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(r.title.toUpperCase())}</div>
      <h2>${esc(r.title)}</h2>
    </div>
    <p class="rules-intro">${esc(r.intro)}</p>
    <div class="rules">
      ${r.items.map(item => `
        <div class="rule">
          <div class="rule-hd">
            <span class="rule-icon">${item.icon}</span>
            <span class="rule-title">${esc(item.t)}</span>
          </div>
          <div class="rule-d">${esc(item.d)}</div>
        </div>`).join('\n')}
    </div>
  </section>`;
}

function renderRoom(room, aptData, roomPhotos, urbFallback, aptId, lang) {
  // Modo compacto: las galerías de habitaciones y la foto hero por
  // estancia se eliminaron para reducir el PDF de ~102 a ~40-50
  // páginas. La portada conserva su foto. Las imágenes siguen
  // disponibles en la web (apartment-guide.jsx).
  const points = room.points || null;

  return `
  <section class="room compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(room.title.toUpperCase())}</div>
      <h2>${esc(room.title)}</h2>
    </div>

    <p class="room-body">${esc(room.body)}</p>

    ${points ? `
      <ul class="room-points">
        ${points.map(p => `<li>${esc(p)}</li>`).join('')}
      </ul>` : ''}

    <div class="recs">
      <div class="recs-title">${esc(lang === 'es' ? 'Recomendaciones' : 'Recommendations')}</div>
      <ul>${room.recs.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
    </div>
  </section>`;
}

// Galería de fotos de una estancia: rompe a página nueva y reparte
// las fotos en filas de 2 o 1 según cuántas haya, ocupando el ancho
// completo de la página A4 para que no quede espacio vacío.
function renderRoomGallery(photos, room, lang) {
  const n = photos.length;
  // Agrupamos por bloques de hasta 4 fotos por página (2x2)
  const pages = [];
  for (let i = 0; i < n; i += 4) pages.push(photos.slice(i, i + 4));

  return pages.map((pagePhotos, pi) => {
    // 1 foto → panorámica grande; 2 fotos → 1 col stacked;
    // 3 fotos → 2x2 con la tercera span 2 cols; 4 fotos → 2x2
    let cols;
    if (pagePhotos.length === 1)      cols = 'cols-1 single';
    else if (pagePhotos.length === 2) cols = 'cols-1';
    else if (pagePhotos.length === 3) cols = 'cols-2 trio';
    else                              cols = 'cols-2';
    return `
    <div class="photos photos-page">
      <div class="photos-page-eyebrow">${esc(lang === 'es' ? 'Galería' : 'Gallery')} · ${esc(room.title.toLowerCase())}</div>
      <div class="photos-grid ${cols}">
        ${pagePhotos.map(p => `
          <figure class="photo">
            ${photoFrame(p.src)}
            ${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}
          </figure>`).join('')}
      </div>
    </div>`;
  }).join('');
}

function renderSurroundings(shared, aptData, lang) {
  const s = shared.surroundings;
  return `
  <section>
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(s.title.toUpperCase())}</div>
      <h2>${esc(s.title)}</h2>
    </div>
    <p>${esc(s.intro)}</p>
    ${s.sources.map(src => `<p class="subtle" style="font-size:10pt">${esc(src)}</p>`).join('')}
    ${s.disclaimer ? `
    <aside class="disclaimer-box">
      <div class="disclaimer-tag">${esc(s.disclaimer_title)}</div>
      <p class="disclaimer-body">${esc(s.disclaimer)}</p>
    </aside>` : ''}

    <h3 style="margin-top:10mm">${esc(lang === 'es' ? 'Lo esencial alrededor' : 'Essentials nearby')}</h3>
    <div class="two-col">
      ${s.categories.map(c => `
        <div class="cat-block">
          <div class="cat-title">${esc(c.title)}</div>
          <ul class="cat-items">${c.items.map(it => `<li>${esc(it)}</li>`).join('')}</ul>
        </div>`).join('')}
    </div>

    <h3 style="margin-top:12mm">${esc(s.restaurants_title)}</h3>
    <ol class="resto-list">
      ${s.restaurants.map(r => `<li>${esc(r)}</li>`).join('')}
    </ol>

    <h3 style="margin-top:12mm">${esc(s.sites.title)}</h3>
    <div class="sites-grid">
      ${s.sites.groups.map(g => `
        <div class="site-col">
          <h4>${esc(g.title)}</h4>
          <ul>${g.links.map(l => `
            <li>
              <strong>${esc(l.label)}</strong>
              <small>${esc(l.url.replace(/^https?:\/\//, ''))}</small>
            </li>`).join('')}
          </ul>
        </div>`).join('')}
    </div>
  </section>`;
}

// ---------------------------------------------------------------
// ICONIC_DISHES: platos típicos de Almería y Murcia al inicio de Sabores.
// Cada plato → tarjeta con icono, nombre, región, descripción, tip y
// sitios donde probarlo (placeIds → nombres de PLACES, o whereText).
// ---------------------------------------------------------------
function renderIconicDishes(dishes, PLACES, aptData, lang) {
  if (!Array.isArray(dishes) || dishes.length === 0) return '';
  const placeById = id => (PLACES || []).find(p => p.id === id);
  const cards = dishes.map(d => {
    const name = lang === 'es' ? d.name_es : d.name_en;
    const region = lang === 'es' ? d.region_es : d.region_en;
    const desc = lang === 'es' ? d.desc_es : d.desc_en;
    const tip = lang === 'es' ? d.tip_es : d.tip_en;
    const whereText = lang === 'es' ? d.where_es : d.where_en;
    const refs = (d.placeIds || []).map(placeById).filter(Boolean);
    const whereBlock = refs.length > 0
      ? `<div class="dish-where"><span class="dish-where-tag">${lang === 'es' ? 'Dónde:' : 'Where:'}</span> ${refs.map(p => esc(p.name)).join(' · ')}</div>`
      : (whereText ? `<div class="dish-where"><span class="dish-where-tag">${lang === 'es' ? 'Dónde:' : 'Where:'}</span> ${esc(whereText)}</div>` : '');
    return `
      <article class="dish-card">
        <div class="dish-head">
          <span class="dish-icon">${esc(d.icon || '🍴')}</span>
          <div class="dish-titles">
            <div class="dish-name">${esc(name)}</div>
            <div class="dish-region">${esc(region)}</div>
          </div>
        </div>
        <p class="dish-desc">${esc(desc)}</p>
        ${tip ? `<div class="dish-tip"><span class="dish-tip-tag">${lang === 'es' ? 'Tip:' : 'Tip:'}</span> ${esc(tip)}</div>` : ''}
        ${whereBlock}
      </article>`;
  }).join('');
  return `
    <section class="dishes-section">
      <h3 class="dishes-title">${esc(lang === 'es' ? 'Platos típicos · pídelos por nombre' : 'Iconic dishes · order them by name')}</h3>
      <p class="dishes-intro">${esc(lang === 'es'
        ? 'Una selección de lo que merece la pena probar en la zona — entre Almería y Murcia — con los sitios concretos donde lo bordan.'
        : 'A short list of what is worth trying in the area — between Almería and Murcia — with the specific spots that nail each dish.')}</p>
      <div class="dishes-grid">${cards}</div>
    </section>`;
}

// ---------------------------------------------------------------
// PLACES enriquecidos: agrupados por categoría con specialty/tip/best/rating.
// Solo categorías relevantes para el huésped: comer/beber/playas/mercados/celíaco.
// ---------------------------------------------------------------
function renderPlacesRich(PLACES, CATEGORIES, aptData, lang) {
  if (!PLACES || !CATEGORIES) return '';
  // Modo compacto: top 8 lugares por categoría (todos los featured
  // + mejores ratings hasta 8). En la web siguen estando todos los
  // 230 lugares; el PDF prioriza recomendación curada para que
  // quepa en ~40-50 páginas. Los eventos por lugar ya están
  // consolidados en EventsCalendar — no se duplican aquí.
  const MAX_PER_CAT = 6;
  const CAT_ORDER = ['restaurant', 'bar', 'beach', 'beach-hard', 'beach-srvc', 'beach-nude', 'beach-dog', 'market', 'celiac', 'activity', 'sport', 'bodega', 'fish', 'super', 'fuel', 'ev-charge', 'health', 'vet', 'physio', 'pharmacy', 'town', 'culture'];
  const catsById = new Map(CATEGORIES.map(c => [c.id, c]));

  const byCat = {};
  for (const p of PLACES) {
    if (p.cat === 'home') continue;
    if (!byCat[p.cat]) byCat[p.cat] = [];
    byCat[p.cat].push(p);
  }

  const sortPlaces = (list) => list.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.featured && b.featured) return (a.featuredOrder || 99) - (b.featuredOrder || 99);
    if ((b.rating || 0) !== (a.rating || 0)) return (b.rating || 0) - (a.rating || 0);
    return a.name.localeCompare(b.name);
  });

  const blocks = [];
  for (const catId of CAT_ORDER) {
    const items = byCat[catId];
    if (!items || !items.length) continue;
    const cat = catsById.get(catId);
    if (!cat) continue;
    sortPlaces(items);
    const shown = items.slice(0, MAX_PER_CAT);
    const hidden = items.length - shown.length;
    blocks.push(`
      <div class="places-cat">
        <div class="places-cat-h">
          <span class="places-cat-icon">${esc(cat.icon || '')}</span>
          <span class="places-cat-name">${esc(cat[lang] || cat.es)}</span>
          <span class="places-cat-count">${shown.length}${hidden > 0 ? ` / ${items.length}` : ''}</span>
        </div>
        ${shown.map(p => {
          const tagPide = lang === 'es' ? 'Pide' : 'Order';
          const tagBest = lang === 'es' ? 'Lo mejor' : 'Highlight';
          const tagTip  = lang === 'es' ? 'Tip'  : 'Tip';
          const metaParts = [];
          if (p.specialty) metaParts.push(`<span class="place-meta-tag">${tagPide}:</span> ${esc(p.specialty)}`);
          if (p.best)      metaParts.push(`<span class="place-meta-tag">${tagBest}:</span> ${esc(p.best)}`);
          if (p.tip)       metaParts.push(`<span class="place-meta-tag">${tagTip}:</span> ${esc(p.tip)}`);
          return `
          <div class="place-item${p.featured ? ' is-featured' : ''}">
            <div class="place-head">
              ${p.featured ? '<span class="place-star">✦</span>' : ''}
              <span class="place-name">${esc(p.name)}</span>
              ${p.tier ? `<span class="place-tier">${esc(p.tier)}</span>` : ''}
              ${typeof p.rating === 'number' ? `<span class="place-rating">⭐ ${p.rating.toFixed(1)}</span>` : ''}
            </div>
            ${p.desc ? `<div class="place-desc">${esc(p.desc)}</div>` : ''}
            ${metaParts.length ? `<div class="place-meta">${metaParts.join(' &nbsp;·&nbsp; ')}</div>` : ''}
            ${p.services ? `<div class="place-meta">${esc(p.services)}</div>` : ''}
            ${p.access ? `<div class="place-meta">${esc(p.access)}</div>` : ''}
            ${p.level ? `<div class="place-level"><span class="place-level-tag">${lang === 'es' ? 'Dificultad:' : 'Level:'}</span> ${esc(p.level)}</div>` : ''}
          </div>`;
        }).join('')}
        ${hidden > 0 ? `<div class="places-cat-more">${lang === 'es' ? `+ ${hidden} más en la guía web` : `+ ${hidden} more in the web guide`}</div>` : ''}
      </div>`);
  }

  if (!blocks.length) return '';

  return `
  <section>
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(lang === 'es' ? 'GUÍA AMPLIADA' : 'EXPANDED GUIDE')}</div>
      <h2>${esc(lang === 'es' ? 'Lugares recomendados' : 'Places we recommend')}</h2>
    </div>
    <p class="rules-intro">${esc(lang === 'es'
      ? 'Una selección personal, organizada por tipo. Las valoraciones son las de Google Maps cuando hicimos esta guía. Para cada sitio, lo que pedirías si fuéramos nosotros.'
      : 'A personal selection, organised by type. Ratings are from Google Maps when we wrote this guide. For each, what we would order if we were you.')}</p>
    ${blocks.join('\n')}
  </section>`;
}

function renderDayPlans(DAY_PLANS, aptData, lang) {
  if (!DAY_PLANS || DAY_PLANS.length === 0) return '';
  // Modo compacto: mostramos los primeros 8 itinerarios (el resto
  // sigue en la guía web, que tiene los 48 completos).
  const MAX_PLANS = 8;
  const shown = DAY_PLANS.slice(0, MAX_PLANS);
  const hidden = DAY_PLANS.length - shown.length;
  return `
  <section>
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(lang === 'es' ? 'ITINERARIOS' : 'ITINERARIES')}</div>
      <h2>${esc(lang === 'es' ? 'Días que podéis vivir' : 'Days you can live')}</h2>
    </div>
    <p class="rules-intro">${esc(lang === 'es'
      ? `Recorridos pensados para vosotros — adaptables según vuestras ganas. Los horarios son orientativos. Hay ${DAY_PLANS.length} en total; aquí los ${shown.length} más representativos.`
      : `Routes built for you — adaptable to your mood. Times are approximate. There are ${DAY_PLANS.length} in total; here are the ${shown.length} most representative.`)}</p>
    ${shown.map(plan => {
      const title = plan[`title_${lang}`] || plan.title_es;
      const tags  = plan[`tags_${lang}`] || plan.tags_es || [];
      const tip   = plan[`tip_${lang}`] || plan.tip_es;
      const steps = plan.steps || [];
      const meta = [
        plan.start && `${plan.start} – ${plan.end || ''}`,
        ...tags,
      ].filter(Boolean).join(' · ');
      return `
        <div class="dayplan">
          <div class="dayplan-title">${esc(title)}</div>
          <div class="dayplan-meta">${esc(meta)}</div>
          <ol>
            ${steps.map(s => {
              const txt  = s[lang] || s.es;
              const desc = s[`d_${lang}`] || s.d_es;
              return `
              <li>
                <span class="dayplan-t">${esc(s.t || '')}</span>
                <span>
                  <strong>${esc(txt || '')}</strong>
                  ${desc ? `<div class="dayplan-d">${esc(desc)}</div>` : ''}
                </span>
              </li>`;
            }).join('')}
          </ol>
          ${tip ? `<div class="dayplan-tip">💡 ${esc(tip)}</div>` : ''}
        </div>`;
    }).join('\n')}
    ${hidden > 0 ? `<div class="places-cat-more" style="margin-top:6mm">${lang === 'es' ? `+ ${hidden} itinerarios más en la guía web` : `+ ${hidden} more itineraries in the web guide`}</div>` : ''}
  </section>`;
}

function renderPhones(shared, aptData, lang) {
  const p = shared.phones;
  return `
  <section class="compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(p.title.toUpperCase())}</div>
      <h2>${esc(p.title)}</h2>
    </div>
    <div class="phones-grid">
      ${p.list.map(it => `
        <div class="phone-row">
          <span class="phone-lbl">${esc(it.label)}</span>
          <span class="phone-val">${esc(it.value)}</span>
        </div>`).join('')}
    </div>
  </section>`;
}

function renderFeedback(shared, aptData, lang) {
  const f = shared.feedback;
  return `
  <section class="compact">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(f.title.toUpperCase())}</div>
      <h2>${esc(f.title)}</h2>
    </div>
    ${f.paras.map(p => `<p class="closing-quote">${esc(p)}</p>`).join('')}
  </section>`;
}

// ---------------------------------------------------------------
// Por qué Hestía — contenido extraído de porque-sections.jsx
// ---------------------------------------------------------------
const PORQUE_PDF = {
  es: {
    eyebrow: 'La idea detrás de Hestía',
    title: 'Por qué creamos Hestía',
    subtitle: 'Y por qué se llama así.',
    origin_eyebrow: 'EL ORIGEN',
    origin_title: 'No empezó como un negocio. Empezó como una convicción.',
    origin_paras: [
      '2016. Alex y Fran tienen tres viviendas en Vera Playa. Podrían haberlas puesto en una plataforma, cobrado la comisión y desconectado el teléfono. Lo contrario es más difícil y más lento — y es exactamente lo que decidieron hacer.',
      'Hestía nació de una pregunta: ¿qué pasaría si el alquiler de vacaciones que usas te hiciera sentir en casa de verdad? No solo limpio y funcional. En casa — con historia, con carácter, con alguien al otro lado que sabe tu nombre.',
      'Un ingeniero informático y un filólogo clásico con décadas en Vera Playa. El uno observa y construye; el otro nombra y cuida. Juntos transformaron tres viviendas en los tres — tres hogares con alma propia. Sin oficina. Sin recepción. Con el teléfono siempre encendido.',
    ],
    origin_quote: 'Lo más difícil no fue crear Hestía. Fue convencernos de que merecía la pena intentarlo de otra manera.',
    origin_quote_attr: '— Alex Berruezo',
    values_eyebrow: 'NUESTROS VALORES',
    values_title: 'HESTIA · seis maneras de habitarla',
    values_lede: 'El nombre que recibimos de la diosa griega no es solo símbolo: es una guía. Cada letra de Hestía nombra un valor que practicamos a diario. Seis ideas que se suman en una sola: la confianza.',
    values: [
      { letter: 'H', name: 'Hospitalidad', desc: 'La llama que recibe. Hestía es la diosa del hogar y guarda el fuego de bienvenida — el que se honra al partir y al volver. Tu estancia empieza el día que reservas y no termina cuando te marchas: termina el día que quieres volver.' },
      { letter: 'E', name: 'Escucha',      desc: 'Personas, no clientes. Alex en español, Fran en inglés. Conocemos tu nombre antes de que cruces la puerta y sabemos lo que necesitas — porque nos lo cuentas y porque escuchamos. Sin formularios. Sin intermediarios.' },
      { letter: 'S', name: 'Sencillez',    desc: 'Sin recepción. Sin oficina. Lo esencial hecho con cuidado: tres llaves, tres casas, dos personas al teléfono. Lo demás sobra.' },
      { letter: 'T', name: 'Transparencia', desc: 'Sin letra pequeña. Precios claros, fotos reales, distancias medidas en metros. Si algo no está, lo decimos. Si algo se rompe, lo arreglamos. Lo que ves es lo que hay.' },
      { letter: 'I', name: 'Integridad',   desc: 'Lo que prometemos al reservar es lo que entregamos al abrir la puerta. Diseñamos cada Hestía como si fuera nuestra propia casa — porque, en cierto modo, lo es. El cojín bien puesto, el café que espera, la toalla doblada: el detalle que lo cambia todo.' },
      { letter: 'A', name: 'Arraigo',      desc: 'No inventamos nada. Hestía huele a sal, a olivar, a calima del Sahara. Llevamos décadas en Vera Playa y eso es lo que entregamos: no un decorado, sino el sitio real.' },
    ],
    values_closing: 'Seis valores que se suman en uno: la confianza.',
    traveler_eyebrow: 'EL HUÉSPED QUE NOS ELIGE',
    traveler_title: 'Sabemos para quién existe Hestía',
    traveler_intro: 'Hay un tipo de huésped que no viene solo a descansar. Trae consigo el cuidado, la curiosidad y las ganas de que el lugar que visita siga siendo lo que es. Cuida lo que usa, respeta lo que comparte y deja el destino un poco mejor de como lo encontró. Para ese huésped existe Hestía.',
    travelers: [
      { icon: '🏡', t: 'Cuida lo que usa como si fuera suyo.', d: 'El Hestía que deja está tan bien como lo encontró. Sabe que el siguiente huésped también lo merece.' },
      { icon: '🌿', t: 'No solo está: contribuye.',           d: 'Recomienda el bar de toda la vida, respeta el silencio de la tarde, deja el entorno mejor de como lo encontró.' },
      { icon: '🔄', t: 'Vuelve. Y trae a alguien.',          d: 'Cuando encuentra un lugar donde se ha sentido en casa, vuelve. Y convierte a otros en huéspedes colaborativos.' },
    ],
  },
  en: {
    eyebrow: 'The idea behind Hestía',
    title: 'Why we created Hestía',
    subtitle: 'And why it has this name.',
    origin_eyebrow: 'THE ORIGIN',
    origin_title: "It didn't start as a business. It started as a conviction.",
    origin_paras: [
      '2016. Alex and Fran have three properties in Vera Playa. They could have listed them on a platform, collected the commission and switched the phone off. The opposite is harder and slower — and that is exactly what they decided to do.',
      'Hestía was born from a question: what if the holiday rental you book actually made you feel at home? Not just clean and functional. At home — with a history, with character, with someone on the other end who knows your name.',
      'A computer engineer and a classical philologist with decades in Vera Playa. One observes and builds; the other names and cares. Together they turned three properties into the three Hestías — three homes with their own soul. No office. No reception desk. With the phone always on.',
    ],
    origin_quote: 'The hardest part was not creating Hestía. It was convincing ourselves it was worth trying a different way.',
    origin_quote_attr: '— Alex Berruezo',
    values_eyebrow: 'OUR VALUES',
    values_title: 'HESTIA · six ways to inhabit it',
    values_lede: 'The name we received from the Greek goddess is not only a symbol: it is a guide. Every letter of Hestía names a value we practice every day. Six ideas that add up to one: trust.',
    values: [
      { letter: 'H', name: 'Hospitality',  desc: 'The flame that welcomes. Hestía is the goddess of the hearth — keeper of the fire honoured when leaving and returning. Your stay begins the day you book and does not end when you leave: it ends the day you want to come back.' },
      { letter: 'E', name: 'Empathy',      desc: 'People, not clients. Alex in Spanish, Fran in English. We know your name before you cross the door and what you need — because you tell us, and because we listen. No forms. No intermediaries.' },
      { letter: 'S', name: 'Simplicity',   desc: 'No reception. No office. The essentials done with care: three keys, three homes, two people on the phone. Anything more is in the way.' },
      { letter: 'T', name: 'Transparency', desc: 'No small print. Clear prices, real photos, distances measured in metres. If something is missing, we say so. If something breaks, we fix it. What you see is what is there.' },
      { letter: 'I', name: 'Integrity',    desc: 'What we promise at booking is what we hand over when the door opens. We design every Hestía as if it were our own home — because in a way it is. The neatly placed cushion, the waiting coffee, the folded towel: the detail that changes everything.' },
      { letter: 'A', name: 'Authenticity', desc: 'We invented nothing. Hestía smells of salt, olive grove, Saharan calima. We have been in Vera Playa for decades — and that is what we hand over: not a stage set, but the real place.' },
    ],
    values_closing: 'Six values that add up to one: trust.',
    traveler_eyebrow: 'THE GUEST WHO CHOOSES US',
    traveler_title: 'We know who Hestía exists for',
    traveler_intro: "There is a type of guest who doesn't come just to rest. They bring care, curiosity and a genuine wish to leave the place a little better than they found it. They look after what they use, respect what they share, and make the destination better every day. Hestía exists for that guest.",
    travelers: [
      { icon: '🏡', t: 'Cares for what they use as if it were theirs.', d: 'The Hestía they leave is as good as they found it. They know the next guest deserves the same.' },
      { icon: '🌿', t: "They don't just stay: they contribute.",        d: 'They recommend the local bar, respect the quiet of the afternoon, leave their surroundings better than they found them.' },
      { icon: '🔄', t: 'They come back. And bring someone.',           d: "When they find a place where they felt at home, they return — and turn others into collaborative guests too." },
    ],
  },
};

function renderPorque(aptData, lang) {
  const p = PORQUE_PDF[lang];
  return `
  <section class="porque">
    ${sectionMark(aptData, lang)}
    <div class="section-hd">
      <div class="eyebrow">${esc(p.eyebrow.toUpperCase())}</div>
      <h2>${esc(p.title)}</h2>
      <div class="porque-sub">${esc(p.subtitle)}</div>
    </div>

    <div class="porque-origin">
      <div class="eyebrow">${esc(p.origin_eyebrow)}</div>
      <h3 class="porque-h3">${esc(p.origin_title)}</h3>
      ${p.origin_paras.map(par => `<p class="porque-p">${esc(par)}</p>`).join('')}
      <blockquote class="porque-quote">
        <p>${esc(p.origin_quote)}</p>
        <div class="porque-quote-attr">${esc(p.origin_quote_attr)}</div>
      </blockquote>
    </div>

    <div class="porque-values">
      <div class="eyebrow">${esc(p.values_eyebrow)}</div>
      <h3 class="porque-h3">${esc(p.values_title)}</h3>
      <p class="porque-p">${esc(p.values_lede)}</p>
      <div class="hestia-letters">
        ${p.values.map(v => `
          <div class="hestia-letter">
            <span class="hl-letter">${esc(v.letter)}</span>
            <div class="hl-body">
              <div class="hl-name">${esc(v.name)}</div>
              <div class="hl-desc">${esc(v.desc)}</div>
            </div>
          </div>`).join('')}
      </div>
      <p class="porque-closing">${esc(p.values_closing)}</p>
    </div>

    <div class="porque-traveler">
      <div class="eyebrow">${esc(p.traveler_eyebrow)}</div>
      <h3 class="porque-h3">${esc(p.traveler_title)}</h3>
      <p class="porque-p">${esc(p.traveler_intro)}</p>
      <div class="traveler-grid">
        ${p.travelers.map(t => `
          <div class="traveler-card">
            <div class="traveler-icon">${t.icon}</div>
            <div class="traveler-t">${esc(t.t)}</div>
            <div class="traveler-d">${esc(t.d)}</div>
          </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function renderBackCover(aptData, lang) {
  return `
  <div class="back-cover">
    <div class="back-cover-inner">
      <div>
        <div class="back-mark">
          ${logoIMG('logo--cream')}
          <span>Hestía</span>
        </div>
        <div style="font-family:'Cormorant Garamond',serif;font-size:30pt;line-height:1.1;color:var(--crema)">
          ${esc(lang === 'es' ? 'Gracias por elegirnos.' : 'Thank you for choosing us.')}
        </div>
        <div style="margin-top:6mm;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:14pt;color:var(--crema-warm);opacity:0.85;max-width:140mm">
          ${esc(lang === 'es'
            ? 'No es un alquiler. Es tu hogar durante tu estancia — y un hogar que cuidas para quien venga después.'
            : 'It’s not a rental. It’s your home during your stay — and a home you care for, for whoever comes next.')}
        </div>
      </div>
      <div class="back-meta">
        <div>hestiayourhome.com</div>
        <div>info@hestiayourhome.com</div>
        <div>+34 620 316 370 · +34 654 138 251</div>
        <div style="margin-top:8mm">${esc(aptData.license)} · ${esc(aptData[lang].name)}</div>
      </div>
    </div>
  </div>`;
}

// ---------------------------------------------------------------
// 5) Compose HTML completo
// ---------------------------------------------------------------
function buildHTML(aptId, lang, data) {
  const apt = data.APT_DATA[aptId];
  const guide = data.GUIDE_BY_APT[aptId];
  // Igual que AptGuideView: lo propio de cada Hestía (check-in, limpieza, wifi) pisa lo común.
  const gs = data.GUIDE_SHARED[lang];
  const own = (guide && guide[lang]) || {};
  const shared = { ...gs,
    checkin:  { ...gs.checkin,  ...(own.checkin  || {}) },
    cleaning: { ...gs.cleaning, ...(own.cleaning || {}) },
    wifi:     { ...gs.wifi,     ...(own.wifi     || {}) },
    __lang: lang, __arrivalEats: (data.ARRIVAL_EATS || {})[lang] };
  const aptName = apt[lang].name;
  const aptAccent = apt.accent_dk || apt.accent || '#3D1A35';
  const aptAccentLight = apt.accent || '#4E2446';

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8"/>
<title>${esc(aptName)} · ${esc(lang === 'es' ? 'Guía' : 'Guide')}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">
<style>${CSS}
:root { --apt-c: ${aptAccentLight}; --apt-c-dk: ${aptAccent}; }
</style>
</head>
<body>
${renderCover(aptId, lang, apt, data.GUIDE_BY_APT)}
${renderWelcome(shared, apt, lang)}
${renderEquipo(shared, apt, lang)}
${renderRegistro(shared, apt, aptId, lang)}
${renderPretrip(shared, apt, lang)}
${renderExpectativas(shared, apt, lang)}
${renderCheckin(shared, apt, guide, lang)}
${renderWifi(shared, apt, guide, lang)}
${renderNameAndWhy(shared, apt, lang)}
${renderCleaning(shared, apt, lang)}
${renderRules(shared, apt, lang)}
${guide[lang].rooms.map(room =>
  renderRoom(room, apt, data.ROOM_PHOTOS, data.URB_FALLBACK, aptId, lang)
).join('\n')}
${renderSurroundings(shared, apt, lang)}
${renderIconicDishes(data.ICONIC_DISHES, data.PLACES, apt, lang)}
${renderEventsCalendar(data.PLACES, lang)}
${renderPlacesRich(data.PLACES, data.CATEGORIES, apt, lang)}
${renderDayPlans(data.DAY_PLANS, apt, lang)}
${renderPhones(shared, apt, lang)}
${renderPorque(apt, lang)}
${renderFeedback(shared, apt, lang)}
${renderBackCover(apt, lang)}
</body>
</html>`;
}

// ---------------------------------------------------------------
// 6) Run Playwright → PDF
// ---------------------------------------------------------------
async function generate(aptId, lang, data) {
  const apt = data.APT_DATA[aptId];
  const slug = apt.name_short;
  const fname = `Hestia-${slug}-Guia${lang === 'en' ? '-EN' : ''}.pdf`;
  const outPath = join(OUT, fname);
  const html = buildHTML(aptId, lang, data);

  // Escribe el HTML a un temp dentro de docs/ (file:// puede resolver
  // URLs file:// de imágenes en el mismo origen). Borramos al final.
  const htmlPath = join(OUT, `.build-${aptId}-${lang}.html`);
  writeFileSync(htmlPath, html);

  console.log(`→ ${apt[lang].name} (${lang}) · ${(html.length / 1024).toFixed(0)} KB HTML`);

  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage();
  try {
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
  // Asegúrate de que las fuentes y las imágenes están listas
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const imgs = Array.from(document.images);
    await Promise.all(imgs.map(img => img.complete
      ? Promise.resolve()
      : new Promise(r => { img.onload = img.onerror = r; })));
  });

    const aptDisplayName = esc(apt[lang].name);
    const guideLabel = lang === 'es' ? 'Guía del huésped' : 'Guest guide';
    const headerHtml = `<div style="box-sizing:border-box;width:100%;height:100%;display:flex;align-items:flex-end;padding:0 16mm 2mm;font-family:Inter,Arial,sans-serif;font-size:7.5pt;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#5B4A57;border-bottom:0.5pt solid rgba(61,26,53,0.14);background:white;">${aptDisplayName} &middot; ${guideLabel}</div>`;
    await page.pdf({
      path: outPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: headerHtml,
      footerTemplate: '<span></span>',
      margin: { top: '14mm', right: 0, bottom: 0, left: 0 },
    });
  } finally {
    await browser.close();
    try { await import('node:fs').then(m => m.promises.unlink(htmlPath)); } catch (_) {}
  }

  const { size } = await import('node:fs').then(m => m.promises.stat(outPath));
  console.log(`   ✓ ${fname} · ${(size / 1024 / 1024).toFixed(2)} MB → ${outPath}`);
  return outPath;
}


// ---------------------------------------------------------------
// 6b) Normas de Hestía en una sola hoja A4 (para imprimir)
//     Logo de marca como marca de agua centrada y bandera del idioma.
//     Uso: node scripts/build-pdf.mjs normas [es|en]
// ---------------------------------------------------------------
const FLAG_SVG = {
  es: '<svg viewBox="0 0 60 40" width="34" height="23" aria-label="Español"><rect width="60" height="40" fill="#AA151B"/><rect y="10" width="60" height="20" fill="#F1BF00"/></svg>',
  en: '<svg viewBox="0 0 60 30" width="34" height="17" aria-label="English"><clipPath id="s"><path d="M0,0 v30 h60 v-30 z"/></clipPath><clipPath id="t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><g clip-path="url(#s)"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#t)" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></g></svg>',
};

function buildNormasHTML(lang, data) {
  const r = data.HESTIA_RULES[lang];
  const label = lang === 'es' ? 'Español' : 'English';
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"/><title>${esc(r.title)}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 210mm; height: 297mm; }
  body { font-family: 'Hanken Grotesk', Inter, Arial, sans-serif; color: #2A0F2E; position: relative; overflow: hidden; }
  .wm { position: absolute; left: 50%; top: 50%; width: 120mm; transform: translate(-50%, -50%); opacity: .08; z-index: 0; }
  .page { position: absolute; inset: 22mm 24mm; z-index: 1; display: flex; flex-direction: column; }
  header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 5mm; border-bottom: .3mm solid rgba(42,15,46,.25); margin-bottom: 5mm; }
  h1 { font-family: Fraunces, Georgia, serif; font-weight: 500; font-size: 22pt; letter-spacing: -.01em; }
  .lang { display: flex; align-items: center; gap: 2.4mm; font-size: 8.5pt; letter-spacing: .14em; text-transform: uppercase; }
  .lang svg { display: block; border: .2mm solid rgba(42,15,46,.35); }
  .intro { font-size: 9pt; line-height: 1.45; margin-bottom: 4.5mm; }
  #fit { column-count: 2; column-gap: 9mm; font-size: 8.6pt; line-height: 1.34; }
  .rule { break-inside: avoid; margin-bottom: 2.7mm; }
  .rule b { display: block; font-weight: 600; font-size: 1em; color: #2A0F2E; }
  .rule span { color: #3a2a3e; }
  footer { margin-top: auto; padding-top: 4mm; border-top: .3mm solid rgba(42,15,46,.25); display: flex; justify-content: space-between; font-size: 7.5pt; letter-spacing: .08em; color: #5a4a5e; }
</style></head><body>
  <img class="wm" src="${fileUrl('assets/logo-teal-transparent.png')}" alt=""/>
  <div class="page">
    <header><h1>${esc(r.title)}</h1><div class="lang">${FLAG_SVG[lang]}<span>${label}</span></div></header>
    <p class="intro">${esc(r.intro)}</p>
    <div id="fit">${r.items.map(i => `<div class="rule"><b>${esc(i.t)}</b><span>${esc(i.d)}</span></div>`).join('')}</div>
    <footer><span>Hestía Your Home</span><span>hestiayourhome.com</span></footer>
  </div>
</body></html>`;
}

async function generateNormas(lang, data) {
  const fname = `Hestia-Normas${lang === 'en' ? '-EN' : ''}.pdf`;
  const outPath = join(OUT, fname);
  const htmlPath = join(OUT, `.build-normas-${lang}.html`);
  writeFileSync(htmlPath, buildNormasHTML(lang, data));
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage();
  try {
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
    await page.evaluate(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; });
    // Reduce el cuerpo hasta que el texto cabe en la hoja con sus márgenes
    const fit = await page.evaluate(() => {
      const el = document.getElementById('fit');
      const box = document.querySelector('.page');
      const foot = document.querySelector('footer');
      let pt = 9.4;
      const over = () => {
        const room = foot.getBoundingClientRect().top - 8 - el.getBoundingClientRect().top;
        return el.scrollHeight > room + 1 || el.scrollWidth > el.clientWidth + 1;
      };
      el.style.fontSize = pt + 'pt';
      while (over() && pt > 6.8) { pt -= 0.1; el.style.fontSize = pt.toFixed(1) + 'pt'; }
      return { pt: +pt.toFixed(1), fits: !over() };
    });
    console.log(`   cuerpo ${fit.pt} pt${fit.fits ? '' : ' (NO CABE: recorta el texto)'}`);
    await page.pdf({ path: outPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
  } finally {
    await browser.close();
    try { await import('node:fs').then(m => m.promises.unlink(htmlPath)); } catch (_) {}
  }
  console.log(`   ✓ ${fname} → ${outPath}`);
  return outPath;
}

// ---------------------------------------------------------------
// 7) CLI
// ---------------------------------------------------------------
const args = process.argv.slice(2);
const aptArg = args[0];
const langArg = args[1];   // si no se pasa, generamos AMBOS idiomas
const apts = aptArg ? [aptArg] : ['vm', 'vt', 'vs'];
const langs = langArg ? [langArg] : ['es', 'en'];

(async () => {
  console.log('Cargando datos de guías…');
  const data = loadGuideData();
  console.log('Datos cargados. Generando PDFs…\n');

  if (aptArg === 'normas') {
    for (const lang of (langArg ? [langArg] : ['es', 'en'])) await generateNormas(lang, data);
    console.log('\n✓ Hecho.');
    return;
  }

  for (const apt of apts) {
    for (const lang of langs) {
      await generate(apt, lang, data);
    }
  }
  console.log('\n✓ Hecho.');
})().catch(e => {
  console.error('\n✗ Error:', e);
  process.exit(1);
});
