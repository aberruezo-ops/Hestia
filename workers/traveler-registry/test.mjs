// Test del worker del registro de viajeros con KV simulado (sin desplegar).
// Cubre: el prefill con datos personales se borra al enviar la ficha y con
// /delete (por token y "all"), y un cuerpo JSON null no rompe el Worker.
//
// Ejecutar: node workers/traveler-registry/test.mjs

import worker from './index.js';

const ORIGIN = 'https://www.hestiayourhome.com';
const store = new Map();
const kv = {
  get: async (k, t) => { const v = store.get(k); return v == null ? null : (t === 'json' ? JSON.parse(v) : v); },
  put: async (k, v) => { store.set(k, String(v)); },
  delete: async (k) => { store.delete(k); },
  list: async ({ prefix }) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }),
};
const env = { REG_KV: kv, ENCRYPT_KEY: 'frase-de-prueba-larga', READ_SECRET: 'clave-de-prueba' };
const call = (method, path, body) => worker.fetch(new Request(`${ORIGIN}${path}`, {
  method, headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
  body: body === undefined ? undefined : JSON.stringify(body),
}), env);

let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) { pass++; console.log('OK  ', name); } else { fail++; console.log('FAIL', name); } };

const TOKEN = 'vm-20270310-abcdefghijklmnopqrstuvwx';
const prefill = { key: env.READ_SECRET, token: TOKEN, prefill: { nombre: 'Ana', apellido1: 'Prueba', numDoc: '12345678Z' } };

// 1. El prefill se guarda y se lee con su token.
{
  const r = await call('POST', '/prefill', prefill);
  check('1a prefill guardado', r.status === 200 && store.has(`pf:${TOKEN}`));
  const g = await call('GET', `/prefill?token=${TOKEN}`);
  check('1b prefill legible con el token', (await g.json()).prefill?.numDoc === '12345678Z');
}

// 2. Al enviar la ficha, el prefill desaparece.
{
  const r = await call('POST', '/submit', { token: TOKEN, travelers: [{ nombre: 'Ana', apellido1: 'Prueba', numDoc: '12345678Z' }] });
  check('2a ficha guardada', r.status === 200 && store.has(`reg:${TOKEN}`));
  check('2b prefill borrado tras enviar', !store.has(`pf:${TOKEN}`));
}

// 3. /delete por token borra ficha y prefill; "all" borra ambos prefijos.
{
  await call('POST', '/prefill', prefill);
  await call('POST', '/submit', { token: TOKEN, travelers: [{ nombre: 'Ana', apellido1: 'Prueba', numDoc: '1' }] });
  await call('POST', '/prefill', prefill);
  const one = await call('POST', '/delete', { key: env.READ_SECRET, token: TOKEN });
  check('3a /delete por token borra reg y pf', one.status === 200 && !store.has(`reg:${TOKEN}`) && !store.has(`pf:${TOKEN}`));

  await call('POST', '/prefill', prefill);
  await call('POST', '/submit', { token: 'otra-ficha-123', travelers: [{ nombre: 'B', apellido1: 'C', numDoc: '2' }] });
  await call('POST', '/prefill', { ...prefill, token: 'otro-prefill-largo-123456' });
  const all = await call('POST', '/delete', { key: env.READ_SECRET, all: true });
  check('3b /delete all vacía reg: y pf:', all.status === 200 && ![...store.keys()].some(k => k.startsWith('reg:') || k.startsWith('pf:')));

  const bad = await call('POST', '/delete', { key: 'mala', all: true });
  check('3c /delete sin la clave → 401', bad.status === 401);
}

// 4. Cuerpo JSON null → 400 y no un error 500.
{
  for (const path of ['/submit', '/delete', '/prefill']) {
    const r = await worker.fetch(new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { Origin: ORIGIN }, body: 'null' }), env);
    check(`4 cuerpo null en ${path} → 400`, r.status === 400);
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
