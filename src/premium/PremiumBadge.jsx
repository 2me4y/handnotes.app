import React from 'react';
import { Lock } from 'lucide-react';

/** Small "Premium" tag next to features that unlock after payment. */
export default function PremiumBadge({ lang = 'ru' }) {
  return (
    <span className="premium-badge">
      <Lock size={11} aria-hidden="true" />
      <span>{lang === 'en' ? 'Premium' : 'Премиум'}</span>
    </span>
  );
}
