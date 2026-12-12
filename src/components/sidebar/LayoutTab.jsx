import React from 'react';
import {
  RotateCcw,
  Move,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
} from 'lucide-react';

export default function LayoutTab({
  config,
  setConfig,
  onResetAll,
  lang,
  t,
  updateConfig,
}) {
  return (
      <div className="tab-pane">
        <div className="pane-header">
          <h3>{t.tabLayout || 'Поля и выравнивание'}</h3>
        </div>

        <div className="control-card">
          <div className="drag-hint-box">
            <Move size={16} />
            <span>
              <strong>{lang === 'en' ? 'Tip:' : 'Совет:'}</strong> {t.dragTextAdvice || 'Вы можете просто зажать и перетаскивать текст мышью прямо по листу тетради!'}
            </span>
          </div>

          {/* Text Alignment */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.textAlignLabel || 'Выравнивание текста'}</span>
              <span className="slider-val">
                {(!config.textAlign || config.textAlign === 'left') && (t.alignLeft || 'По левому краю')}
                {config.textAlign === 'center' && (t.alignCenter || 'По центру')}
                {config.textAlign === 'right' && (t.alignRight || 'По правому краю')}
                {config.textAlign === 'justify' && (t.alignJustify || 'По ширине')}
              </span>
            </div>
            <div className="segmented-control">
              <button
                className={`segment-btn ${(!config.textAlign || config.textAlign === 'left') ? 'active' : ''}`}
                onClick={() => updateConfig('textAlign', 'left')}
                title={t.alignLeft || 'По левому краю'}
              >
                <AlignLeft size={14} />
                <span>{lang === 'en' ? 'Left' : 'Влево'}</span>
              </button>
              <button
                className={`segment-btn ${config.textAlign === 'center' ? 'active' : ''}`}
                onClick={() => updateConfig('textAlign', 'center')}
                title={t.alignCenter || 'По центру'}
              >
                <AlignCenter size={14} />
                <span>{lang === 'en' ? 'Center' : 'Центр'}</span>
              </button>
              <button
                className={`segment-btn ${config.textAlign === 'right' ? 'active' : ''}`}
                onClick={() => updateConfig('textAlign', 'right')}
                title={t.alignRight || 'По правому краю'}
              >
                <AlignRight size={14} />
                <span>{lang === 'en' ? 'Right' : 'Вправо'}</span>
              </button>
              <button
                className={`segment-btn ${config.textAlign === 'justify' ? 'active' : ''}`}
                onClick={() => updateConfig('textAlign', 'justify')}
                title={t.alignJustify || 'По ширине'}
              >
                <AlignJustify size={14} />
                <span>{lang === 'en' ? 'Justify' : 'По ширине'}</span>
              </button>
            </div>
          </div>

          {/* Columns mode (1 or 2 pages) */}
          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.colsSpreadLabel || 'Колонки текста (Разворот)'}</span>
              <span className="slider-val">{config.columnsCount === 2 ? (lang === 'en' ? '2 pages' : '2 страницы') : (t.cols1Col || '1 колонка')}</span>
            </div>
            <div className="segmented-control">
              <button
                className={`segment-btn ${config.columnsCount !== 2 ? 'active' : ''}`}
                onClick={() => updateConfig('columnsCount', 1)}
              >
                {t.cols1Col || '1 колонка'}
              </button>
              <button
                className={`segment-btn ${config.columnsCount === 2 ? 'active' : ''}`}
                onClick={() => updateConfig('columnsCount', 2)}
              >
                {t.cols2Col || '📖 2 колонки (Разворот)'}
              </button>
            </div>
            <div className="quick-buttons-row" style={{ marginTop: '4px' }}>
              <button
                className="chip-btn"
                onClick={() => {
                  updateConfig('columnsCount', 1);
                  updateConfig('marginLeft', Math.round(config.canvasWidth * 0.06));
                  updateConfig('marginRight', Math.round(config.canvasWidth / 2 + 50));
                }}
                title={t.leftSheetTitle || 'Разместить текст только на левой странице'}
              >
                {t.leftSheetBtn || '◀ Левый лист'}
              </button>
              <button
                className="chip-btn"
                onClick={() => {
                  updateConfig('columnsCount', 2);
                  updateConfig('marginLeft', Math.round(config.canvasWidth * 0.06));
                  updateConfig('marginRight', Math.round(config.canvasWidth * 0.06));
                }}
                title={t.bothSheetsTitle || 'Текст на оба листа разворота'}
              >
                {t.bothSheetsBtn || 'Оба листа'}
              </button>
              <button
                className="chip-btn"
                onClick={() => {
                  updateConfig('columnsCount', 1);
                  updateConfig('marginLeft', Math.round(config.canvasWidth / 2 + 50));
                  updateConfig('marginRight', Math.round(config.canvasWidth * 0.06));
                }}
                title={t.rightSheetTitle || 'Разместить текст только на правой странице'}
              >
                {t.rightSheetBtn || 'Правый лист ▶'}
              </button>
            </div>
          </div>

          {config.columnsCount === 2 && (
            <div className="slider-row">
              <div className="slider-label-wrap">
                <span>{t.gutterLabel || 'Зазор между страницами (Корешок)'}</span>
                <span className="slider-val">{config.columnGap || 100} px</span>
              </div>
              <input
                type="range"
                min="30"
                max="250"
                step="5"
                value={config.columnGap || 100}
                onChange={(e) => updateConfig('columnGap', Number(e.target.value))}
              />
            </div>
          )}

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.marginLeftLabel || 'Отступ слева (X)'}</span>
              <span className="slider-val">{config.marginLeft} px</span>
            </div>
            <input
              type="range"
              min="10"
              max="600"
              step="5"
              value={config.marginLeft}
              onChange={(e) => updateConfig('marginLeft', Number(e.target.value))}
            />
            <div className="quick-buttons-row">
              <button
                className="chip-btn"
                onClick={() => updateConfig('marginLeft', 40)}
              >
                {t.marginLeftChip || 'К левому краю (40px)'}
              </button>
              <button
                className="chip-btn"
                onClick={() => updateConfig('marginLeft', 290)}
              >
                {t.marginSchoolChip || 'Школьные поля (290px)'}
              </button>
            </div>
          </div>

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.marginTopLabel || 'Отступ сверху (Margin Top)'}</span>
              <span className="slider-val">{config.marginTop} px</span>
            </div>
            <input
              type="range"
              min="50"
              max="400"
              step="5"
              value={config.marginTop}
              onChange={(e) => updateConfig('marginTop', Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.marginRightLabel || 'Отступ справа (Margin Right)'}</span>
              <span className="slider-val">{config.marginRight} px</span>
            </div>
            <input
              type="range"
              min="40"
              max="300"
              step="5"
              value={config.marginRight}
              onChange={(e) => updateConfig('marginRight', Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.marginBottomLabel || 'Отступ снизу (Margin Bottom)'}</span>
              <span className="slider-val">{config.marginBottom} px</span>
            </div>
            <input
              type="range"
              min="40"
              max="300"
              step="5"
              value={config.marginBottom}
              onChange={(e) => updateConfig('marginBottom', Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <div className="slider-label-wrap">
              <span>{t.paragraphIndentLabel || 'Красная строка (Абзацный отступ)'}</span>
              <span className="slider-val">{config.paragraphIndent} px</span>
            </div>
            <input
              type="range"
              min="0"
              max="150"
              step="5"
              value={config.paragraphIndent}
              onChange={(e) => updateConfig('paragraphIndent', Number(e.target.value))}
            />
          </div>
        </div>

        <div className="preset-buttons-box">
          <span className="preset-label">{t.quickMarginsLabel || 'Быстрые пресеты полей:'}</span>
          <div className="chip-row">
            <button
              className="chip-btn"
              onClick={() => {
                setConfig((c) => ({
                  ...c,
                  marginLeft: 290,
                  marginTop: 140,
                  marginRight: 90,
                  marginBottom: 100,
                  paragraphIndent: 0,
                }));
              }}
            >
              {t.marginsPresetSchool || 'Стандартная школьная тетрадь'}
            </button>
            <button
              className="chip-btn"
              onClick={() => {
                setConfig((c) => ({
                  ...c,
                  marginLeft: 120,
                  marginTop: 100,
                  marginRight: 100,
                  marginBottom: 100,
                  paragraphIndent: 0,
                }));
              }}
            >
              {t.marginsPresetNarrow || 'Узкие поля (А4)'}
            </button>
          </div>
        </div>

        {/* Reset All Settings Box */}
        <div className="sidebar-reset-box">
          <button
            className="secondary-btn w-full reset-all-btn"
            onClick={onResetAll}
            title={t.resetAllDefaultsTitle || 'Сбросить все настройки текста, полей и наклона к начальным'}
          >
            <RotateCcw size={16} />
            <span>{t.resetAllDefaults || 'Сбросить все настройки по умолчанию'}</span>
          </button>
        </div>
      </div>
  );
}
