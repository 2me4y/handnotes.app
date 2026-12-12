/**
 * On-demand loading of the handwriting fonts.
 *
 * index.html / en/index.html only preload Inter (UI) and Caveat (default handwriting),
 * so the first paint no longer waits for 10 Google Font families. Every other font is
 * fetched the first time it is actually used (selected, applied by a preset, restored
 * from saved settings) or when the font picker needs to show previews.
 */

// Same axis specs as the original single stylesheet
const GOOGLE_FONT_SPECS = {
  Caveat: 'Caveat:wght@400..700',
  'Marck Script': 'Marck+Script',
  'Bad Script': 'Bad+Script',
  Neucha: 'Neucha',
  'Shantell Sans': 'Shantell+Sans:ital,wght@0,300..800;1,300..800',
  'Kelly Slab': 'Kelly+Slab',
  Pangolin: 'Pangolin',
  Comfortaa: 'Comfortaa:wght@400;600;700',
  Kurale: 'Kurale',
};

// Already requested by the <link> in index.html / en/index.html
const PRELOADED = new Set(['Caveat']);

const pending = new Map();

function injectStylesheet(spec) {
  const href = `https://fonts.googleapis.com/css2?family=${spec}&display=swap`;
  if (document.querySelector(`link[href="${href}"]`)) return Promise.resolve();
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = () => resolve();
    link.onerror = () => resolve(); // offline: fall back to the generic family
    document.head.appendChild(link);
  });
}

/**
 * Load one Google handwriting font. Resolves once the browser can draw it on canvas.
 * Unknown ids (user-uploaded fonts, system fonts) resolve immediately.
 * @param {string} family
 * @returns {Promise<void>}
 */
export function loadHandwritingFont(family) {
  const spec = GOOGLE_FONT_SPECS[family];
  if (!spec || typeof document === 'undefined') return Promise.resolve();
  if (pending.has(family)) return pending.get(family);

  const promise = (PRELOADED.has(family) ? Promise.resolve() : injectStylesheet(spec))
    .then(() => (document.fonts ? document.fonts.load(`40px "${family}"`) : null))
    .then(() => undefined)
    .catch(() => undefined);

  pending.set(family, promise);
  return promise;
}

/** Load every built-in handwriting font (used by the font picker previews). */
export function loadAllHandwritingFonts() {
  return Promise.all(Object.keys(GOOGLE_FONT_SPECS).map(loadHandwritingFont));
}
