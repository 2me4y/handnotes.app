import React from 'react';
import {
  Download,
  Check,
  Trash2,
  FolderUp,
  Bookmark,
  Save,
} from 'lucide-react';

export default function PresetsTab({
  userPresets,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
  onExportPreset,
  onImportPreset,
  lang,
  t,
  builtinPresets,
  newPresetName,
  setNewPresetName,
  presetSaveSuccess,
  setPresetSaveSuccess,
  appliedPresetId,
  setAppliedPresetId,
  appliedMode,
  setAppliedMode,
  selectedCategory,
  setSelectedCategory,
  presetFileInputRef,
}) {
  return (
      <div className="tab-pane">
        <div className="pane-header">
          <h3>{t.tabPresets || 'Пресеты настроек'}</h3>
        </div>

        {/* 1. Save Current Preset */}
        <div className="control-card save-preset-card">
          <label className="group-label">{t.saveCurrentAsPresetTitle || 'Сохранить текущие настройки как пресет'}</label>
          <p className="slider-subtext" style={{ marginBottom: '12px' }}>
            {t.savePresetExpl || 'Сохраните текущий шрифт, межстрочный интервал, цвет чернил, поля и 3D-наклон. В будущем вы сможете применить этот стиль в 1 клик!'}
          </p>

          <div className="save-preset-form">
            <input
              type="text"
              className="preset-name-input"
              placeholder={t.savePresetInputPlaceholder || 'Название пресета (например: Мой конспект)...'}
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newPresetName.trim()) {
                  onSavePreset?.(newPresetName.trim());
                  setNewPresetName('');
                  setPresetSaveSuccess(true);
                  setTimeout(() => setPresetSaveSuccess(false), 2500);
                }
              }}
            />
            <button
              className="primary-btn save-preset-btn"
              onClick={() => {
                if (newPresetName.trim()) {
                  onSavePreset?.(newPresetName.trim());
                  setNewPresetName('');
                  setPresetSaveSuccess(true);
                  setTimeout(() => setPresetSaveSuccess(false), 2500);
                } else {
                  alert(t.pleaseEnterPresetName || 'Пожалуйста, введите название пресета');
                }
              }}
            >
              <Save size={15} />
              <span>{t.savePresetBtn || 'Сохранить пресет'}</span>
            </button>
          </div>

          {presetSaveSuccess && (
            <div className="preset-save-toast">
              <Check size={15} />
              <span>{t.presetSavedToast || 'Пресет успешно сохранён! Теперь он доступен в списке ниже.'}</span>
            </div>
          )}
        </div>

        {/* 2. User Saved Presets List */}
        <div className="control-card">
          <div className="slider-label-wrap" style={{ marginBottom: '10px' }}>
            <span className="group-label" style={{ margin: 0 }}>
              {t.mySavedPresets ? t.mySavedPresets.replace('{count}', userPresets?.length || 0) : `Мои сохранённые пресеты (${userPresets?.length || 0})`}
            </span>
            <div>
              <input
                type="file"
                ref={presetFileInputRef}
                accept=".json"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && onImportPreset) {
                    onImportPreset(file);
                    e.target.value = '';
                  }
                }}
              />
              <button
                className="tiny-link-btn"
                onClick={() => presetFileInputRef.current?.click()}
                title="JSON import"
              >
                <FolderUp size={13} />
                <span>{t.importJsonBtn || 'Импорт .json'}</span>
              </button>
            </div>
          </div>

          {(!userPresets || userPresets.length === 0) ? (
            <div className="empty-presets-box">
              <Bookmark size={26} className="empty-icon" />
              <p className="empty-title">{t.noPresetsTitle || 'У вас пока нет сохранённых пресетов'}</p>
              <p className="empty-sub">
                {t.noPresetsSub || 'Настройте стиль листа и нажмите «Сохранить пресет» выше!'}
              </p>
            </div>
          ) : (
            <div className="presets-list">
              {userPresets.map((preset) => (
                <div
                  key={preset.id}
                  className={`preset-item-card ${appliedPresetId === preset.id ? 'applied' : ''}`}
                >
                  <div className="preset-item-header">
                    <span className="preset-item-title">{preset.name}</span>
                    <span className="preset-item-date">{preset.createdAt}</span>
                  </div>

                  <div className="preset-tags-row">
                    <span className="preset-tag">{t.tagFont || 'Шрифт:'} {preset.config?.fontFamily || 'Caveat'}</span>
                    <span className="preset-tag">{preset.config?.fontSize || 42}px</span>
                    <span className="preset-tag">{t.tagLine || 'Строка:'} {preset.config?.lineHeight || 70}px</span>
                    <span className="preset-tag">{preset.config?.marginLeft || 290}px</span>
                  </div>

                  <div className="preset-actions-row">
                    <button
                      className="chip-btn active"
                      onClick={() => {
                        onApplyPreset?.(preset);
                        setAppliedPresetId(preset.id);
                        setTimeout(() => setAppliedPresetId(null), 2000);
                      }}
                    >
                      {appliedPresetId === preset.id ? (
                        <>
                          <Check size={13} />
                          <span>{t.appliedToast || 'Применён!'}</span>
                        </>
                      ) : (
                        <>
                          <Check size={13} />
                          <span>{t.applyBtn || 'Применить'}</span>
                        </>
                      )}
                    </button>
                    <button
                      className="chip-btn"
                      onClick={() => onExportPreset && onExportPreset(preset)}
                      title="JSON export"
                    >
                      <Download size={13} />
                      <span>{t.exportJsonBtn || 'Файл'}</span>
                    </button>
                    <button
                      className="chip-btn danger-hover"
                      onClick={() => {
                        if (window.confirm(t.deletePresetConfirm ? t.deletePresetConfirm.replace('{name}', preset.name) : `Удалить пресет "${preset.name}"?`)) {
                          onDeletePreset?.(preset.id);
                        }
                      }}
                      title={t.deleteBlock || 'Удалить'}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Built-in Templates */}
        <div className="control-card">
          <div className="slider-label-wrap" style={{ marginBottom: '8px' }}>
            <label className="group-label" style={{ margin: 0 }}>
              {t.builtinTemplatesTitle ? t.builtinTemplatesTitle.replace('{count}', builtinPresets.length) : `Готовые встроенные шаблоны (${builtinPresets.length})`}
            </label>
          </div>

          {/* Category Filter Chips */}
          <div className="category-filter-chips">
            {(lang === 'en'
              ? [
                  { id: 'all', label: t.catAll || 'All Templates' },
                  { id: 'School', label: t.catSchool || 'School' },
                  { id: 'University', label: t.catUni || 'University' },
                  { id: 'Science', label: t.catScience || 'Science' },
                  { id: 'Languages', label: t.catLanguages || 'Languages' },
                  { id: 'Planner', label: t.catPlanner || 'Planner' },
                  { id: '3D Effect', label: t.cat3D || '3D Effect' },
                ]
              : [
                  { id: 'all', label: t.catAll || 'Все шаблоны' },
                  { id: 'Школа', label: t.catSchool || 'Школа' },
                  { id: 'Университет', label: t.catUni || 'Университет' },
                  { id: 'Наука', label: t.catScience || 'Наука' },
                  { id: 'Языки', label: t.catLanguages || 'Языки' },
                  { id: 'Планер', label: t.catPlanner || 'Планер' },
                  { id: '3D Эффект', label: t.cat3D || '3D Эффект' },
                ]
            ).map((cat) => (
              <button
                key={cat.id}
                className={`category-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="presets-list">
            {builtinPresets
              .filter((p) => selectedCategory === 'all' || p.category === selectedCategory)
              .map((preset) => (
                <div key={preset.id} className="preset-item-card builtin">
                  <div className="preset-item-header">
                    <span className="preset-item-title">{preset.name}</span>
                    {preset.category && (
                      <span className="preset-cat-badge">{preset.category}</span>
                    )}
                  </div>
                  <p className="preset-item-desc">{preset.description}</p>

                  <div className="preset-tags-row">
                    <span className="preset-tag">{t.tagFont || 'Шрифт:'} {preset.config?.fontFamily || 'Caveat'}</span>
                    <span className="preset-tag">
                      {t.tagPaper || 'Лист:'}{' '}
                      {preset.config?.preset === 'grid'
                        ? (t.paperGrid || 'Клетка')
                        : preset.config?.preset === 'lined'
                        ? (t.paperLined || 'Линейка')
                        : preset.config?.preset === 'slanted'
                        ? (t.paperSlanted || 'Косая')
                        : preset.config?.preset === 'dots'
                        ? (t.paperDots || 'Точки')
                        : preset.config?.preset === 'vintage'
                        ? (t.paperVintage || 'Крафт')
                        : (t.paperBlank || 'Лист')}
                    </span>
                    <span className="preset-tag">{t.tagLine || 'Строка:'} {preset.config?.lineHeight || 70}px</span>
                  </div>

                  <div className="preset-actions-row">
                    <button
                      className="chip-btn active w-full"
                      onClick={() => {
                        onApplyPreset?.(preset, true);
                        setAppliedPresetId(preset.id);
                        setAppliedMode('full');
                        setTimeout(() => {
                          setAppliedPresetId(null);
                          setAppliedMode(null);
                        }, 2000);
                      }}
                    >
                      <Check size={13} />
                      <span>
                        {appliedPresetId === preset.id && appliedMode === 'full'
                          ? (t.appliedAllToast || 'Шаблон и текст загружены!')
                          : (t.applyAllBtn || 'Применить всё (стиль + текст)')}
                      </span>
                    </button>
                    <button
                      className="chip-btn"
                      onClick={() => {
                        onApplyPreset?.(preset, false);
                        setAppliedPresetId(preset.id);
                        setAppliedMode('style');
                        setTimeout(() => {
                          setAppliedPresetId(null);
                          setAppliedMode(null);
                        }, 2000);
                      }}
                    >
                      <span>
                        {appliedPresetId === preset.id && appliedMode === 'style'
                          ? (t.appliedStyleToast || 'Стиль применён!')
                          : (t.applyStyleOnlyBtn || 'Только стиль')}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
  );
}
