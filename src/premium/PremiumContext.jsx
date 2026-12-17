import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PremiumContext } from './context';
import { PADDLE_ENABLED, PAYWALL_ENABLED, PREMIUM_STORAGE_KEY, TRIAL_DAYS } from './config';
import { storageGet, storageRemove, storageSet } from '../utils/storage';

/**
 * Premium state for the whole app.
 *  - unlimited: active subscription or Boosty code -> every download is free of watermark.
 *  - credits:   watermark-free pages left from page packs (spent on the server per export).
 *  - isPremium: unlimited || credits > 0 -> no watermark in the preview, own font and photo unlocked.
 *  - requirePremium(reason): for font/photo uploads; opens the paywall when locked.
 *  - requireExport(pages): async; spends credits (or passes for unlimited), else opens the paywall.
 * When the paywall is not configured (PAYWALL_ENABLED = false) everything is free.
 */
function readStored() {
  try {
    const raw = storageGet(PREMIUM_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed?.token) return null;
    // Tokens from the first version (lifetime unlock) carry no status: treat as unlimited until re-checked
    return { unlimited: true, credits: 0, ...parsed };
  } catch {
    return null;
  }
}

async function callPremiumApi(action, body) {
  try {
    const res = await fetch(`/api/premium/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, ...data };
  } catch {
    return { status: 0, ok: false, error: 'network' };
  }
}

export function PremiumProvider({ children }) {
  const [stored, setStored] = useState(readStored);
  const [paywall, setPaywall] = useState({ open: false, reason: null, need: 0 });
  const storedRef = useRef(stored);
  useEffect(() => {
    storedRef.current = stored;
  }, [stored]);

  // The trial ends on its own even without a network round-trip
  const trialEndsAt = stored?.trialEndsAt || 0;
  const [now, setNow] = useState(() => Date.now());
  const trialExpired = Boolean(trialEndsAt) && now >= trialEndsAt;
  const unlimited = !PAYWALL_ENABLED || (Boolean(stored?.unlimited) && !trialExpired);
  const credits = stored?.credits || 0;
  const isPremium = unlimited || credits > 0;
  /** Trial not started yet in this browser (the server also limits by IP). */
  const trialAvailable = PAYWALL_ENABLED && TRIAL_DAYS > 0 && !stored?.token;
  /** Card checkout is shown only when the server has a payment key (otherwise Boosty only). */
  const [cardReady, setCardReady] = useState(false);

  useEffect(() => {
    if (!trialEndsAt || trialExpired) return;
    const id = setTimeout(() => setNow(Date.now()), Math.min(trialEndsAt - Date.now() + 500, 2 ** 31 - 1));
    return () => clearTimeout(id);
  }, [trialEndsAt, trialExpired]);

  const save = useCallback((next) => {
    if (next) storageSet(PREMIUM_STORAGE_KEY, JSON.stringify(next));
    else storageRemove(PREMIUM_STORAGE_KEY);
    storedRef.current = next;
    setStored(next);
  }, []);

  const applyStatus = useCallback(
    (token, res) =>
      save({
        token,
        unlimited: Boolean(res.unlimited),
        credits: Math.max(0, res.credits || 0),
        // consume responses carry no trial flag: keep it while the same token is in use
        trial: Boolean(res.trial ?? (storedRef.current?.token === token && storedRef.current?.trial)),
        trialEndsAt: res.trialEndsAt ?? (storedRef.current?.token === token ? storedRef.current?.trialEndsAt : 0) ?? 0,
        checkedAt: Date.now(),
      }),
    [save]
  );

  // Refresh the status on every visit: subscriptions end, credits are spent on other devices.
  // Network errors keep the cached status so a paying user never loses access while offline.
  const initialToken = useRef(stored?.token);
  useEffect(() => {
    const token = initialToken.current;
    if (!PAYWALL_ENABLED || !token) return;
    callPremiumApi('status', { token }).then((res) => {
      if (res.status !== 200) return;
      if (res.error === 'bad_token') save(null);
      else applyStatus(token, res);
    });
  }, [save, applyStatus]);

  // New visitor: start the free trial right away (no card), so creating and downloading are watermark-free
  useEffect(() => {
    if (!PAYWALL_ENABLED || TRIAL_DAYS <= 0 || initialToken.current) return;
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('dodo_return')) return;
    let cancelled = false;
    callPremiumApi('trial', {}).then((res) => {
      if (!cancelled && res.ok && res.token && !storedRef.current?.token) applyStatus(res.token, res);
    });
    return () => {
      cancelled = true;
    };
  }, [applyStatus]);

  // Does the server have a card payment key? (Boosty works without it)
  useEffect(() => {
    if (!PAYWALL_ENABLED || !PADDLE_ENABLED) return;
    callPremiumApi('config', {}).then((res) => setCardReady(Boolean(res.ok && res.card)));
  }, []);

  // Back from the Dodo checkout page: ?dodo_return=1&payment_id=...|subscription_id=...&status=...
  useEffect(() => {
    if (!PAYWALL_ENABLED || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('dodo_return')) return;
    const paymentId = params.get('payment_id');
    const subscriptionId = params.get('subscription_id');
    ['dodo_return', 'payment_id', 'subscription_id', 'status', 'email', 'license_key'].forEach((k) => params.delete(k));
    const rest = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (rest ? `?${rest}` : '') + window.location.hash);
    if (!paymentId && !subscriptionId) return;
    let cancelled = false;
    // The payment can take a few seconds to settle: retry a couple of times
    const attempt = async (n) => {
      const res = await callPremiumApi('dodo', subscriptionId ? { subscriptionId } : { paymentId });
      if (cancelled) return;
      if (res.ok && res.token) {
        applyStatus(res.token, res);
        setPaywall({ open: true, reason: 'purchased', need: 0 });
      } else if (n < 3 && (res.error === 'not_paid' || res.status === 0)) {
        setTimeout(() => attempt(n + 1), 2500);
      } else {
        setPaywall({ open: true, reason: 'download', need: 0 });
      }
    };
    attempt(0);
    return () => {
      cancelled = true;
    };
  }, [applyStatus]);

  const unlock = useCallback(
    async (action, body) => {
      const res = await callPremiumApi(action, body);
      if (res.ok && res.token) {
        applyStatus(res.token, res);
        return { ok: true };
      }
      return { ok: false, error: res.error || 'unknown' };
    },
    [applyStatus]
  );

  const openPaywall = useCallback((reason = 'download', need = 0) => setPaywall({ open: true, reason, need }), []);
  const closePaywall = useCallback(() => setPaywall({ open: false, reason: null, need: 0 }), []);

  const requirePremium = useCallback(
    (reason) => {
      if (isPremium) return true;
      openPaywall(reason);
      return false;
    },
    [isPremium, openPaywall]
  );

  /** Resolves true when an export of `pages` pages may run without the watermark. */
  const requireExport = useCallback(
    async (pages = 1) => {
      if (!PAYWALL_ENABLED) return true;
      let current = storedRef.current;
      if (!current?.token && TRIAL_DAYS > 0) {
        // Trial request on load failed or is still running: try once more
        const res = await callPremiumApi('trial', {});
        if (res.ok && res.token) {
          applyStatus(res.token, res);
          current = storedRef.current;
        }
      }
      if (!current?.token) {
        openPaywall('download', pages);
        return false;
      }
      // Subscribers, Boosty and the trial: status is refreshed on every visit, no per-export call needed
      if (current.unlimited && !(current.trialEndsAt && Date.now() >= current.trialEndsAt)) return true;
      if (current.credits < pages) {
        openPaywall(current.credits > 0 ? 'credits' : 'download', pages);
        return false;
      }
      const res = await callPremiumApi('consume', { token: current.token, pages });
      if (res.ok) {
        applyStatus(current.token, res);
        return true;
      }
      if (res.status === 0) {
        alert('Нет связи с сервером. Проверьте интернет и попробуйте ещё раз. / No connection, please try again.');
        return false;
      }
      if (res.error === 'bad_token') save(null);
      else if ('credits' in res) applyStatus(current.token, res);
      openPaywall((res.credits || 0) > 0 ? 'credits' : 'download', pages);
      return false;
    },
    [openPaywall, applyStatus, save]
  );

  const value = useMemo(
    () => ({
      enabled: PAYWALL_ENABLED,
      isPremium,
      unlimited,
      credits,
      trialAvailable,
      isTrial: Boolean(stored?.trial),
      trialEndsAt,
      trialExpired,
      cardReady,
      paywall,
      openPaywall,
      closePaywall,
      requirePremium,
      requireExport,
      unlockWithTransaction: (transactionId) => unlock('transaction', { transactionId }),
      restoreByEmail: (email) => unlock('restore', { email }),
      unlockWithBoostyCode: (code) => unlock('boosty', { code }),
      forget: () => save(null),
    }),
    [isPremium, unlimited, credits, trialAvailable, stored?.trial, trialEndsAt, trialExpired, cardReady, paywall, openPaywall, closePaywall, requirePremium, requireExport, unlock, save]
  );

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}
