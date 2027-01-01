// docs/assets/styles.css (fuente, con comentarios) → styles.min.css (lo que carga la web).
// Solo quita comentarios y sangrías: no reordena ni reescribe reglas.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const A = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'assets');
const css = readFileSync(join(A, 'styles.css'), 'utf8')
  .replace(/("(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*')|\/\*[\s\S]*?\*\//g, (m, str) => str || ' ')
  .replace(/[ \t]+$/gm, '').replace(/\n\s*/g, '\n').trim();
writeFileSync(join(A, 'styles.min.css'), css + '\n');
