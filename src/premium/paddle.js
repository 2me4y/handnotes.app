import { PADDLE_CLIENT_TOKEN, PADDLE_ENV, PADDLE_PRICE_ID } from './config';
import { loadScriptOnce } from '../utils/ads';

/**
 * Paddle.js (Paddle Billing v2) overlay checkout.
 * Resolves with the transaction id once the customer has paid, or null if they close it.
 */
let initialized = false;
let pending = null;

function handleEvent(event) {
  if (!pending) return;
  if (event?.name === 'checkout.completed') {
    const { resolve } = pending;
    pending = null;
    resolve(event.data?.transaction_id || null);
    // Let the customer see Paddle's success screen for a moment, then close it
    setTimeout(() => window.Paddle?.Checkout?.close(), 1500);
  } else if (event?.name === 'checkout.closed') {
    const { resolve } = pending;
    pending = null;
    resolve(null);
  }
}

export async function openPaddleCheckout({ locale = 'ru' } = {}) {
  await loadScriptOnce('https://cdn.paddle.com/paddle/v2/paddle.js');
  const Paddle = window.Paddle;
  if (!Paddle) throw new Error('Paddle.js not available');
  if (!initialized) {
    if (PADDLE_ENV === 'sandbox') Paddle.Environment.set('sandbox');
    Paddle.Initialize({ token: PADDLE_CLIENT_TOKEN, eventCallback: handleEvent });
    initialized = true;
  }
  return new Promise((resolve) => {
    pending = { resolve };
    Paddle.Checkout.open({
      items: [{ priceId: PADDLE_PRICE_ID, quantity: 1 }],
      settings: { displayMode: 'overlay', locale, theme: 'light' },
    });
  });
}
