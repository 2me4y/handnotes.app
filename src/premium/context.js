import { createContext, useContext } from 'react';

export const PremiumContext = createContext(null);

/** Premium state: { enabled, isPremium, requirePremium(reason), openPaywall, ... } */
export function usePremium() {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error('usePremium must be used inside PremiumProvider');
  return ctx;
}
