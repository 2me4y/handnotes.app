/**
 * Premium (paid download) configuration, from Vite env variables. See .env.example.
 * With no Paddle token and no Boosty URL the paywall is OFF: no watermark, everything free.
 *
 * Two Paddle prices:
 *   VITE_PADDLE_PRICE_SUB   monthly subscription -> unlimited downloads
 *   VITE_PADDLE_PRICE_PACK  one-time page pack   -> PACK_PAGES watermark-free pages
 */
const env = import.meta.env;

export const PADDLE_CLIENT_TOKEN = env.VITE_PADDLE_CLIENT_TOKEN || '';
export const PADDLE_PRICE_SUB = env.VITE_PADDLE_PRICE_SUB || '';
export const PADDLE_PRICE_PACK = env.VITE_PADDLE_PRICE_PACK || '';
export const PADDLE_ENV = env.VITE_PADDLE_ENV === 'sandbox' ? 'sandbox' : 'production';
export const BOOSTY_URL = env.VITE_BOOSTY_URL || '';
/** Card checkout provider: "dodo" (hosted checkout, redirect) or "paddle" (overlay). */
export const PAY_PROVIDER = env.VITE_PAY_PROVIDER === 'dodo' ? 'dodo' : 'paddle';

/** Free trial without a card: days of unlimited watermark-free use (server: TRIAL_DAYS). 0 disables it. */
export const TRIAL_DAYS = Math.max(0, parseInt(env.VITE_TRIAL_DAYS ?? '3', 10) || 0);
/** Free trial days on the monthly plan (configured on the provider's product; shown in the UI). */
export const SUB_TRIAL_DAYS = Math.max(0, parseInt(env.VITE_SUB_TRIAL_DAYS ?? '0', 10) || 0);
export const PACK_PAGES = parseInt(env.VITE_PACK_PAGES || '20', 10) || 20;
export const PRICE_SUB_LABEL = env.VITE_PRICE_SUB_LABEL || '$2.99';
export const PRICE_PACK_LABEL = env.VITE_PRICE_PACK_LABEL || '$1.99';
/** Short price shown on the download page banner, e.g. "от $1.99". */
export const PRICE_LABEL = env.VITE_PRICE_LABEL || '';

/** Card / PayPal checkout through Paddle. */
const PADDLE_READY = Boolean(PADDLE_CLIENT_TOKEN && (PADDLE_PRICE_SUB || PADDLE_PRICE_PACK));
export const DODO_ENABLED = PAY_PROVIDER === 'dodo';
/** Card checkout is available (Dodo or Paddle). Name kept for existing imports. */
export const PADDLE_ENABLED = DODO_ENABLED || PADDLE_READY;
/** Which plans the card checkout offers. */
export const HAS_SUB_PLAN = DODO_ENABLED ? env.VITE_DODO_SUB !== '0' : Boolean(PADDLE_PRICE_SUB);
export const HAS_PACK_PLAN = DODO_ENABLED ? env.VITE_DODO_PACK !== '0' : Boolean(PADDLE_PRICE_PACK);
/** The paywall is on as soon as at least one way to pay exists (Paddle or Boosty). */
/** Master switch: VITE_PAYWALL=off makes everything free (no watermark, no paywall) without touching the payment setup. */
export const PAYWALL_SWITCHED_OFF = env.VITE_PAYWALL === 'off';
export const PAYWALL_ENABLED = !PAYWALL_SWITCHED_OFF && (PADDLE_ENABLED || Boolean(BOOSTY_URL));

export const PREMIUM_STORAGE_KEY = 'handnotes_premium';
