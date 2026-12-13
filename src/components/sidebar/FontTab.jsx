import React, { useEffect } from 'react';
import { loadAllHandwritingFonts } from '../../utils/fontLoader';
import { usePremium } from '../../premium/context';
import PremiumBadge from '../../premium/PremiumBadge';
import {
  RotateCcw,
  Sparkles,
  Check,
  Trash2,
  FolderUp,
  Maximize2,
} from 'lucide-react';
import { DEFAULT_FONTS, INK_COLORS } from '../../utils/constants';

export default function FontTab({
  lang,
  config,
  userFonts,
  onRemoveUserFont,
  t,
  fontInputRef,
  updateConfig,
  handleFontFile,
}) {
  const { isPremium, requirePremium } = usePremium();
  // The picker shows every font in its own typeface, so fetch them all when it opens
  useEffect(() => {
    loadAllHandwritingFonts();
  }, []);

  return (
      <div className="tab-pane">
        <div className="pane-header">
          <h3>{t.tabFont || 'Почерк и шрифт'}</h3>
        </div>

        {/* Upload Custom Font */}
        <div className="control-group custom-font-box">
          <div className="group-title-row">
            <label className="group-label">{t.customFontTitle || 'Свой рукописный шрифт'}</label>
            {isPremium ? (
              <span className="badge-small">{t.customFontFormats || '.ttf, .otf, .woff'}</span>
            ) : (
              <PremiumBadge lang={lang} />
            )}
          </div>
          <input
            type="file"
            ref={fontInputRef}
            accept=".ttf,.otf,.woff,.woff2"
            style={{ display: 'none' }}
            onChange={handleFontFile}
          />
          <button
            className="upload-box-btn"
            onClick={() => requirePremium('font') && fontInputRef.current?.click()}
          >
            <FolderUp size={18} />
            <span>{t.uploadFontFromPc || 'Загрузить свой шрифт с компьютера'}</span>
          </button>

          {userFonts.length > 0 && (
            <div className="user-fonts-list">
              {userFonts.map((uf) => (
                <div
                  key={uf.id}
                  className={`user-font-item ${
                    config.fontFamily === uf.id ? 'selected' : ''
                  }`}
                  onClick={() => updateConfig('fontFamily', uf.id)}
                >
                  <span
                    className="user-font-name"
                    style={{ fontFamily: uf.id }}
                  >
                    {uf.name} ({t.loadedFontTag || 'Загружен'})
                  </span>
                  <button
                    className="delete-font-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveUserFont(uf.id);
                    }}
                    title={t.deleteFontTitle || 'Удалить шрифт'}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Built-in Fonts */}
        <div className="control-group">
          <label className="group-label">{t.baseFontsTitle || 'Базовые рукописные шрифты'}</label>
          <div className="font-grid">
            {DEFAULT_FONTS.map((f) => (
              <div
                key={f.id}
                className={`font-card ${
                  config.fontFamily === f.id ? 'active' : ''
                }`}
                onClick={() => updateConfig('fontFamily', f.id)}
              >
                <span
                  className="font-preview"
                  style={{ fontFamily: f.id }}
                >
                  {t.fontPreviewSample || 'Конспект лекции'}
                </span>
                <span className="font-title">{f.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sliders: Size, Slant, LineHeight, LetterSpacing */}
        <div className="control-card">
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.fontSizeLabel || 'Размер шрифта'}</span>
              <span className="slider-val">{config.fontSize} px</span>
            </div>
            <input
              type="range"
              min="20"
              max="70"
              step="1"
              value={config.fontSize}
              onChange={(e) => updateConfig('fontSize', Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.slantAngleLabel || 'Наклон почерка'}</span>
              <span className="slider-val">
                {config.slantAngle > 0 ? `+${config.slantAngle}°` : `${config.slantAngle}°`}
              </span>
            </div>
            <input
              type="range"
              min="-25"
              max="35"
              step="1"
              value={config.slantAngle}
              onChange={(e) => updateConfig('slantAngle', Number(e.target.value))}
            />
            <div className="slider-hints">
              <span>{t.slantLeft || '← Влево'}</span>
              <button
                className="tiny-link-btn"
                onClick={() => updateConfig('slantAngle', 0)}
              >
                {t.slantStraight || 'Прямо (0°)'}
              </button>
              <span>{t.slantRight || 'Вправо →'}</span>
            </div>
          </div>

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.lineHeightLabel || 'Межстрочный интервал'}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="number"
                  min="15"
                  max="200"
                  value={config.lineHeight}
                  onChange={(e) => updateConfig('lineHeight', Math.max(15, Number(e.target.value) || 20))}
                  style={{
                    width: '54px',
                    padding: '2px 4px',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '4px',
                    color: 'inherit',
                    fontSize: '13px',
                    textAlign: 'right'
                  }}
                />
                <span className="slider-val" style={{ margin: 0 }}>px</span>
              </div>
            </div>
            <input
              type="range"
              min="20"
              max="120"
              step="1"
              value={config.lineHeight}
              onChange={(e) => updateConfig('lineHeight', Number(e.target.value))}
            />
            <div className="quick-buttons-row">
              <button
                className="chip-btn"
                onClick={() => updateConfig('lineHeight', 20)}
              >
                {t.quick20Dense || '20 px (Мин)'}
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('lineHeight', 35)}
              >
                {t.quick35Cell || '35 px (1 кл.)'}
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('lineHeight', 70)}
              >
                {t.quick70Cell || '70 px (2 кл.)'}
              </button>
            </div>
            <span className="slider-subtext">
              {t.lineHeightHint || 'Совет: 20 px — плотные строки, 35 px — 1 клетка, 70 px — 2 клетки'}
            </span>
          </div>

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.letterSpacingLabel || 'Межбуквенный интервал'}</span>
              <span className="slider-val">{config.letterSpacing} px</span>
            </div>
            <input
              type="range"
              min="-1"
              max="8"
              step="0.5"
              value={config.letterSpacing}
              onChange={(e) => updateConfig('letterSpacing', Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.fontWeightLabel || 'Толщина ручки / Жирность'}</span>
              <span className="slider-val">{config.fontWeight}</span>
            </div>
            <div className="segmented-control">
              <button
                className={`segment-btn ${config.fontWeight === '400' ? 'active' : ''}`}
                onClick={() => updateConfig('fontWeight', '400')}
              >
                {t.weightNormal || 'Обычная'}
              </button>
              <button
                className={`segment-btn ${config.fontWeight === '500' ? 'active' : ''}`}
                onClick={() => updateConfig('fontWeight', '500')}
              >
                {t.weightMedium || 'Средняя'}
              </button>
              <button
                className={`segment-btn ${config.fontWeight === '700' ? 'active' : ''}`}
                onClick={() => updateConfig('fontWeight', '700')}
              >
                {t.weightBold || 'Жирная'}
              </button>
            </div>
          </div>
        </div>

        {/* 3D Perspective & Spatial Tilt (Трапеция и поворот для фото под углом) */}
        <div className="control-card highlight-card">
          <div className="group-title-row">
            <label className="group-label with-icon">
              <Maximize2 size={15} /> {t.perspTrapezoidTitle || '3D Перспектива и ракурс (Трапеция)'}
            </label>
            {(config.perspectiveY !== 0 || config.perspectiveX !== 0 || config.textRotation !== 0 || config.lineSlope !== 0) && (
              <button
                className="tiny-link-btn"
                onClick={() => {
                  updateConfig('perspectiveY', 0);
                  updateConfig('perspectiveX', 0);
                  updateConfig('textRotation', 0);
                  updateConfig('lineSlope', 0);
                }}
              >
                <RotateCcw size={12} /> {t.reset3dBtn || 'Сбросить 3D'}
              </button>
            )}
          </div>

          {/* Perspective Y: Trapezoid top narrower / bottom wider */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.perspTrapezoidLabel || 'Трапеция (Верх уже / Низ шире)'}</span>
              <span className="slider-val">
                {config.perspectiveY > 0 ? `+${config.perspectiveY}%` : `${config.perspectiveY || 0}%`}
              </span>
            </div>
            <input
              type="range"
              min="-60"
              max="60"
              step="2"
              value={config.perspectiveY || 0}
              onChange={(e) => updateConfig('perspectiveY', Number(e.target.value))}
            />
            <span className="slider-subtext">
              {t.perspTrapezoidHint || 'Верх текста сужается, а низ расширяется для соответствия фото тетради на столе'}
            </span>
            <div className="quick-buttons-row">
              <button
                className="chip-btn"
                onClick={() => updateConfig('perspectiveY', 0)}
              >
                {t.perspStraight || 'Прямо (0%)'}
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('perspectiveY', 20)}
              >
                {t.perspModerate || 'Умеренный (+20%)'}
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('perspectiveY', 35)}
              >
                {t.perspDesk || 'Стол (+35%)'}
              </button>
            </div>
          </div>

          {/* Text Block Rotation */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.textRotationLabel || 'Поворот текста (по строкам фото)'}</span>
              <span className="slider-val">
                {config.textRotation > 0 ? `+${config.textRotation}°` : `${config.textRotation || 0}°`}
              </span>
            </div>
            <input
              type="range"
              min="-45"
              max="45"
              step="1"
              value={config.textRotation || 0}
              onChange={(e) => updateConfig('textRotation', Number(e.target.value))}
            />
            <div className="quick-buttons-row">
              <button
                className="chip-btn"
                onClick={() => updateConfig('textRotation', -3)}
              >
                -3°
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('textRotation', 0)}
              >
                0°
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('textRotation', 3)}
              >
                +3°
              </button>
            </div>
          </div>

          {/* Line Slope / Skew Y */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.lineSlopeLabel || 'Наклон строк вверх / вниз'}</span>
              <span className="slider-val">{config.lineSlope || 0}°</span>
            </div>
            <input
              type="range"
              min="-15"
              max="15"
              step="0.5"
              value={config.lineSlope || 0}
              onChange={(e) => updateConfig('lineSlope', Number(e.target.value))}
            />
          </div>

          {/* Perspective X: side view */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.perspSideLabel || 'Боковая перспектива (Сдвиг)'}</span>
              <span className="slider-val">{config.perspectiveX || 0}%</span>
            </div>
            <input
              type="range"
              min="-40"
              max="40"
              step="2"
              value={config.perspectiveX || 0}
              onChange={(e) => updateConfig('perspectiveX', Number(e.target.value))}
            />
          </div>
        </div>

        {/* Sheet Curvature & Bulge (Бугорки, овал и прогиб строк) */}
        <div className="control-card highlight-card">
          <div className="group-title-row">
            <label className="group-label with-icon">
              <span>🌊</span> {t.curvatureSectionTitle || 'Искривление листа и бугорки (Неровная бумага)'}
            </label>
            {(config.pageBulge !== 0 || config.bulgeCenterX !== 0 || config.ovalCurvature !== 0) && (
              <button
                className="tiny-link-btn"
                onClick={() => {
                  updateConfig('pageBulge', 0);
                  updateConfig('bulgeCenterX', 0);
                  updateConfig('ovalCurvature', 0);
                }}
              >
                <RotateCcw size={12} /> {t.flattenBtn || 'Выпрямить'}
              </button>
            )}
          </div>

          {/* Page Bulge: vertical arc */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.curvatureArcLabel || 'Бугорок / Прогиб строк (Дуга)'}</span>
              <span className="slider-val">
                {config.pageBulge > 0 ? `+${config.pageBulge} px` : `${config.pageBulge || 0} px`}
              </span>
            </div>
            <input
              type="range"
              min="-80"
              max="80"
              step="2"
              value={config.pageBulge || 0}
              onChange={(e) => updateConfig('pageBulge', Number(e.target.value))}
            />
            <span className="slider-subtext">
              {t.curvatureArcHint || 'Выгибает строки дугой: вверх (бугорок на столе) или вниз (прогиб листа)'}
            </span>
            <div className="quick-buttons-row">
              <button
                className="chip-btn"
                onClick={() => updateConfig('pageBulge', 0)}
              >
                {t.curvatureStraight || 'Прямо (0)'}
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('pageBulge', 20)}
              >
                {t.curvatureBulge20 || 'Бугорок (+20px)'}
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('pageBulge', 35)}
              >
                {t.curvatureBulge35 || 'Выпуклый (+35px)'}
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('pageBulge', -20)}
              >
                {t.curvatureSag20 || 'Прогиб (-20px)'}
              </button>
            </div>
          </div>

          {/* Bulge Apex Shift: Notebook spine */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.bulgeApexLabel || 'Смещение вершины изгиба (Корешок)'}</span>
              <span className="slider-val">{config.bulgeCenterX || 0}%</span>
            </div>
            <input
              type="range"
              min="-50"
              max="50"
              step="2"
              value={config.bulgeCenterX || 0}
              onChange={(e) => updateConfig('bulgeCenterX', Number(e.target.value))}
            />
            <div className="quick-buttons-row">
              <button
                className="chip-btn"
                onClick={() => updateConfig('bulgeCenterX', -30)}
              >
                {t.spineLeft || '← Корешок слева (-30%)'}
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('bulgeCenterX', 0)}
              >
                {t.spineCenter || 'Центр (0%)'}
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('bulgeCenterX', 30)}
              >
                {t.spineRight || 'Справа (+30%) →'}
              </button>
            </div>
          </div>

          {/* Oval Curvature (Barrel distortion) */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.ovalBarrelLabel || 'Овал страницы (Бочка)'}</span>
              <span className="slider-val">{config.ovalCurvature || 0}%</span>
            </div>
            <input
              type="range"
              min="-50"
              max="50"
              step="2"
              value={config.ovalCurvature || 0}
              onChange={(e) => updateConfig('ovalCurvature', Number(e.target.value))}
            />
            <span className="slider-subtext">
              {t.ovalBarrelHint || 'Широкие строки в середине страницы и сужение к краям (овальный контур)'}
            </span>
          </div>
        </div>

        {/* Ink color & realism */}
        <div className="control-card">
          <label className="group-label">{t.inkColorLabel || 'Цвет чернил ручки'}</label>
          <div className="color-palette">
            {INK_COLORS.map((col) => (
              <button
                key={col.id}
                className={`color-chip ${config.inkColor === col.value ? 'selected' : ''}`}
                style={{ backgroundColor: col.value }}
                onClick={() => updateConfig('inkColor', col.value)}
                title={col.name}
              >
                {config.inkColor === col.value && <Check size={14} color="#fff" />}
              </button>
            ))}
            <label className="custom-color-picker" title={t.customColorPicker || 'Выбрать свой цвет'}>
              <input
                type="color"
                value={config.inkColor}
                onChange={(e) => updateConfig('inkColor', e.target.value)}
              />
              <span>🎨</span>
            </label>
          </div>

          <div className="slider-row" style={{ marginTop: '16px' }}>
            <div className="slider-label-wrap">
              <span>{t.inkOpacityLabel2 || 'Плотность нажима чернил'}</span>
              <span className="slider-val">{Math.round(config.inkOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.0"
              step="0.02"
              value={config.inkOpacity}
              onChange={(e) => updateConfig('inkOpacity', Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span className="with-icon">
                <Sparkles size={16} className="sparkle-icon" /> {t.jitterTitle || 'Живой почерк (неровности)'}
              </span>
              <span className="slider-val">{Math.round(config.jitterIntensity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1.0"
              step="0.05"
              value={config.jitterIntensity}
              onChange={(e) => updateConfig('jitterIntensity', Number(e.target.value))}
            />
            <span className="slider-subtext">
              {t.jitterHint || 'Имитирует дрожание руки, живую вариацию угла букв и высоты строк'}
            </span>
          </div>
        </div>
      </div>
  );
}
