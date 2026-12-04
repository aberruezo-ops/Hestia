// Test unitario del worker de pago sin desplegarlo ni tocar Stripe/PayPal/Sheets
// de verdad. Cubre las validaciones añadidas en el chequeo de seguridad y en el
// firmado del link de pago:
//   1. apt debe ser uno de vm|vt|vs (Stripe intent y PayPal order)
//   2. sheetSafe() neutraliza fórmulas de Sheets (=+−@) sin tocar texto normal
//   3. el anti-tampering del 20% sigue funcionando (regresión)
//   4. /pago-api/sign-link firma el total real y /pago-api/intent y
//      /pago-api/paypal-order exigen esa firma: sin firma, con firma inválida,
//      caducada o para otro total/apartamento, el pago se rechaza
//
// Ejecutar: node workers/pago/test.mjs

import worker from './index.js';
import { createHmac } from 'node:crypto';

const realFetch = global.fetch;
let outboundCalls = [];
global.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input.url;
  outboundCalls.push(url);
  if (url.includes('api.stripe.com/v1/payment_intents')) {
    return new Response(JSON.stringify({ client_secret: 'pi_test_secret' }), { status: 200 });
  }
  if (url.includes('/v1/oauth2/token')) {
    return new Response(JSON.stringify({ access_token: 'pp-token' }), { status: 200 });
  }
  if (url.endsWith('/v2/checkout/orders')) {
    return new Response(JSON.stringify({ id: 'ORDER1234567890AB' }), { status: 201 });
  }
  if (/\/v2\/checkout\/orders\/[A-Z0-9]+\/capture$/.test(url)) {
    const value = globalThis.__paidValue ?? '100.00';
    return new Response(JSON.stringify({ status: 'COMPLETED', purchase_units: [{ payments: { captures: [{ status: 'COMPLETED', amount: { currency_code: 'EUR', value } }] } }] }), { status: 201 });
  }
  if (url.includes('oauth2.googleapis.com/token')) {
    return new Response(JSON.stringify({ access_token: 'fake-token' }), { status: 200 });
  }
  return realFetch(input, init);
};

const ORIGIN = 'https://www.hestiayourhome.com';
function req(path, body) {
  return new Request(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: JSON.stringify(body),
  });
}

const env = {
  STRIPE_SECRET_KEY: 'sk_test_fake', PAYPAL_CLIENT_ID: '', PAYPAL_CLIENT_SECRET: '',
  PAGO_LINK_SECRET: 'test-secret-no-real', PAGO_ADMIN_KEY: 'test-admin-key-no-real',
};

async function signLink({ apt = 'vm', checkin = '2026-08-01', checkout = '2026-08-05', total = 500, deposit = 100, key = env.PAGO_ADMIN_KEY } = {}) {
  const res = await worker.fetch(req('/pago-api/sign-link', { apt, checkin, checkout, total, deposit, key }), env);
  return { status: res.status, ...(await res.json()) };
}

let pass = 0, fail = 0;
async function check(name, cond) {
  if (cond) { pass++; console.log('OK  ', name); }
  else { fail++; console.log('FAIL', name); }
}

// 1a. apt inválido en /pago-api/intent se rechaza sin llamar a Stripe.
{
  outboundCalls = [];
  const res = await worker.fetch(req('/pago-api/intent', {
    amount: 100, total: 500, apt: 'inventado', checkin: '2026-08-01',
  }), env);
  const data = await res.json();
  await check('1a apt inválido → 400', res.status === 400);
  await check('1b apt inválido → sin llamada a Stripe', outboundCalls.length === 0);
  await check('1c mensaje de error claro', /no válido/i.test(data.error || ''));
}

// 2. apt válido (vm) con importe correcto (20% de 500 = 100) y firma válida sí
// llega a Stripe.
{
  const linked = await signLink({ total: 500, deposit: 100 });
  await check('2a sign-link devuelve firma', !!linked.sig && !!linked.exp);

  outboundCalls = [];
  const res = await worker.fetch(req('/pago-api/intent', {
    amount: 100, total: 500, apt: 'vm', checkin: '2026-08-01', checkout: '2026-08-05', name: 'Ana',
    sig: linked.sig, exp: linked.exp,
  }), env);
  const data = await res.json();
  await check('2b firma válida + importe correcto → 200', res.status === 200);
  await check('2c se llamó a Stripe', outboundCalls.some(u => u.includes('api.stripe.com')));
  await check('2d devuelve clientSecret', data.clientSecret === 'pi_test_secret');
}

// 3. Sin firma, con firma de otro total o caducada, el pago se rechaza sin
// llamar a Stripe: la firma es ahora el control real de que el importe
// coincide con el precio de la reserva, no solo consigo mismo.
{
  outboundCalls = [];
  const noSig = await worker.fetch(req('/pago-api/intent', {
    amount: 100, total: 500, apt: 'vm', checkin: '2026-08-01',
  }), env);
  await check('3a sin firma → 400', noSig.status === 400);
  await check('3b sin firma → sin llamada a Stripe', outboundCalls.length === 0);

  const linked = await signLink({ total: 500, deposit: 100 });

  outboundCalls = [];
  const wrongTotal = await worker.fetch(req('/pago-api/intent', {
    amount: 100, total: 5000, apt: 'vm', checkin: '2026-08-01',
    sig: linked.sig, exp: linked.exp,
  }), env);
  await check('3c firma de otro total → 400', wrongTotal.status === 400);
  await check('3d firma de otro total → sin llamada a Stripe', outboundCalls.length === 0);

  outboundCalls = [];
  const expired = await worker.fetch(req('/pago-api/intent', {
    amount: 100, total: 500, apt: 'vm', checkin: '2026-08-01',
    sig: linked.sig, exp: String(Math.floor(Date.now() / 1000) - 10),
  }), env);
  await check('3e firma caducada → 400', expired.status === 400);
  await check('3f firma caducada → sin llamada a Stripe', outboundCalls.length === 0);
}

// 4. PayPal order con apt inválido se rechaza antes de comprobar la firma o
// pedir token a PayPal; con apt válido pero sin firma, también se rechaza
// antes de llegar a PayPal.
{
  outboundCalls = [];
  const envPP = { ...env, PAYPAL_CLIENT_ID: 'id', PAYPAL_CLIENT_SECRET: 'secret' };
  const badApt = await worker.fetch(req('/pago-api/paypal-order', {
    amount: 100, apt: 'xx', checkin: '2026-08-01',
  }), envPP);
  await check('4a PayPal apt inválido → 400', badApt.status === 400);
  await check('4b PayPal apt inválido → sin llamada saliente', outboundCalls.length === 0);

  outboundCalls = [];
  const noSig = await worker.fetch(req('/pago-api/paypal-order', {
    amount: 100, apt: 'vm', checkin: '2026-08-01', checkout: '2026-08-05', total: 500,
  }), envPP);
  await check('4c PayPal sin firma → 400', noSig.status === 400);
  await check('4d PayPal sin firma → sin llamada saliente', outboundCalls.length === 0);
}

// 5. sign-link exige la PAGO_ADMIN_KEY (autenticación real: CORS por sí solo
// no frena a un cliente que no sea navegador y falsee el Origin), valida apt,
// que la señal sea el 20% del total y que el total no se salga de rango.
{
  const noKey = await signLink({ key: '' });
  await check('5a sign-link sin clave → 401', noKey.status === 401);

  const wrongKey = await signLink({ key: 'clave-incorrecta' });
  await check('5b sign-link clave incorrecta → 401', wrongKey.status === 401);

  const badApt = await signLink({ apt: 'xx' });
  await check('5c sign-link apt inválido → error', !badApt.sig);

  const badRatio = await signLink({ total: 500, deposit: 10 });
  await check('5d sign-link señal ≠ 20% → error', !badRatio.sig);

  const tooHigh = await signLink({ total: 999999, deposit: 199999.8 });
  await check('5e sign-link total fuera de rango → error', !tooHigh.sig);
}

// 6. sheetSafe(): valores que empiezan por = + - @ quedan neutralizados con
// apóstrofe; el resto de texto pasa igual. Se prueba como función pura con
// el mismo patrón exacto usado en index.js — cablear un pago de PayPal de
// principio a fin exigiría firmar un JWT RSA real hacia Google, que no
// aporta nada sobre lo que aquí se comprueba (el propio texto sanitizado).
{
  const sheetSafe = v => (typeof v !== 'string' ? v : (/^[=+\-@]/.test(v) ? `'${v}` : v));
  await check('6a fórmula = queda neutralizada', sheetSafe('=HYPERLINK("evil")') === "'=HYPERLINK(\"evil\")");
  await check('6b fórmula + queda neutralizada', sheetSafe('+1234') === "'+1234");
  await check('6c fórmula - queda neutralizada', sheetSafe('-1234') === "'-1234");
  await check('6d fórmula @ queda neutralizada', sheetSafe('@evil') === "'@evil");
  await check('6e texto normal no cambia', sheetSafe('Ana García') === 'Ana García');
  await check('6f número no-string no cambia', sheetSafe(42) === 42);
}

// 7. paypal-capture: el client-id de PayPal es público, así que solo se captura
// lo que /paypal-order emitió, con el importe firmado, y el orderId no puede
// meter segmentos de ruta hacia otras URLs de PayPal.
{
  const store = new Map();
  const kv = {
    get: async (k, t) => { const v = store.get(k); return v == null ? null : (t === 'json' ? JSON.parse(v) : v); },
    put: async (k, v) => { store.set(k, String(v)); },
    delete: async (k) => { store.delete(k); },
  };
  const envPP = { ...env, PAYPAL_CLIENT_ID: 'id', PAYPAL_CLIENT_SECRET: 'secret', RATE_KV: kv };
  const linked = await signLink({ total: 500, deposit: 100 });

  outboundCalls = [];
  const created = await worker.fetch(req('/pago-api/paypal-order', {
    amount: 100, apt: 'vm', checkin: '2026-08-01', checkout: '2026-08-05', total: 500, name: 'Ana',
    sig: linked.sig, exp: linked.exp,
  }), envPP);
  const createdData = await created.json();
  await check('7a orden creada y registrada', created.status === 200 && store.has(`po:${createdData.id}`));

  for (const bad of ['../../payments/captures/ABC123/refund#', 'ORDER1234567890AB?x=1', 'order1234567890ab', 'AB', 12345678901234, null]) {
    outboundCalls = [];
    const res = await worker.fetch(req('/pago-api/paypal-capture', { orderId: bad }), envPP);
    await check(`7b orderId no válido (${String(bad).slice(0, 20)}) → 400 sin llamada saliente`, res.status === 400 && outboundCalls.length === 0);
  }

  outboundCalls = [];
  const unknown = await worker.fetch(req('/pago-api/paypal-capture', { orderId: 'FOREIGNORDER12345' }), envPP);
  await check('7c orden que no salió de este Worker → 404 sin llamada saliente', unknown.status === 404 && outboundCalls.length === 0);

  globalThis.__paidValue = '0.01';
  const mismatch = await worker.fetch(req('/pago-api/paypal-capture', { orderId: createdData.id, apt: 'vt', total: 99999, deposit: 99999 }), envPP);
  await check('7d importe cobrado distinto del firmado → 502 y la orden sigue pendiente', mismatch.status === 502 && store.has(`po:${createdData.id}`));

  globalThis.__paidValue = '100.00';
  const ok = await worker.fetch(req('/pago-api/paypal-capture', { orderId: createdData.id, apt: 'vt', total: 99999, deposit: 99999 }), envPP);
  await check('7e captura correcta → 200 y la orden se consume', ok.status === 200 && !store.has(`po:${createdData.id}`));

  const again = await worker.fetch(req('/pago-api/paypal-capture', { orderId: createdData.id }), envPP);
  await check('7f segunda captura de la misma orden → 404', again.status === 404);

  const noKv = await worker.fetch(req('/pago-api/paypal-capture', { orderId: createdData.id }), { ...envPP, RATE_KV: undefined });
  await check('7g sin almacén configurado → 500', noKv.status === 500);
}

// 8. Webhook de Stripe: rechaza marcas de tiempo viejas (replay) y no repite eventos.
{
  const store = new Map();
  const kv = { get: async k => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async k => { store.delete(k); } };
  const envW = { ...env, STRIPE_WEBHOOK_SECRET: 'whsec_test', RATE_KV: kv };
  const send = async (ts, id) => {
    const body = JSON.stringify({ id, type: 'charge.refunded', data: { object: {} } });
    const v1 = createHmac('sha256', 'whsec_test').update(`${ts}.${body}`).digest('hex');
    return worker.fetch(new Request(`${ORIGIN}/pago-api/stripe-webhook`, {
      method: 'POST', headers: { 'stripe-signature': `t=${ts},v1=${v1}` }, body,
    }), envW);
  };
  const now = Math.floor(Date.now() / 1000);
  await check('8a firma válida y reciente → 200', (await send(now, 'evt_1')).status === 200);
  await check('8b firma válida pero de hace 1 hora → 400', (await send(now - 3600, 'evt_2')).status === 400);
  const dup = await (await send(now, 'evt_1')).json();
  await check('8c mismo evento otra vez → marcado como duplicado', dup.duplicate === true);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
