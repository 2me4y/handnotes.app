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

export const PACK_PAGES = parseInt(env.VITE_PACK_PAGES || '20', 10) || 20;
export const PRICE_SUB_LABEL = env.VITE_PRICE_SUB_LABEL || '$2.99';
export const PRICE_PACK_LABEL = env.VITE_PRICE_PACK_LABEL || '$1.99';
/** Short price shown on the download page banner, e.g. "от $1.99". */
export const PRICE_LABEL = env.VITE_PRICE_LABEL || '';

/** Card / PayPal checkout through Paddle. */
export const PADDLE_ENABLED = Boolean(PADDLE_CLIENT_TOKEN && (PADDLE_PRICE_SUB || PADDLE_PRICE_PACK));
/** The paywall is on as soon as at least one way to pay exists (Paddle or Boosty). */
export const PAYWALL_ENABLED = PADDLE_ENABLED || Boolean(BOOSTY_URL);

export const PREMIUM_STORAGE_KEY = 'handnotes_premium';
