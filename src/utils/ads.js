/**
 * Ad configuration (Google AdSense and/or Yandex Advertising Network / РСЯ).
 *
 * Nothing is rendered until real IDs are provided through Vite env variables
 * (.env.production or the Cloudflare build settings), so visitors never see empty
 * placeholder boxes. See .env.example for the full list.
 *
 *   VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
 *   VITE_ADSENSE_SLOT_EDITOR_SIDE=1234567890
 *   VITE_YAN_BLOCK_EDITOR_SIDE=R-A-1234567-1
 *   ...
 */

const env = import.meta.env;

// slotId used in components -> env suffix
const SLOT_KEYS = {
  'editor-right-skyscraper': 'EDITOR_SIDE',
  'ad-slot-download-left': 'DOWNLOAD_LEFT',
  'ad-slot-download-right': 'DOWNLOAD_RIGHT',
  'ad-slot-download-top': 'DOWNLOAD_TOP',
  'ad-slot-download-bottom': 'DOWNLOAD_BOTTOM',
};

export const ADSENSE_CLIENT = env.VITE_ADSENSE_CLIENT || '';

/**
 * @returns {{ network: 'yandex', blockId: string } | { network: 'adsense', client: string, slot: string } | null}
 */
export function getAdSlotConfig(slotId) {
  const key = SLOT_KEYS[slotId];
  if (!key) return null;

  const yanBlock = env[`VITE_YAN_BLOCK_${key}`];
  if (yanBlock) return { network: 'yandex', blockId: yanBlock };

  const adsenseSlot = env[`VITE_ADSENSE_SLOT_${key}`];
  if (ADSENSE_CLIENT && adsenseSlot) return { network: 'adsense', client: ADSENSE_CLIENT, slot: adsenseSlot };

  return null;
}

export function isAdSlotEnabled(slotId) {
  return getAdSlotConfig(slotId) !== null;
}

const loadedScripts = new Map();

/** Inject a third-party script once and resolve when it has loaded. */
export function loadScriptOnce(src, attrs = {}) {
  if (loadedScripts.has(src)) return loadedScripts.get(src);
  const promise = new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.async = true;
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    el.onload = () => resolve();
    el.onerror = () => {
      loadedScripts.delete(src);
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(el);
  });
  loadedScripts.set(src, promise);
  return promise;
}
