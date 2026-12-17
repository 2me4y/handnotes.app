import React, { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { Download, NotebookPen, SlidersHorizontal } from 'lucide-react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import NotebookCanvas from './components/NotebookCanvas';
// The download screen is opened by a click, so keep it out of the initial bundle
// After a new deploy, a tab opened earlier asks for the old chunk file, which no longer exists.
// Reload once to pick up the new version instead of showing an empty page.
import Landing from './components/Landing';
const DownloadPage = lazy(() =>
  import('./components/DownloadPage').catch((err) => {
    const KEY = 'handnotes_chunk_reload';
    if (!sessionStorage.getItem(KEY)) {
      sessionStorage.setItem(KEY, '1');
      window.location.reload();
      return new Promise(() => {});
    }
    throw err;
  })
);
import AdBanner from './components/AdBanner';
import SeoIntro from './components/SeoIntro';
import { getPageContent } from './content/pageContent';
import { SITE_URL, getLandingByPath } from './content/landings';
import { isAdSlotEnabled } from './utils/ads';
import { DEFAULT_CONFIG, SAMPLE_TEXTS } from './utils/constants';
import { layoutTextPages, drawTextPage } from './utils/textEngine';
import { drawPaperBackground } from './utils/paperEngine';
import {
  getSavedUserPresets,
  saveUserPreset,
  deleteUserPreset,
  exportPresetToFile,
  importPresetFromFile,
  getBuiltinPresets,
} from './utils/presetManager';
import { TRANSLATIONS, SAMPLE_TEXTS_EN, translateSampleText } from './utils/i18n';
import { getPageLanguage, LANG_PATHS, CANONICAL_URLS } from './utils/localeDetector';
import { SEO_META } from './utils/seoMeta';
import { trackExport } from './utils/analytics';
import { loadHandwritingFont } from './utils/fontLoader';
import { usePremium } from './premium/context';
import { PAYWALL_ENABLED } from './premium/config';
import Paywall from './premium/Paywall';
import { drawWatermark } from './premium/watermark';
import { storageGet, storageSet, storageRemove } from './utils/storage';

function createInitialBlock(initialText, initialConfig, lang = 'ru') {
  const defaultText = lang === 'en' ? SAMPLE_TEXTS_EN.physics : SAMPLE_TEXTS.physics;
  const text = translateSampleText(initialText || defaultText, lang);
  return {
    id: 'block_1',
    name: lang === 'en' ? 'Block 1 (Main Text)' : 'Блок 1 (Основной текст)',
    text,
    fontFamily: initialConfig?.fontFamily || 'Caveat',
    fontSize: initialConfig?.fontSize || 42,
    lineHeight: initialConfig?.lineHeight || 70,
    letterSpacing: initialConfig?.letterSpacing ?? 1.5,
    fontWeight: initialConfig?.fontWeight || '500',
    slantAngle: initialConfig?.slantAngle ?? 5,
    inkColor: initialConfig?.inkColor || '#1d4ed8',
    inkOpacity: initialConfig?.inkOpacity ?? 0.94,
    jitterIntensity: initialConfig?.jitterIntensity ?? 0.35,
    textAlign: initialConfig?.textAlign || 'left',
    marginTop: initialConfig?.marginTop ?? 140,
    marginLeft: initialConfig?.marginLeft ?? 290,
    marginRight: initialConfig?.marginRight ?? 90,
    marginBottom: initialConfig?.marginBottom ?? 100,
    paragraphIndent: initialConfig?.paragraphIndent ?? 0,
    enableParagraphIndent: initialConfig?.enableParagraphIndent ?? false,
    perspectiveY: initialConfig?.perspectiveY ?? 0,
    perspectiveX: initialConfig?.perspectiveX ?? 0,
    textRotation: initialConfig?.textRotation ?? 0,
    lineSlope: initialConfig?.lineSlope ?? 0,
    pageBulge: initialConfig?.pageBulge ?? 0,
    bulgeCenterX: initialConfig?.bulgeCenterX ?? 0,
    ovalCurvature: initialConfig?.ovalCurvature ?? 0,
    columnsCount: initialConfig?.columnsCount ?? 1,
    columnGap: initialConfig?.columnGap ?? 100,
    lineMeshEnabled: initialConfig?.lineMeshEnabled ?? false,
    lineMesh: initialConfig?.lineMesh || null,
  };
}

// Search landing pages ("/propisi/" ...) open the editor with their notebook template.
// Applied in the initial state (not in an effect) so the first frame is already final.
function getLandingPreset() {
  const landing = getLandingByPath(window.location.pathname);
  if (!landing?.presetId) return null;
  return getBuiltinPresets(landing.lang).find((p) => p.id === landing.presetId) || null;
}

const ALL_SAMPLE_TEXTS = [...Object.values(SAMPLE_TEXTS), ...Object.values(SAMPLE_TEXTS_EN)].map((x) => x.trim());

function applyLandingPresetToBlock(block, preset) {
  const current = (block.text || '').trim();
  const replaceText = !current || ALL_SAMPLE_TEXTS.includes(current);
  return { ...block, ...preset.config, ...(replaceText && preset.sampleText ? { text: preset.sampleText } : {}) };
}

export default function App() {
  // Language comes from the URL: "/" is Russian, "/en/" is English (no auto-detection)
  const [lang, setLang] = useState(() => getPageLanguage());

  // Current view: 'landing' (first visit to a home page), 'editor' or 'download'
  const [currentView, setCurrentView] = useState(() => {
    const isHome = !getLandingByPath(window.location.pathname);
    const params = new URLSearchParams(window.location.search);
    if (!isHome || params.has('dodo_return') || params.has('editor')) return 'editor';
    return storageGet('handnotes_seen_editor') || storageGet('konspekt_text_blocks') ? 'editor' : 'landing';
  });
  const openEditor = () => {
    storageSet('handnotes_seen_editor', '1');
    setCurrentView('editor');
    window.scrollTo(0, 0);
  };
  const openLanding = () => {
    setCurrentView('landing');
    window.scrollTo(0, 0);
  };

  const t = TRANSLATIONS[lang] || TRANSLATIONS.ru;

  // Free users see a watermark and must pay to download (see src/premium)
  const { unlimited, credits, trialAvailable, isTrial, requirePremium, requireExport } = usePremium();

  // Visible "about" text for the current URL: a search landing page ("/propisi/" ...) or
  // the language home page. Recomputed after an in-app language switch changes the path.
  const pageContent = useMemo(() => getPageContent(window.location.pathname, lang), [lang]);
  const landing = pageContent.landing;

  // Keep <head> in sync after an in-app language switch (each URL also ships these tags statically)
  useEffect(() => {
    const base = SEO_META[lang] || SEO_META.ru;
    const meta = landing
      ? { ...base, title: landing.metaTitle, description: landing.metaDescription }
      : base;
    const url = landing ? SITE_URL + landing.path : CANONICAL_URLS[lang];
    document.documentElement.lang = lang;
    document.title = meta.title;
    const setAttr = (selector, value) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', value);
    };
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', url);
    setAttr('meta[name="description"]', meta.description);
    setAttr('meta[property="og:url"]', url);
    setAttr('meta[property="og:title"]', meta.title);
    setAttr('meta[property="og:description"]', meta.description);
    setAttr('meta[property="og:locale"]', meta.ogLocale);
    setAttr('meta[property="og:locale:alternate"]', meta.ogLocaleAlternate);
    setAttr('meta[name="twitter:url"]', url);
    setAttr('meta[name="twitter:title"]', meta.title);
    setAttr('meta[name="twitter:description"]', meta.description);
  }, [lang, landing]);

  // Theme state
  const [theme, setTheme] = useState(() => {
    const saved = storageGet('konspekt_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  // Base configuration (fonts, spacing, paper, photo filters)
  const [landingPreset] = useState(getLandingPreset);

  const [config, setConfig] = useState(() => {
    let base = DEFAULT_CONFIG;
    const saved = storageGet('konspekt_config');
    if (saved) {
      try {
        base = { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      } catch {
        base = DEFAULT_CONFIG;
      }
    }
    return landingPreset ? { ...base, ...landingPreset.config } : base;
  });

  // Multi-block text state
  const [textBlocks, setTextBlocks] = useState(() => {
    const initialLang = getPageLanguage();
    let blocks = null;
    const saved = storageGet('konspekt_text_blocks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          blocks = parsed.map((b) => ({
            ...b,
            text: translateSampleText(b.text, initialLang),
          }));
        }
      } catch {
        blocks = null;
      }
    }
    if (!blocks) blocks = [createInitialBlock(storageGet('konspekt_text'), config, initialLang)];
    // The first block is the active one on load
    if (landingPreset) blocks = [applyLandingPresetToBlock(blocks[0], landingPreset), ...blocks.slice(1)];
    return blocks;
  });

  const [activeBlockId, setActiveBlockId] = useState(() => {
    return textBlocks[0]?.id || 'block_1';
  });

  // Active block text mirror for seamless textarea binding
  const activeBlock = useMemo(() => {
    return textBlocks.find((b) => b.id === activeBlockId) || textBlocks[0];
  }, [textBlocks, activeBlockId]);

  const [text, setText] = useState(activeBlock?.text || '');

  const handleToggleLang = () => {
    const next = lang === 'ru' ? 'en' : 'ru';
    storageSet('handnotes_lang', next);

    // Move to the other language URL without reloading, so the editor state is kept
    try {
      const url = new URL(window.location.href);
      url.pathname = LANG_PATHS[next];
      url.searchParams.delete('lang');
      url.searchParams.delete('hl');
      window.history.pushState(null, '', url);
    } catch {
      /* ignore */
    }

    // Automatically translate sample text if current block has default sample
    setTextBlocks((blocks) =>
      blocks.map((b) => ({
        ...b,
        text: translateSampleText(b.text, next),
      }))
    );
    setText((cur) => translateSampleText(cur, next));
    setLang(next);
  };

  // Browser back/forward between "/" and "/en/"
  useEffect(() => {
    const onPopState = () => {
      const next = getPageLanguage();
      setTextBlocks((blocks) => blocks.map((b) => ({ ...b, text: translateSampleText(b.text, next) })));
      setText((cur) => translateSampleText(cur, next));
      setLang(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // User presets state
  const [userPresets, setUserPresets] = useState(() => getSavedUserPresets());

  // Custom user uploaded fonts
  const [userFonts, setUserFonts] = useState([]);

  // Custom photo
  const [customImage, setCustomImage] = useState(null);
  const [loadedImageObj, setLoadedImageObj] = useState(null);

  // Mobile layout: which pane is visible ('edit' = settings, 'preview' = sheet)
  const [mobilePane, setMobilePane] = useState('preview');

  // Pagination & view
  const [currentPage, setCurrentPage] = useState(0);
  const [zoom, setZoom] = useState(0.42);
  const [showGuides, setShowGuides] = useState(false);

  // Sidebar visibility state
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const saved = storageGet('konspekt_sidebar_open');
    return saved !== null ? saved === 'true' : true;
  });

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      storageSet('konspekt_sidebar_open', String(next));
      return next;
    });
  };

  // Keyboard shortcut Ctrl+B / Cmd+B to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И')) {
        const target = e.target;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
          return;
        }
        e.preventDefault();
        handleToggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Canvas ref for drawing and exporting
  const canvasRef = useRef(null);

  // Synchronize theme with body data-attribute and localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    storageSet('konspekt_theme', theme);
  }, [theme]);

  // Persist text blocks and config
  useEffect(() => {
    storageSet('konspekt_text_blocks', JSON.stringify(textBlocks));
  }, [textBlocks]);

  useEffect(() => {
    storageSet('konspekt_config', JSON.stringify(config));
  }, [config]);

  // Decode custom uploaded image into an Image element for canvas rendering
  useEffect(() => {
    if (!customImage) {
      setLoadedImageObj(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setLoadedImageObj(img);
    };
    img.src = customImage;
  }, [customImage]);

  // Handwriting fonts are loaded on demand: whenever a block or the base config uses a
  // font that is not loaded yet, fetch it and bump fontsVersion so layout + canvas redraw.
  const [fontsVersion, setFontsVersion] = useState(0);
  const usedFontsKey = useMemo(() => {
    const families = new Set([config.fontFamily, ...textBlocks.map((b) => b.fontFamily)].filter(Boolean));
    return [...families].sort().join('|');
  }, [config.fontFamily, textBlocks]);
  useEffect(() => {
    let cancelled = false;
    const families = usedFontsKey ? usedFontsKey.split('|') : [];
    Promise.all(families.map(loadHandwritingFont)).then(() => {
      if (!cancelled) setFontsVersion((v) => v + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [usedFontsKey]);

  // The <link> in index.html loads Caveat/Inter without blocking first paint, so they can
  // arrive after the first layout: re-measure whenever the browser finishes loading fonts.
  useEffect(() => {
    if (!document.fonts?.addEventListener) return;
    const onDone = () => setFontsVersion((v) => v + 1);
    document.fonts.addEventListener('loadingdone', onDone);
    return () => document.fonts.removeEventListener('loadingdone', onDone);
  }, []);

  // Calculate text layout for EACH block and find total pages
  const textBlocksWithLayout = useMemo(() => {
    const scratchCanvas = document.createElement('canvas');
    const scratchCtx = scratchCanvas.getContext('2d');

    return textBlocks.map((block) => {
      const blockConfig = {
        ...config,
        ...block,
      };
      scratchCtx.font = `${blockConfig.fontWeight || 'normal'} ${blockConfig.fontSize || 40}px "${blockConfig.fontFamily || 'Caveat'}", cursive, sans-serif`;
      const layout = layoutTextPages(block.text || '', scratchCtx, blockConfig);
      return {
        ...block,
        pages: layout.pages,
        totalLines: layout.totalLines,
        totalPages: layout.totalPages,
      };
    });
    // fontsVersion: recompute line breaks once a newly loaded font has real metrics
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textBlocks, config, fontsVersion]);

  const totalPages = useMemo(() => {
    return Math.max(1, ...textBlocksWithLayout.map((b) => b.totalPages || 1));
  }, [textBlocksWithLayout]);

  const totalLines = useMemo(() => {
    return textBlocksWithLayout.reduce((acc, b) => acc + (b.totalLines || 0), 0);
  }, [textBlocksWithLayout]);

  // Clamp current page if total pages decreased
  useEffect(() => {
    if (currentPage >= totalPages && totalPages > 0) {
      setCurrentPage(totalPages - 1);
    }
  }, [totalPages, currentPage]);

  // ==================== CONFIG & TEXT UPDATES ====================

  const handleUpdateText = (newText) => {
    const val = typeof newText === 'function' ? newText(text) : newText;
    setText(val);
    setTextBlocks((blocks) =>
      blocks.map((b) => (b.id === activeBlockId ? { ...b, text: val } : b))
    );
  };

  const handleUpdateConfig = (keyOrFn, val) => {
    if (typeof keyOrFn === 'function') {
      setConfig((prev) => {
        const next = keyOrFn(prev);
        syncBlockFromConfig(next);
        return next;
      });
    } else {
      setConfig((prev) => {
        const next = { ...prev, [keyOrFn]: val };
        syncBlockFromConfig(next);
        return next;
      });
    }
  };

  const syncBlockFromConfig = (updatedConfig) => {
    const blockKeys = [
      'fontFamily', 'fontSize', 'lineHeight', 'letterSpacing', 'fontWeight',
      'slantAngle', 'inkColor', 'inkOpacity', 'jitterIntensity', 'textAlign',
      'marginTop', 'marginLeft', 'marginRight', 'marginBottom', 'paragraphIndent',
      'enableParagraphIndent', 'perspectiveY', 'perspectiveX', 'textRotation',
      'lineSlope', 'pageBulge', 'bulgeCenterX', 'ovalCurvature', 'columnsCount',
      'columnGap', 'lineMeshEnabled', 'lineMesh'
    ];
    setTextBlocks((blocks) =>
      blocks.map((b) => {
        if (b.id !== activeBlockId) return b;
        const diff = {};
        blockKeys.forEach((k) => {
          if (updatedConfig[k] !== undefined && updatedConfig[k] !== b[k]) {
            diff[k] = updatedConfig[k];
          }
        });
        return Object.keys(diff).length > 0 ? { ...b, ...diff } : b;
      })
    );
  };

  // ==================== MULTI-BLOCK MANAGEMENT ====================

  const handleSelectBlock = (blockId) => {
    setActiveBlockId(blockId);
    const target = textBlocks.find((b) => b.id === blockId);
    if (target) {
      setText(target.text || '');
      setConfig((prev) => ({
        ...prev,
        ...target,
      }));
    }
  };

  const handleAddBlock = () => {
    const newId = `block_${Date.now()}`;
    const count = textBlocks.length + 1;
    const currentActive = textBlocks.find((b) => b.id === activeBlockId) || textBlocks[textBlocks.length - 1];

    // Calculate intelligent position below previous block
    let maxBottomY = 140;
    textBlocksWithLayout.forEach((b) => {
      const linesCount = b.pages?.[currentPage]?.length || (b.text ? b.text.split('\n').length : 3);
      const bottomY = (b.marginTop || 140) + linesCount * (b.lineHeight || 40) + 40;
      if (bottomY > maxBottomY) maxBottomY = bottomY;
    });

    const nextTop = Math.min((config.canvasHeight || 1980) - 350, Math.round(maxBottomY + 40));
    const newText = lang === 'en'
      ? `New text block ${count}...\nYou can write your next lecture section or formulas here.`
      : `Новый блок текста ${count}...\nЗдесь можно написать следующий пункт конспекта или формулу.`;

    const newBlock = {
      ...currentActive,
      id: newId,
      name: lang === 'en' ? `Block ${count}` : `Блок ${count}`,
      text: newText,
      marginTop: nextTop,
      marginBottom: Math.max(80, (config.canvasHeight || 1980) - nextTop - 250),
      lineMeshEnabled: false,
      lineMesh: null,
    };

    const updated = [...textBlocks, newBlock];
    setTextBlocks(updated);
    setActiveBlockId(newId);
    setText(newText);
    setConfig((prev) => ({
      ...prev,
      marginTop: nextTop,
      marginBottom: newBlock.marginBottom,
      lineMeshEnabled: false,
      lineMesh: null,
    }));
  };

  const handleDeleteBlock = (blockId) => {
    if (textBlocks.length <= 1) return;
    const updated = textBlocks.filter((b) => b.id !== blockId);
    setTextBlocks(updated);
    if (activeBlockId === blockId) {
      handleSelectBlock(updated[0].id);
    }
  };

  const handleDuplicateBlock = (blockId) => {
    const block = textBlocks.find((b) => b.id === blockId);
    if (!block) return;
    const newId = `block_${Date.now()}`;
    const copySuffix = lang === 'en' ? '(Copy)' : '(Копия)';
    const newBlock = {
      ...JSON.parse(JSON.stringify(block)),
      id: newId,
      name: `${block.name} ${copySuffix}`,
      marginTop: Math.min((config.canvasHeight || 1980) - 250, (block.marginTop || 140) + 120),
      marginLeft: Math.min((config.canvasWidth || 1400) - 250, (block.marginLeft || 290) + 30),
    };
    const updated = [...textBlocks, newBlock];
    setTextBlocks(updated);
    handleSelectBlock(newId);
  };

  const handleRenameBlock = (blockId, newName) => {
    setTextBlocks((blocks) =>
      blocks.map((b) => (b.id === blockId ? { ...b, name: newName } : b))
    );
  };

  // ==================== USER PRESETS MANAGEMENT ====================

  const handleSavePreset = (presetName) => {
    const saved = saveUserPreset({
      name: presetName,
      config,
      textBlocks,
    });
    setUserPresets(getSavedUserPresets());
    return saved;
  };

  const handleApplyPreset = (preset, applyText = false) => {
    if (!preset || !preset.config) return;
    setConfig((prev) => ({
      ...prev,
      ...preset.config,
    }));
    // If preset contains text and user requested applying text
    if (applyText && preset.sampleText) {
      setText(preset.sampleText);
    }
    // Also apply to active block
    setTextBlocks((blocks) =>
      blocks.map((b) => {
        if (b.id !== activeBlockId) return b;
        return {
          ...b,
          ...preset.config,
          ...(applyText && preset.sampleText ? { text: preset.sampleText } : {}),
        };
      })
    );
  };

  const handleDeletePreset = (id) => {
    deleteUserPreset(id);
    setUserPresets(getSavedUserPresets());
  };

  const handleExportPreset = (preset) => {
    exportPresetToFile(preset);
  };

  const handleImportPreset = async (file) => {
    try {
      const imported = await importPresetFromFile(file);
      setUserPresets(getSavedUserPresets());
      handleApplyPreset(imported);
      alert(lang === 'en' ? `Preset "${imported.name}" successfully imported and applied!` : `Пресет "${imported.name}" успешно импортирован и применён!`);
    } catch (err) {
      alert(lang === 'en' ? 'Error importing preset: ' + err.message : 'Ошибка при импорте пресета: ' + err.message);
    }
  };

  // ==================== FONT & PHOTO HANDLERS ====================

  // Upload custom font file (.ttf, .otf, .woff, .woff2)
  const handleUploadFont = async (file) => {
    if (!requirePremium('font')) return;
    try {
      const buffer = await file.arrayBuffer();
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_\u0400-\u04FF]/g, '_');
      const uniqueId = `Font_${cleanName}_${Date.now()}`;

      const fontFace = new FontFace(uniqueId, buffer);
      await fontFace.load();
      document.fonts.add(fontFace);

      const newFont = {
        id: uniqueId,
        name: file.name.replace(/\.[^/.]+$/, ''),
      };

      setUserFonts((prev) => [...prev, newFont]);
      handleUpdateConfig('fontFamily', uniqueId);
    } catch (err) {
      console.error('Failed to load custom font:', err);
      alert(lang === 'en' ? 'Failed to load font. Please ensure file is in .ttf, .otf, or .woff format.' : 'Не удалось загрузить шрифт. Убедитесь, что файл имеет формат .ttf, .otf или .woff');
    }
  };

  const handleRemoveUserFont = (fontId) => {
    setUserFonts((prev) => prev.filter((f) => f.id !== fontId));
    if (config.fontFamily === fontId) {
      handleUpdateConfig('fontFamily', 'Caveat');
    }
  };

  // Upload custom notebook image with automatic aspect ratio detection (1 page vs 2-page spread)
  const handleUploadPhoto = (file) => {
    if (!requirePremium('photo')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setCustomImage(dataUrl);

      const tempImg = new Image();
      tempImg.onload = () => {
        const imgW = tempImg.naturalWidth || tempImg.width;
        const imgH = tempImg.naturalHeight || tempImg.height;
        const aspect = imgW / imgH;

        let newWidth, newHeight;
        if (aspect >= 1.0) {
          newWidth = 2400;
          newHeight = Math.round(2400 / aspect);
        } else {
          newHeight = 1980;
          newWidth = Math.round(1980 * aspect);
        }

        const isSpread = aspect >= 1.15;

        handleUpdateConfig((prev) => ({
          ...prev,
          canvasWidth: newWidth,
          canvasHeight: newHeight,
          pageFormat: isSpread ? 'spread' : 'portrait',
          columnsCount: isSpread ? 2 : 1,
          photoFit: 'contain',
          photoScale: 1.0,
          photoOffsetX: 0,
          photoOffsetY: 0,
          photoRotation: 0,
          marginLeft: Math.round(newWidth * 0.06),
          marginRight: Math.round(newWidth * 0.06),
          marginTop: Math.round(newHeight * 0.07),
          marginBottom: Math.round(newHeight * 0.07),
        }));

        if (isSpread) {
          setZoom(0.35);
        }
      };
      tempImg.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setCustomImage(null);
    setLoadedImageObj(null);
  };

  const handleResetPhotoAdjustments = () => {
    handleUpdateConfig((prev) => ({
      ...prev,
      photoBrightness: 100,
      photoContrast: 100,
      photoSaturation: 100,
      photoRotation: 0,
      photoScale: 1.0,
      photoOffsetX: 0,
      photoOffsetY: 0,
    }));
  };

  // Change page layout format: 1 sheet, 2-sheet spread, or adapt to photo
  const handleSetPageFormat = (format) => {
    if (format === 'auto' && loadedImageObj) {
      const imgW = loadedImageObj.naturalWidth || loadedImageObj.width;
      const imgH = loadedImageObj.naturalHeight || loadedImageObj.height;
      const aspect = imgW / imgH;
      const newWidth = aspect >= 1.0 ? 2400 : Math.round(1980 * aspect);
      const newHeight = aspect >= 1.0 ? Math.round(2400 / aspect) : 1980;
      const isSpread = aspect >= 1.15;
      handleUpdateConfig((prev) => ({
        ...prev,
        canvasWidth: newWidth,
        canvasHeight: newHeight,
        pageFormat: 'auto',
        columnsCount: isSpread ? 2 : 1,
        photoFit: 'contain',
        photoScale: 1.0,
        photoOffsetX: 0,
        photoOffsetY: 0,
        marginLeft: Math.round(newWidth * 0.06),
        marginRight: Math.round(newWidth * 0.06),
        marginTop: Math.round(newHeight * 0.07),
        marginBottom: Math.round(newHeight * 0.07),
      }));
      if (isSpread) setZoom(0.35);
    } else if (format === 'spread') {
      handleUpdateConfig((prev) => ({
        ...prev,
        canvasWidth: 2400,
        canvasHeight: 1600,
        pageFormat: 'spread',
        columnsCount: 2,
        photoFit: 'contain',
        marginLeft: 140,
        marginRight: 140,
        marginTop: 120,
        marginBottom: 100,
      }));
      setZoom(0.35);
    } else {
      // 'portrait'
      handleUpdateConfig((prev) => ({
        ...prev,
        canvasWidth: 1400,
        canvasHeight: 1980,
        pageFormat: 'portrait',
        columnsCount: 1,
        photoFit: 'contain',
        marginLeft: 290,
        marginRight: 90,
        marginTop: 140,
        marginBottom: 100,
      }));
      setZoom(0.42);
    }
  };

  // Helper to render a specific page with all text blocks onto any canvas context
  const renderPageToContext = (ctx, pageIdx, clean = unlimited) => {
    // 1. Draw paper
    drawPaperBackground(
      ctx,
      {
        width: config.canvasWidth,
        height: config.canvasHeight,
        preset: config.preset,
        photoBrightness: config.photoBrightness,
        photoContrast: config.photoContrast,
        photoSaturation: config.photoSaturation,
        photoRotation: config.photoRotation,
        photoScale: config.photoScale,
        photoOffsetX: config.photoOffsetX,
        photoOffsetY: config.photoOffsetY,
        photoFit: config.photoFit || 'contain',
        gridSize: config.gridSize,
        showMarginLine: config.showMarginLine,
        marginLineX: config.marginLineX,
      },
      loadedImageObj
    );
    // 2. Draw each text block for this page
    textBlocksWithLayout.forEach((block) => {
      const linesForPage = block.pages[pageIdx] || [];
      if (linesForPage.length > 0) {
        drawTextPage(ctx, linesForPage, { ...config, ...block }, pageIdx);
      }
    });
    // 3. Watermark for free users (exports are also gated below; this is a second line)
    if (!clean) drawWatermark(ctx, config.canvasWidth, config.canvasHeight);
  };

  // Render one page to an off-screen canvas. Works from both the editor and the download
  // screen (the editor canvas is not mounted there, which broke PNG/JPG downloads).
  const renderPageToCanvas = (pageIdx, clean) => {
    const canvas = document.createElement('canvas');
    canvas.width = config.canvasWidth;
    canvas.height = config.canvasHeight;
    renderPageToContext(canvas.getContext('2d'), pageIdx, clean);
    return canvas;
  };

  const downloadDataUrl = (dataUrl, filename) => {
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
  };

  // Export current page as PNG
  const handleExportPNG = async () => {
    if (!(await requireExport(1))) return;
    trackExport('png', { page: currentPage + 1, totalPages });
    downloadDataUrl(renderPageToCanvas(currentPage, true).toDataURL('image/png'), `konspekt-page-${currentPage + 1}.png`);
  };

  // Export current page as JPG
  const handleExportJPG = async () => {
    if (!(await requireExport(1))) return;
    trackExport('jpg', { page: currentPage + 1, totalPages });
    downloadDataUrl(renderPageToCanvas(currentPage, true).toDataURL('image/jpeg', 0.95), `konspekt-page-${currentPage + 1}.jpg`);
  };

  // Export all pages as PDF
  const handleExportPDF = async () => {
    if (!(await requireExport(Math.max(1, totalPages)))) return;
    trackExport('pdf', { totalPages });
    try {
      const isLandscape = config.canvasWidth > config.canvasHeight;
      // jsPDF (+ html2canvas/purify) is ~400 KB — load it only when the user actually exports a PDF
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({
        orientation: isLandscape ? 'landscape' : 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = config.canvasWidth;
      exportCanvas.height = config.canvasHeight;
      const exportCtx = exportCanvas.getContext('2d');

      const count = Math.max(1, totalPages);

      for (let i = 0; i < count; i++) {
        if (i > 0) {
          doc.addPage('a4', isLandscape ? 'landscape' : 'portrait');
        }
        exportCtx.clearRect(0, 0, config.canvasWidth, config.canvasHeight);
        renderPageToContext(exportCtx, i, true);

        const imgData = exportCanvas.toDataURL('image/jpeg', 0.92);
        if (isLandscape) {
          doc.addImage(imgData, 'JPEG', 0, 0, 297, 210);
        } else {
          doc.addImage(imgData, 'JPEG', 0, 0, 210, 297);
        }
      }

      doc.save('konspekt.pdf');
    } catch (e) {
      console.error('PDF export error:', e);
      alert(lang === 'en' ? 'Error saving PDF: ' + e.message : 'Ошибка при сохранении PDF: ' + e.message);
    }
  };

  // Print current page
  const handlePrint = async () => {
    if (!(await requireExport(1))) return;
    trackExport('print', { page: currentPage + 1, totalPages });
    // The on-screen sheet always carries the watermark: print a clean copy instead
    const img = document.createElement('img');
    img.className = 'print-sheet';
    img.alt = '';
    img.src = renderPageToCanvas(currentPage, true).toDataURL('image/png');
    document.body.appendChild(img);
    document.body.classList.add('printing-sheet');
    const cleanup = () => {
      img.remove();
      document.body.classList.remove('printing-sheet');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    await new Promise((resolve) => (img.complete ? resolve() : (img.onload = resolve)));
    window.print();
  };

  // Reset all parameters
  const handleResetAll = () => {
    if (window.confirm(t.resetAllConfirm || 'Сбросить все настройки текста, полей, наклона и перспективы к исходным значениям?')) {
      storageRemove('konspekt_config');
      storageRemove('konspekt_text_blocks');
      const resetConfig = {
        ...DEFAULT_CONFIG,
        canvasWidth: loadedImageObj ? config.canvasWidth : DEFAULT_CONFIG.canvasWidth,
        canvasHeight: loadedImageObj ? config.canvasHeight : DEFAULT_CONFIG.canvasHeight,
        pageFormat: loadedImageObj ? config.pageFormat : DEFAULT_CONFIG.pageFormat,
        columnsCount: loadedImageObj ? config.columnsCount : DEFAULT_CONFIG.columnsCount,
      };
      setConfig(resetConfig);
      const initialBlocks = [createInitialBlock(null, resetConfig, lang)];
      setTextBlocks(initialBlocks);
      setActiveBlockId(initialBlocks[0].id);
      setText(initialBlocks[0].text);
      setCurrentPage(0);
    }
  };

  // Navigate to dedicated download page with tracking
  const handleGoToDownload = () => {
    trackExport('download_page_open', { totalPages });
    setCurrentView('download');
  };

  if (currentView === 'landing') {
    return (
      <>
        <Landing lang={lang} onStart={openEditor} onToggleLang={handleToggleLang} theme={theme} setTheme={setTheme} />
        <SeoIntro content={pageContent} demoteTitle />
      </>
    );
  }

  if (currentView === 'download') {
    return (
      <>
      <Suspense fallback={<div className="download-loading" aria-busy="true" />}>
      <DownloadPage
        isPremium={unlimited}
        onRequestUnlock={() => requirePremium('download')}
        credits={credits}
        trialAvailable={trialAvailable}
        isTrial={isTrial}
        onBackToEditor={() => setCurrentView('editor')}
        config={config}
        textBlocksWithLayout={textBlocksWithLayout}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
        totalLines={totalLines}
        loadedImage={loadedImageObj}
        onExportPNG={handleExportPNG}
        onExportJPG={handleExportJPG}
        onExportPDF={handleExportPDF}
        onPrint={handlePrint}
        theme={theme}
        setTheme={setTheme}
        lang={lang}
        onToggleLang={handleToggleLang}
        t={t}
      />
      </Suspense>
      <Paywall lang={lang} />
      </>
    );
  }

  return (
    <>
    <div className="app-container">
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={handleToggleSidebar}
        theme={theme}
        setTheme={setTheme}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
        showGuides={showGuides}
        setShowGuides={setShowGuides}
        onResetAll={handleResetAll}
        lang={lang}
        onToggleLang={handleToggleLang}
        t={t}
        onGoToDownload={handleGoToDownload}
        onOpenLanding={landing ? undefined : openLanding}
      />

      <main className="app-main" data-mobile-pane={mobilePane}>

        <Sidebar
          initialTab={landing?.openTab}
          isOpen={sidebarOpen}
          text={text}
          setText={handleUpdateText}
          config={config}
          setConfig={handleUpdateConfig}
          textBlocks={textBlocksWithLayout}
          activeBlockId={activeBlockId}
          onSelectBlock={handleSelectBlock}
          onAddBlock={handleAddBlock}
          onDeleteBlock={handleDeleteBlock}
          onDuplicateBlock={handleDuplicateBlock}
          onRenameBlock={handleRenameBlock}
          userPresets={userPresets}
          onSavePreset={handleSavePreset}
          onApplyPreset={handleApplyPreset}
          onDeletePreset={handleDeletePreset}
          onExportPreset={handleExportPreset}
          onImportPreset={handleImportPreset}
          userFonts={userFonts}
          onUploadFont={handleUploadFont}
          onRemoveUserFont={handleRemoveUserFont}
          customImage={customImage}
          onUploadPhoto={handleUploadPhoto}
          onRemovePhoto={handleRemovePhoto}
          onResetPhotoAdjustments={handleResetPhotoAdjustments}
          onSetPageFormat={handleSetPageFormat}
          onExportPNG={handleExportPNG}
          onExportJPG={handleExportJPG}
          onExportPDF={handleExportPDF}
          onPrint={handlePrint}
          onResetAll={handleResetAll}
          totalPages={totalPages}
          totalLines={totalLines}
          lang={lang}
          t={t}
          onGoToDownload={handleGoToDownload}
        />

        <NotebookCanvas
          watermark={PAYWALL_ENABLED}
          config={config}
          setConfig={handleUpdateConfig}
          textBlocks={textBlocksWithLayout}
          activeBlockId={activeBlockId}
          onSelectBlock={handleSelectBlock}
          onAddBlock={handleAddBlock}
          currentPage={currentPage}
          loadedImage={loadedImageObj}
          showGuides={showGuides}
          zoom={zoom}
          setZoom={setZoom}
          canvasRef={canvasRef}
          onUploadPhoto={handleUploadPhoto}
          onSetPageFormat={handleSetPageFormat}
          onResetAll={handleResetAll}
          lang={lang}
          t={t}
        />

        {/* Side advertising column — rendered only when an ad unit is configured */}
        {isAdSlotEnabled('editor-right-skyscraper') && (
          <div className="editor-side-ad-column">
            <AdBanner slotId="editor-right-skyscraper" format="vertical" lang={lang} t={t} />
          </div>
        )}
      </main>

      {/* Mobile bottom navigation: switch between settings and the sheet preview */}
      <nav className="mobile-tabbar" aria-label={lang === 'en' ? 'Editor sections' : 'Разделы редактора'}>
        <button
          className={`mobile-tab ${mobilePane === 'edit' ? 'active' : ''}`}
          onClick={() => setMobilePane('edit')}
          aria-pressed={mobilePane === 'edit'}
        >
          <SlidersHorizontal size={19} />
          <span>{lang === 'en' ? 'Settings' : 'Настройки'}</span>
        </button>
        <button
          className={`mobile-tab ${mobilePane === 'preview' ? 'active' : ''}`}
          onClick={() => setMobilePane('preview')}
          aria-pressed={mobilePane === 'preview'}
        >
          <NotebookPen size={19} />
          <span>{lang === 'en' ? 'Sheet' : 'Лист'}</span>
        </button>
        <button className="mobile-tab mobile-tab-cta" onClick={handleGoToDownload}>
          <Download size={19} />
          <span>{lang === 'en' ? 'Download' : 'Скачать'}</span>
        </button>
      </nav>
    </div>

    {/* Below the full-screen editor: H1, how-to and FAQ (reached by scrolling the page) */}
    <SeoIntro content={pageContent} />
    <Paywall lang={lang} />
    </>
  );
}
