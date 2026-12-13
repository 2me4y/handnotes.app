import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { PremiumContext } from './context';
import { PAYWALL_ENABLED, PREMIUM_STORAGE_KEY } from './config';
import { storageGet, storageRemove, storageSet } from '../utils/storage';

/**
 * Premium state for the whole app.
 *  - isPremium: no watermark, downloads, own font and notebook photo are unlocked.
 *  - requirePremium(reason): returns true when allowed, otherwise opens the paywall.
 * When the paywall is not configured (PAYWALL_ENABLED = false) everybody is premium.
 */
const RECHECK_MS = 3 * 24 * 60 * 60 * 1000;

function readStored() {
  try {
    const raw = storageGet(PREMIUM_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed?.token ? parsed : null;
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
  const [paywall, setPaywall] = useState({ open: false, reason: null });

  const isPremium = !PAYWALL_ENABLED || Boolean(stored);

  const saveToken = useCallback((token, source) => {
    const next = { token, source, checkedAt: Date.now() };
    storageSet(PREMIUM_STORAGE_KEY, JSON.stringify(next));
    setStored(next);
  }, []);

  const forget = useCallback(() => {
    storageRemove(PREMIUM_STORAGE_KEY);
    setStored(null);
  }, []);

  // Re-validate a stored unlock every few days (revoked Boosty codes, rotated secret).
  // Network errors keep the unlock: a paying user must never lose access while offline.
  useEffect(() => {
    if (!PAYWALL_ENABLED || !stored || Date.now() - (stored.checkedAt || 0) < RECHECK_MS) return;
    callPremiumApi('check', { token: stored.token }).then((res) => {
      if (res.status === 200 && res.ok === false) forget();
      else if (res.status === 200 && res.ok) saveToken(stored.token, stored.source);
    });
  }, [stored, forget, saveToken]);

  const unlock = useCallback(
    async (action, body) => {
      const res = await callPremiumApi(action, body);
      if (res.ok && res.token) {
        saveToken(res.token, action);
        return { ok: true };
      }
      return { ok: false, error: res.error || 'unknown' };
    },
    [saveToken]
  );

  const openPaywall = useCallback((reason = 'download') => setPaywall({ open: true, reason }), []);
  const closePaywall = useCallback(() => setPaywall({ open: false, reason: null }), []);

  const requirePremium = useCallback(
    (reason) => {
      if (isPremium) return true;
      openPaywall(reason);
      return false;
    },
    [isPremium, openPaywall]
  );

  const value = useMemo(
    () => ({
      enabled: PAYWALL_ENABLED,
      isPremium,
      paywall,
      openPaywall,
      closePaywall,
      requirePremium,
      unlockWithTransaction: (transactionId) => unlock('transaction', { transactionId }),
      restoreByEmail: (email) => unlock('restore', { email }),
      unlockWithBoostyCode: (code) => unlock('boosty', { code }),
      forget,
    }),
    [isPremium, paywall, openPaywall, closePaywall, requirePremium, unlock, forget]
  );

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}
