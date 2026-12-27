#!/usr/bin/env node
// Un iCal por apartamento y plataforma, para que Airbnb y Booking se bloqueen entre sí:
//   <apt>-airbnb.ics  = reservas directas + ocupación de Booking   (se importa EN Airbnb)
//   <apt>-booking.ics = reservas directas + ocupación de Airbnb    (se importa EN Booking)
// Nunca se devuelve a una plataforma su propia ocupación. Solo fechas, sin datos de huésped.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const prices = JSON.parse(readFileSync(join(root, 'docs/data/prices.json'), 'utf8'));
const availPath = join(root, 'docs/assets/availability.json');
const avail = existsSync(availPath) ? JSON.parse(readFileSync(availPath, 'utf8')) : {};
const outDir = join(root, 'docs/ical');
mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) if (f.endsWith('.ics')) unlinkSync(join(outDir, f));

const NAMES = { vm: 'Hestia Mar', vt: 'Hestia Thalassa', vs: 'Hestia Salinas' };
const OTHER = { airbnb: 'booking', booking: 'airbnb' };
const today = new Date().toISOString().slice(0, 10);
const compact = (d) => d.replace(/-/g, '');
const valid = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '');

function merge(ranges) {
  const s = [...ranges].sort((a, b) => a.start.localeCompare(b.start));
  const out = [];
  for (const r of s) {
    const last = out[out.length - 1];
    if (last && r.start <= last.end) { if (r.end > last.end) last.end = r.end; }
    else out.push({ start: r.start, end: r.end });
  }
  return out;
}

for (const apt of Object.keys(NAMES)) {
  const manual = (prices.manual_blocks?.[apt] || []).map((b) => ({ start: b.start, end: b.end }));
  for (const target of Object.keys(OTHER)) {
    const foreign = avail[apt]?.by_source?.[OTHER[target]] || [];
    const blocks = merge(
      [...manual, ...foreign].filter((b) => valid(b.start) && valid(b.end) && b.end > b.start && b.end >= today),
    );
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Hestia Your Home//Bloqueos//ES',
      'CALSCALE:GREGORIAN',
      `X-WR-CALNAME:${NAMES[apt]} bloqueos para ${target}`,
    ];
    for (const b of blocks) {
      lines.push(
        'BEGIN:VEVENT',
        `UID:${apt}-${target}-${compact(b.start)}-${compact(b.end)}@hestiayourhome.com`,
        'DTSTAMP:20260101T000000Z',
        `DTSTART;VALUE=DATE:${compact(b.start)}`,
        `DTEND;VALUE=DATE:${compact(b.end)}`,
        'SUMMARY:Reservado',
        'TRANSP:OPAQUE',
        'END:VEVENT',
      );
    }
    lines.push('END:VCALENDAR');
    writeFileSync(join(outDir, `${apt}-${target}.ics`), lines.join('\r\n') + '\r\n');
    console.log(`${apt}-${target}: ${blocks.length} bloqueos`);
  }
}
