import React from 'react';
import { usePremium } from '../../premium/context';
import PremiumBadge from '../../premium/PremiumBadge';
import {
  Upload,
  RotateCcw,
  Trash2,
} from 'lucide-react';

export default function PaperTab({
  lang,
  config,
  customImage,
  onRemovePhoto,
  onResetPhotoAdjustments,
  onSetPageFormat,
  t,
  paperPresets,
  photoInputRef,
  updateConfig,
  handlePhotoFile,
}) {
  const { isPremium, requirePremium } = usePremium();
  const pickPhoto = () => requirePremium('photo') && photoInputRef.current?.click();
  return (
      <div className="tab-pane">
        <div className="pane-header">
          <h3>{t.tabPaper || 'Фон и фото тетради'}</h3>
        </div>

        {/* Custom Photo Upload */}
        <div className="control-group upload-section">
          <label className="group-label">{t.uploadPhotoBtn || 'Своё фото тетради'}</label>
          <input
            type="file"
            ref={photoInputRef}
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handlePhotoFile}
          />

          {customImage ? (
            <div className="loaded-photo-card">
              <div className="photo-thumb-wrap">
                <img src={customImage} alt="Uploaded notebook" className="photo-thumb" />
                <span className="photo-badge">{t.photoYourActive || 'Ваше фото активно'}</span>
              </div>
              <div className="photo-actions">
                <button
                  className="secondary-btn"
                  onClick={pickPhoto}
                >
                  <Upload size={14} />
                  <span>{t.photoReplace || 'Заменить'}</span>
                </button>
                <button
                  className="danger-btn"
                  onClick={onRemovePhoto}
                  title={t.photoDeleteTitle || 'Удалить фото и вернуться к пресетам'}
                >
                  <Trash2 size={14} />
                  <span>{t.photoDelete || 'Удалить'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div
              className="dropzone-box"
              onClick={pickPhoto}
            >
              <Upload size={28} />
              <p className="drop-title">{t.photoDropTitle || 'Нажмите или перетащите фото сюда'}</p>
              <p className="drop-sub">{t.photoDropSub || 'JPG, PNG, WebP (фото настоящего тетрадного листа)'}</p>
              {!isPremium && <PremiumBadge lang={lang} />}
            </div>
          )}
        </div>

        {/* Page Format (1 sheet vs 2-page spread) */}
        <div className="control-group">
          <label className="group-label">{t.photoFormatTitle || 'Формат тетради'}</label>
          <div className="segmented-control">
            <button
              className={`segment-btn ${config.pageFormat === 'portrait' ? 'active' : ''}`}
              onClick={() => onSetPageFormat && onSetPageFormat('portrait')}
              title={t.photoFormat1SheetTitle || 'Один вертикальный лист (1400×1980)'}
            >
              {t.photoFormat1Sheet || '📄 1 лист'}
            </button>
            <button
              className={`segment-btn ${config.pageFormat === 'spread' ? 'active' : ''}`}
              onClick={() => onSetPageFormat && onSetPageFormat('spread')}
              title={t.photoFormatSpreadTitle || 'Разворот на 2 страницы (2400×1600)'}
            >
              {t.photoFormatSpread || '📖 2 листа (Разворот)'}
            </button>
            {customImage && (
              <button
                className={`segment-btn ${config.pageFormat === 'auto' ? 'active' : ''}`}
                onClick={() => onSetPageFormat && onSetPageFormat('auto')}
                title={t.photoFormatAutoTitle || 'Адаптировать холст под пропорции загруженного фото без обрезки'}
              >
                {t.photoFormatAuto || '📷 По фото (100%)'}
              </button>
            )}
          </div>
        </div>

        {/* Photo Fit Mode (for uploaded photo) */}
        {customImage && (
          <div className="control-group">
            <div className="group-title-row">
              <label className="group-label">{t.photoFitLabel || 'Отображение фото'}</label>
              <button
                className="tiny-link-btn"
                onClick={() => onSetPageFormat && onSetPageFormat('auto')}
              >
                {t.photoFitCanvasBtn || 'Подогнать холст под фото'}
              </button>
            </div>
            <div className="segmented-control">
              <button
                className={`segment-btn ${config.photoFit === 'contain' ? 'active' : ''}`}
                onClick={() => updateConfig('photoFit', 'contain')}
                title={t.photoFitContainTitle || 'Вписать фото полностью — ни один край не будет обрезан'}
              >
                {t.photoFitContain || 'Вписать целиком (100% без обрезки)'}
              </button>
              <button
                className={`segment-btn ${config.photoFit === 'cover' ? 'active' : ''}`}
                onClick={() => updateConfig('photoFit', 'cover')}
                title={t.photoFitCoverTitle || 'Заполнить холст целиком'}
              >
                {t.photoFitCover || 'Заполнить холст (Cover)'}
              </button>
            </div>
          </div>
        )}

        {/* Paper Presets (Active if no custom photo or as reference) */}
        {!customImage && (
          <div className="control-group">
            <label className="group-label">
              {t.builtinSheetsLabel ? t.builtinSheetsLabel.replace('{count}', paperPresets.length) : `Встроенные тетрадные листы (${paperPresets.length})`}
            </label>
            <div className="preset-grid">
              {paperPresets.map((preset) => (
                <button
                  key={preset.id}
                  className={`preset-card ${config.preset === preset.id ? 'active' : ''}`}
                  onClick={() => updateConfig('preset', preset.id)}
                  title={preset.desc || preset.name}
                >
                  <span className="preset-name">{preset.name}</span>
                  {preset.desc && <span className="preset-desc-hint">{preset.desc}</span>}
                </button>
              ))}
            </div>

            <div className="toggle-row" style={{ marginTop: '12px' }}>
              <label className="toggle-label">{t.marginLineLabel || 'Красная линия полей'}</label>
              <input
                type="checkbox"
                className="toggle-checkbox"
                checked={config.showMarginLine}
                onChange={(e) => updateConfig('showMarginLine', e.target.checked)}
              />
            </div>
          </div>
        )}

        {/* Photo & Paper Adjustments */}
        <div className="control-card">
          <div className="group-title-row">
            <label className="group-label">
              {customImage ? (t.adjustmentsPhotoLabel || 'Регулировка фото тетради') : (t.adjustmentsLabel || 'Коррекция бумажного фона')}
            </label>
            <button
              className="tiny-link-btn"
              onClick={onResetPhotoAdjustments}
            >
              <RotateCcw size={12} /> {t.resetBtnSmall || 'Сбросить'}
            </button>
          </div>

          {/* Brightness */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.photoBrightnessLabel || 'Яркость (отбеливание)'}</span>
              <span className="slider-val">{config.photoBrightness}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="180"
              step="1"
              value={config.photoBrightness}
              onChange={(e) => updateConfig('photoBrightness', Number(e.target.value))}
            />
          </div>

          {/* Contrast */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.photoContrastLabel || 'Контраст'}</span>
              <span className="slider-val">{config.photoContrast}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="180"
              step="1"
              value={config.photoContrast}
              onChange={(e) => updateConfig('photoContrast', Number(e.target.value))}
            />
          </div>

          {/* Saturation */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.photoSaturationLabel || 'Насыщенность'}</span>
              <span className="slider-val">{config.photoSaturation}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              step="5"
              value={config.photoSaturation}
              onChange={(e) => updateConfig('photoSaturation', Number(e.target.value))}
            />
          </div>

          {/* Rotation */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.photoRotationLabel || 'Поворот фото (выравнивание)'}</span>
              <span className="slider-val">{config.photoRotation}°</span>
            </div>
            <input
              type="range"
              min="-180"
              max="180"
              step="1"
              value={config.photoRotation}
              onChange={(e) => updateConfig('photoRotation', Number(e.target.value))}
            />
            <div className="quick-buttons-row">
              <button
                className="chip-btn"
                onClick={() => updateConfig('photoRotation', ((config.photoRotation - 90 + 180) % 360) - 180)}
              >
                -90°
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('photoRotation', 0)}
              >
                0°
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('photoRotation', ((config.photoRotation + 90 + 180) % 360) - 180)}
              >
                +90°
              </button>
            </div>
          </div>

          {/* Scale / Zoom */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.photoScaleLabel || 'Масштаб фото (Зум)'}</span>
              <span className="slider-val">{Math.round(config.photoScale * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.5"
              step="0.05"
              value={config.photoScale}
              onChange={(e) => updateConfig('photoScale', Number(e.target.value))}
            />
          </div>

          {/* Pan X and Y */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.photoOffsetXLabel || 'Смещение по горизонтали (X)'}</span>
              <span className="slider-val">{config.photoOffsetX} px</span>
            </div>
            <input
              type="range"
              min="-400"
              max="400"
              step="5"
              value={config.photoOffsetX}
              onChange={(e) => updateConfig('photoOffsetX', Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.photoOffsetYLabel || 'Смещение по вертикали (Y)'}</span>
              <span className="slider-val">{config.photoOffsetY} px</span>
            </div>
            <input
              type="range"
              min="-500"
              max="500"
              step="5"
              value={config.photoOffsetY}
              onChange={(e) => updateConfig('photoOffsetY', Number(e.target.value))}
            />
          </div>
        </div>
      </div>
  );
}
