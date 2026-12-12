import React from 'react';
import {
  Download,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

export default function ExportTab({
  onGoToDownload,
  t,
}) {
  return (
      <div className="tab-pane">
        <div className="pane-header">
          <h3>{t.exportSectionTitle || 'Экспорт и сохранение'}</h3>
        </div>

        <div className="sidebar-download-nav-card">
          <div className="download-nav-badge">
            <Sparkles size={14} />
            <span>{t.dedicatedDownloadBadge || 'Новая страница скачивания'}</span>
          </div>
          <h4 className="download-nav-title">{t.downloadPageTitle || 'Страница скачивания конспекта'}</h4>
          <p className="download-nav-desc">
            {t.sidebarDownloadPageNotice || 'Скачивание PDF, изображений PNG/JPG и печать перенесены на отдельную страницу с полноэкранным просмотром и выбором качества.'}
          </p>

          <button
            className="sidebar-go-to-download-btn"
            onClick={onGoToDownload}
            title={t.goToDownloadPageTitle || 'Перейти на страницу скачивания готового конспекта'}
          >
            <Download size={18} />
            <span>{t.goToDownloadPage || 'Перейти к скачиванию'}</span>
            <ChevronRight size={18} />
          </button>

          <div className="sidebar-download-features">
            <div className="feature-item">✓ {t.summaryBadgeFree || '100% Бесплатно без водяных знаков'}</div>
            <div className="feature-item">✓ {t.exportPdfBadge || 'Многостраничный PDF'}</div>
            <div className="feature-item">✓ {t.exportPngBadge || 'HD PNG и JPG'}</div>
          </div>
        </div>
      </div>
  );
}
