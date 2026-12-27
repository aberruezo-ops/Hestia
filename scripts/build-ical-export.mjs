#!/usr/bin/env node
// Exporta las reservas directas (manual_blocks de prices.json) como iCal por apartamento.
// Airbnb y Booking importan estas URLs y bloquean las fechas. Solo fechas: sin notas ni datos de huésped.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const prices = JSON.parse(readFileSync(join(root, 'docs/data/prices.json'), 'utf8'));
const outDir = join(root, 'docs/ical');
mkdirSync(outDir, { recursive: true });

const NAMES = { vm: 'Hestia Mar', vt: 'Hestia Thalassa', vs: 'Hestia Salinas' };
const today = new Date().toISOString().slice(0, 10);
const compact = (d) => d.replace(/-/g, '');
const valid = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '');

for (const apt of Object.keys(NAMES)) {
  const blocks = ((prices.manual_blocks || {})[apt] || [])
    .filter((b) => valid(b.start) && valid(b.end) && b.end > b.start && b.end >= today)
    .sort((a, b) => a.start.localeCompare(b.start));
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hestia Your Home//Reservas directas//ES',
    'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:${NAMES[apt]} reservas directas`,
  ];
  for (const b of blocks) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${apt}-${compact(b.start)}-${compact(b.end)}@hestiayourhome.com`,
      'DTSTAMP:20260101T000000Z',
      `DTSTART;VALUE=DATE:${compact(b.start)}`,
      `DTEND;VALUE=DATE:${compact(b.end)}`,
      'SUMMARY:Reservado',
      'TRANSP:OPAQUE',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  writeFileSync(join(outDir, `${apt}.ics`), lines.join('\r\n') + '\r\n');
  console.log(`${apt}: ${blocks.length} bloqueos`);
}
