/**
 * Premium (paid download) configuration, from Vite env variables.
 * See .env.example. While VITE_PADDLE_CLIENT_TOKEN is empty the paywall is OFF:
 * no watermark, everything free, exactly like before.
 */
const env = import.meta.env;

export const PADDLE_CLIENT_TOKEN = env.VITE_PADDLE_CLIENT_TOKEN || '';
export const PADDLE_PRICE_ID = env.VITE_PADDLE_PRICE_ID || '';
export const PADDLE_ENV = env.VITE_PADDLE_ENV === 'sandbox' ? 'sandbox' : 'production';
export const BOOSTY_URL = env.VITE_BOOSTY_URL || '';
export const PRICE_LABEL = env.VITE_PRICE_LABEL || '';

export const PAYWALL_ENABLED = Boolean(PADDLE_CLIENT_TOKEN && PADDLE_PRICE_ID);

export const PREMIUM_STORAGE_KEY = 'handnotes_premium';
