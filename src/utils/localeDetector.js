import { storageGet } from './storage';

/**
 * Language is defined by the URL, so each language has its own indexable page:
 *   /      -> Russian
 *   /en/   -> English (always English, no auto-detection)
 *
 * The old ?lang=en URL is 301-redirected to /en/ by a Cloudflare Redirect Rule (dashboard).
 */

export const LANG_PATHS = { ru: '/', en: '/en/' };

export const CANONICAL_URLS = {
  ru: 'https://handnotes.app/',
  en: 'https://handnotes.app/en/',
};

/**
 * Language of the current page, taken from the path only.
 * @returns {'ru' | 'en'}
 */
export function getPageLanguage(pathname = window.location.pathname) {
  return /^\/en(\/|$)/.test(pathname) ? 'en' : 'ru';
}

/**
 * Explicit language choice the user made with the language toggle (never auto-detected).
 * @returns {'ru' | 'en' | null}
 */
export function getSavedLanguage() {
  try {
    const saved = storageGet('handnotes_lang');
    if (saved === 'ru' || saved === 'en') return saved;
  } catch {
    /* storage unavailable */
  }
  return null;
}
