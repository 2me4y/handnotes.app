/**
 * Cloudflare Pages Function: /api/premium/:action
 *
 * Paid downloads without accounts. Two Paddle products:
 *   - monthly subscription  -> unlimited watermark-free downloads while it is active;
 *   - page pack (one-time)  -> N watermark-free pages (credits), spent on each export.
 * Boosty codes give unlimited access while the code is listed in BOOSTY_CODES.
 *
 * The browser keeps a signed token that names the Paddle customer (or the Boosty code).
 * Page credits live in Workers KV, keyed by customer, so they survive device changes
 * (restore by e-mail) and cannot be reset by clearing the browser.
 *
 *   POST /api/premium/transaction  { transactionId }    -> after Paddle checkout
 *   POST /api/premium/restore      { email }            -> same buyer on a new device
 *   POST /api/premium/boosty       { code }             -> Boosty buyers
 *   POST /api/premium/status       { token }            -> { unlimited, credits }
 *   POST /api/premium/consume      { token, pages }     -> spends page credits before an export
 *   POST /api/premium/check        { token }            -> alias of status (older clients)
 *
 * Environment (Cloudflare Pages -> Settings -> Variables and secrets):
 *   PADDLE_API_KEY      secret  API key with transaction.read, customer.read, subscription.read
 *   PADDLE_PRICE_SUB            pri_... monthly subscription price
 *   PADDLE_PRICE_PACK           pri_... one-time page pack price
 *   PACK_PAGES                  pages per pack (default 20)
 *   PADDLE_ENV                  "sandbox" for testing, anything else = production
 *   UNLOCK_SECRET       secret  long random string used to sign tokens
 *   BOOSTY_CODES        secret  comma-separated codes from the Boosty post
 * Binding:
 *   PREMIUM_KV                  Workers KV namespace for page credits
 */

const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const PAID_STATUSES = new Set(['paid', 'completed']);
const SUB_ACTIVE = 'active,trialing,past_due';
const SUB_CACHE_SECONDS = 3600;
const MAX_PAGES_PER_EXPORT = 500;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });

const packPages = (env) => Math.max(1, parseInt(env.PACK_PAGES || '20', 10) || 20);

function paddleBase(env) {
  if (env.PADDLE_API_BASE) return env.PADDLE_API_BASE; // local tests only
  return env.PADDLE_ENV === 'sandbox' ? 'https://sandbox-api.paddle.com' : 'https://api.paddle.com';
}

async function paddleGet(env, path) {
  const res = await fetch(paddleBase(env) + path, {
    headers: { Authorization: `Bearer ${env.PADDLE_API_KEY}`, Accept: 'application/json' },
  });
  if (!res.ok) return null;
  return res.json();
}

const hasPrice = (txnOrSub, priceId) =>
  Boolean(priceId) && (txnOrSub?.items || []).some((item) => item?.price?.id === priceId);

const packQuantity = (env, txn) =>
  (txn?.items || [])
    .filter((item) => item?.price?.id === env.PADDLE_PRICE_PACK)
    .reduce((sum, item) => sum + (item.quantity || 1), 0);

// --- signed tokens: base64url(payload).base64url(hmac) ---
const enc = new TextEncoder();
const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function signToken(env, payload) {
  const body = b64url(enc.encode(JSON.stringify({ ...payload, iat: Date.now() })));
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

// --- credits (KV) ---
async function getCredits(env, customerId) {
  if (!env.PREMIUM_KV) return 0;
  return parseInt((await env.PREMIUM_KV.get(`cred:${customerId}`)) || '0', 10) || 0;
}

async function setCredits(env, customerId, value) {
  await env.PREMIUM_KV.put(`cred:${customerId}`, String(Math.max(0, value)));
}

/** Adds credits for every paid page-pack transaction of this customer not counted yet. */
async function syncPacks(env, customerId) {
  if (!env.PREMIUM_KV || !env.PADDLE_PRICE_PACK) return;
  const list = await paddleGet(env, `/transactions?customer_id=${customerId}&status=paid,completed&per_page=100`);
  let added = 0;
  for (const txn of list?.data || []) {
    const qty = packQuantity(env, txn);
    if (!qty || !PAID_STATUSES.has(txn.status)) continue;
    const marker = `txn:${txn.id}`;
    if (await env.PREMIUM_KV.get(marker)) continue;
    await env.PREMIUM_KV.put(marker, '1');
    added += qty * packPages(env);
  }
  if (added) await setCredits(env, customerId, (await getCredits(env, customerId)) + added);
}

async function hasActiveSubscription(env, customerId) {
  if (!env.PADDLE_PRICE_SUB) return false;
  const cacheKey = `sub:${customerId}`;
  if (env.PREMIUM_KV) {
    const cached = await env.PREMIUM_KV.get(cacheKey);
    if (cached !== null) return cached === '1';
  }
  const list = await paddleGet(env, `/subscriptions?customer_id=${customerId}&status=${SUB_ACTIVE}`);
  if (!list) return false; // API problem: do not cache
  const active = (list.data || []).some((sub) => hasPrice(sub, env.PADDLE_PRICE_SUB));
  if (env.PREMIUM_KV) await env.PREMIUM_KV.put(cacheKey, active ? '1' : '0', { expirationTtl: SUB_CACHE_SECONDS });
  return active;
}

async function statusFor(env, payload) {
  if (!payload) return null;
  if (payload.src === 'boosty') return { unlimited: boostyCodes(env).includes(payload.id), credits: 0 };
  if (payload.src === 'paddle' && typeof payload.c === 'string') {
    const [unlimited, credits] = await Promise.all([hasActiveSubscription(env, payload.c), getCredits(env, payload.c)]);
    return { unlimited, credits };
  }
  return null;
}

async function customerResponse(env, customerId) {
  if (env.PREMIUM_KV) await env.PREMIUM_KV.delete(`sub:${customerId}`); // fresh subscription status
  await syncPacks(env, customerId);
  const payload = { src: 'paddle', c: customerId };
  const status = await statusFor(env, payload);
  if (!status.unlimited && status.credits <= 0) return json({ ok: false, error: 'used_up', ...status }, 402);
  return json({ ok: true, token: await signToken(env, payload), ...status });
}

// --- actions ---
async function unlockByTransaction(env, { transactionId }) {
  if (typeof transactionId !== 'string' || !/^txn_[a-z0-9]{10,40}$/.test(transactionId)) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  const res = await paddleGet(env, `/transactions/${transactionId}`);
  const txn = res?.data;
  const relevant = hasPrice(txn, env.PADDLE_PRICE_SUB) || hasPrice(txn, env.PADDLE_PRICE_PACK);
  if (!txn || !relevant || !PAID_STATUSES.has(txn.status) || !txn.customer_id) {
    return json({ ok: false, error: 'not_paid' }, 402);
  }
  return customerResponse(env, txn.customer_id);
}

async function restoreByEmail(env, { email }) {
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  const customers = await paddleGet(env, `/customers?email=${encodeURIComponent(email.trim().toLowerCase())}`);
  let last = null;
  for (const customer of customers?.data || []) {
    last = await customerResponse(env, customer.id);
    if (last.status === 200) return last;
  }
  return last || json({ ok: false, error: 'not_found' }, 404);
}

async function unlockByBoostyCode(env, { code }) {
  const normalized = typeof code === 'string' ? code.trim().toUpperCase() : '';
  if (!normalized || !boostyCodes(env).includes(normalized)) return json({ ok: false, error: 'bad_code' }, 403);
  return json({ ok: true, token: await signToken(env, { src: 'boosty', id: normalized }), unlimited: true, credits: 0 });
}

async function tokenStatus(env, { token }) {
  const status = await statusFor(env, await readToken(env, token));
  if (!status) return json({ ok: false, error: 'bad_token' });
  return json({ ok: status.unlimited || status.credits > 0, ...status });
}

async function consumePages(env, { token, pages }) {
  const payload = await readToken(env, token);
  const n = Number(pages);
  if (!payload || !Number.isInteger(n) || n < 1 || n > MAX_PAGES_PER_EXPORT) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  const status = await statusFor(env, payload);
  if (!status) return json({ ok: false, error: 'bad_token' }, 403);
  if (status.unlimited) return json({ ok: true, ...status });
  if (payload.src !== 'paddle' || !env.PREMIUM_KV) return json({ ok: false, error: 'no_credits', ...status }, 402);
  if (status.credits < n) return json({ ok: false, error: 'no_credits', ...status }, 402);
  const left = status.credits - n;
  await setCredits(env, payload.c, left);
  return json({ ok: true, unlimited: false, credits: left });
}

const ACTIONS = {
  transaction: unlockByTransaction,
  restore: restoreByEmail,
  boosty: unlockByBoostyCode,
  status: tokenStatus,
  check: tokenStatus,
  consume: consumePages,
};

const NEEDS_PADDLE = new Set(['transaction', 'restore']);

export async function onRequestPost({ request, params, env }) {
  const handler = ACTIONS[params.action];
  if (!handler) return json({ ok: false, error: 'not_found' }, 404);
  if (!env.UNLOCK_SECRET || (NEEDS_PADDLE.has(params.action) && !env.PADDLE_API_KEY)) {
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
