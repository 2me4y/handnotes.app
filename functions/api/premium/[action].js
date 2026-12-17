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
 * Card payments go through ONE provider, chosen by which API key is set (Dodo wins if both):
 *   Dodo Payments: hosted checkout. POST /api/premium/checkout { plan: 'sub'|'pack', path } -> { url };
 *                  after paying, the buyer returns with ?payment_id= / ?subscription_id= and the
 *                  page calls POST /api/premium/dodo { paymentId | subscriptionId }.
 *   Paddle:        overlay checkout in the browser, then POST /api/premium/transaction.
 *
 * Free trial: POST /api/premium/trial -> TRIAL_DAYS (default 3) days of unlimited watermark-free use, no card.
 *             At most TRIALS_PER_IP (default 3) trials per visitor IP per 30 days (shared IPs: dorms, mobile carriers).
 * Config:     POST /api/premium/config -> { card: true|false }: the paywall shows card plans only when a key is set.
 *
 * Dodo environment: DODO_API_KEY (secret), DODO_ENV ("test" | "live"), DODO_PRODUCT_SUB, DODO_PRODUCT_PACK, SITE_URL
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

// --- Dodo Payments ---
const dodoEnabled = (env) => Boolean(env.DODO_API_KEY);

function dodoBase(env) {
  if (env.DODO_API_BASE) return env.DODO_API_BASE; // local tests only
  return env.DODO_ENV === 'live' ? 'https://live.dodopayments.com' : 'https://test.dodopayments.com';
}

async function dodoFetch(env, path, init = {}) {
  const res = await fetch(dodoBase(env) + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.DODO_API_KEY}`,
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (!res.ok) {
    console.log(JSON.stringify({ message: 'dodo_api_error', path, status: res.status }));
    return null;
  }
  return res.json();
}

const DODO_ID = /^[A-Za-z0-9_-]{4,80}$/;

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

async function addCreditsOnce(env, customerId, marker, qty) {
  if (!qty || (await env.PREMIUM_KV.get(marker))) return 0;
  await env.PREMIUM_KV.put(marker, '1');
  return qty * packPages(env);
}

/** Dodo: adds credits for every succeeded page-pack payment of this customer not counted yet. */
async function syncPacksDodo(env, customerId) {
  if (!env.PREMIUM_KV || !env.DODO_PRODUCT_PACK) return;
  const list = await dodoFetch(
    env,
    `/payments?customer_id=${encodeURIComponent(customerId)}&status=succeeded&product_id=${encodeURIComponent(env.DODO_PRODUCT_PACK)}&page_size=100`
  );
  let added = 0;
  for (const item of list?.items || []) {
    const marker = `pay:${item.payment_id}`;
    if (await env.PREMIUM_KV.get(marker)) continue;
    const detail = await dodoFetch(env, `/payments/${encodeURIComponent(item.payment_id)}`);
    if (!detail || detail.status !== 'succeeded') continue;
    const qty = (detail.product_cart || [])
      .filter((line) => line.product_id === env.DODO_PRODUCT_PACK)
      .reduce((sum, line) => sum + (line.quantity || 1), 0);
    added += await addCreditsOnce(env, customerId, marker, qty);
  }
  if (added) await setCredits(env, customerId, (await getCredits(env, customerId)) + added);
}

/** Adds credits for every paid page-pack transaction of this customer not counted yet. */
async function syncPacks(env, customerId, src = 'paddle') {
  if (src === 'dodo') return syncPacksDodo(env, customerId);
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

async function fetchSubscriptionActive(env, customerId, src) {
  if (src === 'dodo') {
    if (!env.DODO_PRODUCT_SUB) return false;
    const list = await dodoFetch(env, `/subscriptions?customer_id=${encodeURIComponent(customerId)}&status=active&page_size=100`);
    if (!list) return null;
    return (list.items || []).some((sub) => sub.product_id === env.DODO_PRODUCT_SUB);
  }
  if (!env.PADDLE_PRICE_SUB) return false;
  const list = await paddleGet(env, `/subscriptions?customer_id=${customerId}&status=${SUB_ACTIVE}`);
  if (!list) return null;
  return (list.data || []).some((sub) => hasPrice(sub, env.PADDLE_PRICE_SUB));
}

async function hasActiveSubscription(env, customerId, src = 'paddle') {
  const cacheKey = `sub:${customerId}`;
  if (env.PREMIUM_KV) {
    const cached = await env.PREMIUM_KV.get(cacheKey);
    if (cached !== null) return cached === '1';
  }
  const active = await fetchSubscriptionActive(env, customerId, src);
  if (active === null) return false; // API problem: do not cache
  if (env.PREMIUM_KV) await env.PREMIUM_KV.put(cacheKey, active ? '1' : '0', { expirationTtl: SUB_CACHE_SECONDS });
  return active;
}

async function statusFor(env, payload) {
  if (!payload) return null;
  if (payload.src === 'trial' && typeof payload.exp === 'number') {
    return { unlimited: Date.now() < payload.exp, credits: 0, trial: true, trialEndsAt: payload.exp };
  }
  if (payload.src === 'trial' && typeof payload.c === 'string') {
    // tokens from the older "3 free pages" trial
    return { unlimited: false, credits: await getCredits(env, payload.c), trial: true };
  }
  if (payload.src === 'boosty') return { unlimited: boostyCodes(env).includes(payload.id), credits: 0 };
  if ((payload.src === 'paddle' || payload.src === 'dodo') && typeof payload.c === 'string') {
    const [unlimited, credits] = await Promise.all([
      hasActiveSubscription(env, payload.c, payload.src),
      getCredits(env, payload.c),
    ]);
    return { unlimited, credits };
  }
  return null;
}

async function customerResponse(env, customerId, src = 'paddle') {
  if (env.PREMIUM_KV) await env.PREMIUM_KV.delete(`sub:${customerId}`); // fresh subscription status
  await syncPacks(env, customerId, src);
  const payload = { src, c: customerId };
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
  const normalized = encodeURIComponent(email.trim().toLowerCase());
  let last = null;
  if (dodoEnabled(env)) {
    const list = await dodoFetch(env, `/customers?email=${normalized}&page_size=20`);
    for (const customer of list?.items || []) {
      last = await customerResponse(env, customer.customer_id, 'dodo');
      if (last.status === 200) return last;
    }
  }
  if (!env.PADDLE_API_KEY) return last || json({ ok: false, error: 'not_found' }, 404);
  const customers = await paddleGet(env, `/customers?email=${normalized}`);
  for (const customer of customers?.data || []) {
    last = await customerResponse(env, customer.id);
    if (last.status === 200) return last;
  }
  return last || json({ ok: false, error: 'not_found' }, 404);
}

const SITE = (env) => (env.SITE_URL || 'https://handnotes.app').replace(/\/+$/, '');

async function createDodoCheckout(env, { plan, path }) {
  const productId = plan === 'sub' ? env.DODO_PRODUCT_SUB : plan === 'pack' ? env.DODO_PRODUCT_PACK : '';
  if (!productId) return json({ ok: false, error: 'bad_request' }, 400);
  // Only same-site paths, so the return URL cannot be pointed elsewhere
  const safePath = typeof path === 'string' && /^\/[A-Za-z0-9/_-]{0,80}$/.test(path) ? path : '/';
  const session = await dodoFetch(env, '/checkouts', {
    method: 'POST',
    body: JSON.stringify({
      product_cart: [{ product_id: productId, quantity: 1 }],
      return_url: `${SITE(env)}${safePath}?dodo_return=1`,
      metadata: { plan },
    }),
  });
  if (!session?.checkout_url) return json({ ok: false, error: 'server_error' }, 502);
  return json({ ok: true, url: session.checkout_url });
}

async function unlockByDodo(env, { paymentId, subscriptionId }) {
  if (subscriptionId) {
    if (typeof subscriptionId !== 'string' || !DODO_ID.test(subscriptionId)) return json({ ok: false, error: 'bad_request' }, 400);
    const sub = await dodoFetch(env, `/subscriptions/${encodeURIComponent(subscriptionId)}`);
    if (!sub || sub.product_id !== env.DODO_PRODUCT_SUB || sub.status !== 'active' || !sub.customer?.customer_id) {
      return json({ ok: false, error: 'not_paid' }, 402);
    }
    return customerResponse(env, sub.customer.customer_id, 'dodo');
  }
  if (typeof paymentId !== 'string' || !DODO_ID.test(paymentId)) return json({ ok: false, error: 'bad_request' }, 400);
  const pay = await dodoFetch(env, `/payments/${encodeURIComponent(paymentId)}`);
  if (!pay || pay.status !== 'succeeded' || !pay.customer?.customer_id) return json({ ok: false, error: 'not_paid' }, 402);
  return customerResponse(env, pay.customer.customer_id, 'dodo');
}

const TRIAL_TTL_SECONDS = 30 * 24 * 3600;
const DAY_MS = 24 * 3600 * 1000;
const trialDays = (env) => Math.max(0, parseInt(env.TRIAL_DAYS ?? '3', 10) || 0);
const trialsPerIp = (env) => Math.max(1, parseInt(env.TRIALS_PER_IP ?? '3', 10) || 3);

/** Unlimited use for TRIAL_DAYS without a card. The IP is stored only as an HMAC. */
async function startTrial(env, _body, request) {
  const days = trialDays(env);
  if (!env.PREMIUM_KV || days <= 0) return json({ ok: false, error: 'trial_off' }, 403);
  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env.UNLOCK_SECRET), enc.encode(`trial:${ip}`));
  const ipKey = `trialip:${b64url(sig)}`;
  const used = parseInt((await env.PREMIUM_KV.get(ipKey)) || '0', 10) || 0;
  if (used >= trialsPerIp(env)) return json({ ok: false, error: 'trial_used' }, 403);
  await env.PREMIUM_KV.put(ipKey, String(used + 1), { expirationTtl: TRIAL_TTL_SECONDS });
  const exp = Date.now() + days * DAY_MS;
  const payload = { src: 'trial', c: `trial_${crypto.randomUUID()}`, exp };
  return json({ ok: true, token: await signToken(env, payload), unlimited: true, credits: 0, trial: true, trialEndsAt: exp });
}

async function siteConfig(env) {
  return json({ ok: true, card: dodoEnabled(env) || Boolean(env.PADDLE_API_KEY), trialDays: trialDays(env) });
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
  if (!['paddle', 'dodo', 'trial'].includes(payload.src) || !env.PREMIUM_KV) return json({ ok: false, error: 'no_credits', ...status }, 402);
  if (status.credits < n) return json({ ok: false, error: 'no_credits', ...status }, 402);
  const left = status.credits - n;
  if (payload.src === 'trial') await env.PREMIUM_KV.put(`cred:${payload.c}`, String(left), { expirationTtl: TRIAL_TTL_SECONDS });
  else await setCredits(env, payload.c, left);
  return json({ ok: true, unlimited: false, credits: left });
}

const ACTIONS = {
  transaction: unlockByTransaction,
  checkout: createDodoCheckout,
  dodo: unlockByDodo,
  restore: restoreByEmail,
  boosty: unlockByBoostyCode,
  trial: startTrial,
  config: siteConfig,
  status: tokenStatus,
  check: tokenStatus,
  consume: consumePages,
};

const NEEDS_PADDLE = new Set(['transaction']);
const NEEDS_DODO = new Set(['checkout', 'dodo']);

export async function onRequestPost({ request, params, env }) {
  const handler = ACTIONS[params.action];
  if (!handler) return json({ ok: false, error: 'not_found' }, 404);
  if (
    !env.UNLOCK_SECRET ||
    (NEEDS_PADDLE.has(params.action) && !env.PADDLE_API_KEY) ||
    (NEEDS_DODO.has(params.action) && !dodoEnabled(env)) ||
    (params.action === 'restore' && !env.PADDLE_API_KEY && !dodoEnabled(env))
  ) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }
  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  try {
    return await handler(env, body, request);
  } catch (err) {
    console.log(JSON.stringify({ message: 'premium_error', action: params.action, error: String(err) }));
    return json({ ok: false, error: 'server_error' }, 500);
  }
}

export function onRequest() {
  return json({ ok: false, error: 'method_not_allowed' }, 405);
}
