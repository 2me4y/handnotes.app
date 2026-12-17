import React from 'react';
import {
  Sun,
  Moon,
  Download,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  PanelLeftClose,
  PanelLeftOpen,
  Gift,
  Sparkles,
  Snowflake,
} from 'lucide-react';
import { setSnow, snowSeason, useSnow } from './Snowfall';
import { usePremium } from '../premium/context';
import { TRIAL_PAGES } from '../premium/config';

export function BrandMark({ size = 30 }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4" y="3" width="19" height="26" rx="4" className="brand-mark-sheet" />
      <path d="M9 10h9M9 15h9M9 20h5" className="brand-mark-lines" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20.5 22.5l7-7a2.1 2.1 0 0 0-3-3l-7 7-.9 3.9 3.9-.9z" className="brand-mark-pen" />
    </svg>
  );
}

/** Free pages left, or a "remove watermark" button; nothing for paying users. */
export function PlanChip({ lang = 'ru' }) {
  const { enabled, unlimited, credits, isTrial, trialAvailable, openPaywall } = usePremium();
  if (!enabled || unlimited) return null;
  if (trialAvailable || (isTrial && credits > 0)) {
    const n = trialAvailable ? TRIAL_PAGES : credits;
    const label = lang === 'en' ? `${n} free pages` : `Бесплатно: ${n} ${n === 1 ? 'страница' : n < 5 ? 'страницы' : 'страниц'}`;
    return (
      <span className="plan-chip plan-chip-trial" title={lang === 'en' ? 'Pages you can download without the watermark' : 'Столько страниц можно скачать без водяного знака'}>
        <Gift size={14} aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (credits > 0) return null;
  return (
    <button className="plan-chip plan-chip-upgrade" onClick={() => openPaywall('download')}>
      <Sparkles size={14} aria-hidden="true" />
      <span>{lang === 'en' ? 'Remove watermark' : 'Убрать водяной знак'}</span>
    </button>
  );
}

export function SnowToggle({ lang = 'ru' }) {
  const on = useSnow();
  if (!snowSeason()) return null;
  const label = on ? (lang === 'en' ? 'Turn off snow' : 'Выключить снег') : lang === 'en' ? 'Turn on snow' : 'Включить снег';
  return (
    <button className={`icon-btn snow-toggle ${on ? 'active' : ''}`} onClick={() => setSnow(!on)} title={label} aria-label={label} aria-pressed={on}>
      <Snowflake size={17} />
    </button>
  );
}

export default function Header({
  sidebarOpen,
  onToggleSidebar,
  theme,
  setTheme,
  currentPage,
  setCurrentPage,
  totalPages,
  showGuides,
  setShowGuides,
  onGoToDownload,
  onOpenLanding,
  onResetAll,
  lang = 'ru',
  onToggleLang,
  t = {},
}) {
  const pages = Math.max(1, totalPages);
  const sidebarLabel = sidebarOpen
    ? t.sidebarToggleTitleHide || 'Скрыть панель настроек (Ctrl+B)'
    : t.sidebarToggleTitleShow || 'Показать панель настроек (Ctrl+B)';

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          className={`icon-btn header-sidebar-toggle ${sidebarOpen ? 'active' : ''}`}
          onClick={onToggleSidebar}
          title={sidebarLabel}
          aria-label={sidebarLabel}
          aria-pressed={sidebarOpen}
        >
          {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
        </button>

        <a
          className="brand"
          href={lang === 'en' ? '/en/' : '/'}
          onClick={(e) => {
            if (!onOpenLanding) return;
            e.preventDefault();
            onOpenLanding();
          }}
          title={lang === 'en' ? 'handnotes.app — handwritten notes generator' : 'handnotes.app — генератор рукописных конспектов'}
        >
          <BrandMark />
          <span className="brand-title">
            {t.brandTitle || 'handnotes'}
            <span className="brand-domain">{t.brandDomain || '.app'}</span>
          </span>
        </a>
        <PlanChip lang={lang} />
      </div>

      <nav className="page-nav" aria-label={lang === 'en' ? 'Pages' : 'Страницы'}>
        <button
          className="nav-btn"
          disabled={currentPage <= 0}
          onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
          title={t.prevPage || 'Предыдущая страница'}
          aria-label={t.prevPage || 'Предыдущая страница'}
        >
          <ChevronLeft size={16} />
        </button>
        <span className="page-indicator" aria-live="polite">
          <span className="page-indicator-word">{lang === 'en' ? 'Page ' : 'Стр. '}</span>
          <strong>{currentPage + 1}</strong>
          <span className="page-indicator-sep"> / </span>
          {pages}
        </span>
        <button
          className="nav-btn"
          disabled={currentPage >= pages - 1}
          onClick={() => setCurrentPage((p) => Math.min(pages - 1, p + 1))}
          title={t.nextPage || 'Следующая страница'}
          aria-label={t.nextPage || 'Следующая страница'}
        >
          <ChevronRight size={16} />
        </button>
      </nav>

      <div className="header-right">
        <button
          className={`header-action-btn header-guides-btn ${showGuides ? 'active' : ''}`}
          onClick={() => setShowGuides(!showGuides)}
          title={showGuides ? t.guidesHide || 'Скрыть разметку' : t.guidesShow || 'Показать направляющие линии'}
          aria-pressed={showGuides}
        >
          {showGuides ? <Eye size={16} /> : <EyeOff size={16} />}
          <span className="btn-label">{t.guidesBtn || 'Разметка'}</span>
        </button>

        <button
          className="header-action-btn header-lang-btn"
          onClick={onToggleLang}
          title={t.langToggleTitle || 'Switch language / Переключить язык'}
          aria-label={lang === 'en' ? 'EN: switch to Russian' : 'RU: переключить на английский'}
        >
          <span className="lang-code">{lang === 'en' ? 'EN' : 'RU'}</span>
        </button>

        <button
          className="icon-btn header-reset-btn"
          onClick={onResetAll}
          title={t.resetTitle || 'Сбросить все настройки к начальным значениям'}
          aria-label={t.resetBtn || 'Сброс'}
        >
          <RotateCcw size={17} />
        </button>

        <SnowToggle lang={lang} />

        <button
          className="icon-btn theme-toggle"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          title={theme === 'dark' ? t.themeLight || 'Светлая тема' : t.themeDark || 'Тёмная тема'}
          aria-label={theme === 'dark' ? t.themeLight || 'Светлая тема' : t.themeDark || 'Тёмная тема'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <button
          className="cta-btn header-download-btn"
          onClick={onGoToDownload}
          title={t.goToDownloadPageTitle || 'Скачать конспект в PDF или как изображения'}
        >
          <Download size={16} />
          <span className="btn-label">{t.goToDownloadPage || 'Скачать конспект'}</span>
        </button>
      </div>
    </header>
  );
}
