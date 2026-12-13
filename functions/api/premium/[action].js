/**
 * Cloudflare Pages Function: /api/premium/:action
 *
 * Unlocks paid downloads (no watermark, own font, notebook photo). The site has no
 * accounts: a successful unlock returns a signed token that the browser keeps.
 *
 *   POST /api/premium/transaction  { transactionId }  -> after Paddle checkout
 *   POST /api/premium/restore      { email }          -> same buyer on a new device
 *   POST /api/premium/boosty       { code }           -> Boosty subscribers (Russia)
 *   POST /api/premium/check        { token }          -> re-validates a stored token
 *
 * Environment variables (Cloudflare Pages -> Settings -> Variables and secrets):
 *   PADDLE_API_KEY   secret  Paddle API key with transaction.read + customer.read
 *   PADDLE_PRICE_ID          pri_... of the "remove watermark" price
 *   PADDLE_ENV               "sandbox" for testing, anything else = production
 *   UNLOCK_SECRET    secret  long random string used to sign tokens
 *   BOOSTY_CODES     secret  comma-separated codes from the Boosty post; rotate monthly
 *                            (removing a code revokes devices unlocked with it)
 */

const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const PAID_STATUSES = new Set(['paid', 'completed']);

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });

function paddleBase(env) {
  return env.PADDLE_ENV === 'sandbox' ? 'https://sandbox-api.paddle.com' : 'https://api.paddle.com';
}

async function paddleGet(env, path) {
  const res = await fetch(paddleBase(env) + path, {
    headers: { Authorization: `Bearer ${env.PADDLE_API_KEY}`, Accept: 'application/json' },
  });
  if (!res.ok) return null;
  return res.json();
}

function transactionUnlocks(env, txn) {
  if (!txn || !PAID_STATUSES.has(txn.status)) return false;
  return (txn.items || []).some((item) => item?.price?.id === env.PADDLE_PRICE_ID);
}

// --- signed tokens: base64url(payload).base64url(hmac) ---
const enc = new TextEncoder();
const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function signToken(env, payload) {
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env.UNLOCK_SECRET), enc.encode(body));
  return `${body}.${b64url(sig)}`;
}

async function readToken(env, token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  try {
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(env.UNLOCK_SECRET), fromB64url(sig), enc.encode(body));
    return ok ? JSON.parse(new TextDecoder().decode(fromB64url(body))) : null;
  } catch {
    return null;
  }
}

function boostyCodes(env) {
  return (env.BOOSTY_CODES || '')
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);
}

// --- actions ---
async function unlockByTransaction(env, { transactionId }) {
  if (typeof transactionId !== 'string' || !/^txn_[a-z0-9]{10,40}$/.test(transactionId)) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  const res = await paddleGet(env, `/transactions/${transactionId}`);
  if (!transactionUnlocks(env, res?.data)) return json({ ok: false, error: 'not_paid' }, 402);
  return json({ ok: true, token: await signToken(env, { src: 'paddle', id: transactionId }) });
}

async function restoreByEmail(env, { email }) {
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  const customers = await paddleGet(env, `/customers?email=${encodeURIComponent(email.trim().toLowerCase())}`);
  for (const customer of customers?.data || []) {
    const txns = await paddleGet(env, `/transactions?customer_id=${customer.id}&status=paid,completed`);
    const txn = (txns?.data || []).find((t) => transactionUnlocks(env, t));
    if (txn) return json({ ok: true, token: await signToken(env, { src: 'paddle', id: txn.id }) });
  }
  return json({ ok: false, error: 'not_found' }, 404);
}

async function unlockByBoostyCode(env, { code }) {
  const normalized = typeof code === 'string' ? code.trim().toUpperCase() : '';
  if (!normalized || !boostyCodes(env).includes(normalized)) return json({ ok: false, error: 'bad_code' }, 403);
  return json({ ok: true, token: await signToken(env, { src: 'boosty', id: normalized }) });
}

async function checkToken(env, { token }) {
  const payload = await readToken(env, token);
  if (!payload) return json({ ok: false });
  if (payload.src === 'boosty') return json({ ok: boostyCodes(env).includes(payload.id) });
  if (payload.src === 'paddle') return json({ ok: true });
  return json({ ok: false });
}

const ACTIONS = {
  transaction: unlockByTransaction,
  restore: restoreByEmail,
  boosty: unlockByBoostyCode,
  check: checkToken,
};

export async function onRequestPost({ request, params, env }) {
  const handler = ACTIONS[params.action];
  if (!handler) return json({ ok: false, error: 'not_found' }, 404);
  if (!env.UNLOCK_SECRET || (params.action !== 'boosty' && params.action !== 'check' && !env.PADDLE_API_KEY)) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }
  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  try {
    return await handler(env, body);
  } catch (err) {
    console.log(JSON.stringify({ message: 'premium_error', action: params.action, error: String(err) }));
    return json({ ok: false, error: 'server_error' }, 500);
  }
}

export function onRequest() {
  return json({ ok: false, error: 'method_not_allowed' }, 405);
}
