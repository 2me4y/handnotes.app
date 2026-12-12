import React from 'react';
import {
  Sparkles,
  Trash2,
  Layers,
  Plus,
  Copy,
  ChevronRight,
} from 'lucide-react';
import { formatBlockName } from '../../utils/i18n';

export default function TextTab({
  text,
  setText,
  textBlocks,
  activeBlockId,
  onSelectBlock,
  onAddBlock,
  onDeleteBlock,
  onDuplicateBlock,
  onRenameBlock,
  totalPages,
  totalLines,
  lang,
  t,
  builtinPresets,
  sampleTexts,
  editingBlockNameId,
  setEditingBlockNameId,
  tempBlockName,
  setTempBlockName,
  activeBlock,
  setActiveTab,
}) {
  return (
      <div className="tab-pane">
        {/* Multi-Block Management Card */}
        <div className="blocks-manager-card">
          <div className="blocks-manager-header">
            <div className="blocks-header-title">
              <Layers size={16} />
              <span>{t.blocksTitle || 'Блоки текста'} ({textBlocks?.length || 1})</span>
            </div>
            <button
              className="add-block-btn"
              onClick={onAddBlock}
              title={t.addBlockBtnTitle || 'Добавить новый блок текста снизу или в произвольное место'}
            >
              <Plus size={14} />
              <span>{t.newBlockBtn || 'Новый блок'}</span>
            </button>
          </div>

          {/* Block Selection Chips */}
          <div className="blocks-chips-row">
            {textBlocks && textBlocks.map((block, idx) => {
              const displayName = formatBlockName(block, idx, lang);
              return (
                <div
                  key={block.id}
                  className={`block-chip ${block.id === activeBlockId ? 'active' : ''}`}
                  onClick={() => onSelectBlock && onSelectBlock(block.id)}
                  title={t.editBlockTitle ? t.editBlockTitle.replace('{name}', displayName) : `Редактировать "${displayName}"`}
                >
                  <span className="block-chip-name">{displayName}</span>
                  {textBlocks.length > 1 && (
                    <button
                      className="block-chip-del-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(t.confirmDeleteBlock ? t.confirmDeleteBlock.replace('{name}', displayName) : `Удалить "${displayName}"?`)) {
                          onDeleteBlock?.(block.id);
                        }
                      }}
                      title={t.deleteBlock || 'Удалить этот блок'}
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Block Control Bar */}
          {activeBlock && (
            <div className="active-block-bar">
              <div className="active-block-name-wrap">
                <span className="active-block-label">{t.editingBlock || 'Редактируется:'}</span>
                {editingBlockNameId === activeBlock.id ? (
                  <input
                    type="text"
                    className="block-rename-input"
                    value={tempBlockName}
                    autoFocus
                    onChange={(e) => setTempBlockName(e.target.value)}
                    onBlur={() => {
                      if (tempBlockName.trim()) {
                        onRenameBlock?.(activeBlock.id, tempBlockName.trim());
                      }
                      setEditingBlockNameId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (tempBlockName.trim()) {
                          onRenameBlock?.(activeBlock.id, tempBlockName.trim());
                        }
                        setEditingBlockNameId(null);
                      }
                    }}
                  />
                ) : (
                  <span
                    className="active-block-title"
                    onClick={() => {
                      setEditingBlockNameId(activeBlock.id);
                      setTempBlockName(formatBlockName(activeBlock, 0, lang));
                    }}
                    title={t.renameBlockHint || 'Нажмите, чтобы переименовать этот блок'}
                  >
                    <strong>{formatBlockName(activeBlock, 0, lang)}</strong>
                    <span className="tiny-edit-hint">✎</span>
                  </span>
                )}
              </div>

              <div className="active-block-actions">
                <button
                  className="tiny-action-btn"
                  onClick={() => onDuplicateBlock && onDuplicateBlock(activeBlock.id)}
                  title={t.activeBlockDuplicateTitle || 'Дублировать этот блок текста'}
                >
                  <Copy size={13} />
                  <span>{t.duplicateBlock || 'Копия'}</span>
                </button>
                {textBlocks && textBlocks.length > 1 && (
                  <button
                    className="tiny-action-btn danger"
                    onClick={() => {
                      if (window.confirm(t.confirmDeleteBlock ? t.confirmDeleteBlock.replace('{name}', activeBlock.name || 'this block') : `Удалить "${activeBlock.name || 'этот блок'}"?`)) {
                        onDeleteBlock?.(activeBlock.id);
                      }
                    }}
                    title={t.activeBlockDeleteTitle || 'Удалить этот блок текста'}
                  >
                    <Trash2 size={13} />
                    <span>{t.deleteBlock || 'Удалить'}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="pane-header">
          <h3>{t.notesTextTitle || 'Текст конспекта'}</h3>
          <div className="sample-presets">
            <span className="preset-label">{t.examplesLabel || 'Примеры:'}</span>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.algebra)}
              title={lang === 'en' ? 'School Algebra' : 'Школьная алгебра (квадратные уравнения)'}
            >
              {t.sampleAlgebra || 'Алгебра'}
            </button>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.russian)}
              title={lang === 'en' ? 'Literary Essay' : 'Русский язык (упражнение)'}
            >
              {t.sampleRussian || 'Русский'}
            </button>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.physics)}
              title={lang === 'en' ? 'Physics Lecture' : 'Физика (термодинамика)'}
            >
              {t.samplePhysics || 'Физика'}
            </button>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.chemistry)}
              title={lang === 'en' ? 'Organic Chemistry' : 'Органическая химия'}
            >
              {t.sampleChemistry || 'Химия'}
            </button>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.biology)}
              title={lang === 'en' ? 'Biology & Cytology' : 'Биология (клетка)'}
            >
              {t.sampleBiology || 'Биология'}
            </button>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.history)}
              title={lang === 'en' ? 'World History' : 'История (географические открытия)'}
            >
              {t.sampleHistory || 'История'}
            </button>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.programming)}
              title={lang === 'en' ? 'Computer Science' : 'IT и структуры данных'}
            >
              {t.sampleProgramming || 'IT'}
            </button>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.english)}
              title={lang === 'en' ? 'English Grammar' : 'Английский язык'}
            >
              {t.sampleEnglish || 'English'}
            </button>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.lab_work)}
              title={lang === 'en' ? 'Physics Lab Report' : 'Лабораторная работа'}
            >
              {t.sampleLab || 'Лаб. работа'}
            </button>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.bujo)}
              title={lang === 'en' ? 'Bullet Journal Planner' : 'Bullet Journal планер'}
            >
              {t.sampleBujo || 'Планер'}
            </button>
            <button
              className="chip-btn"
              onClick={() => setText(sampleTexts.cursive_copybook)}
              title={lang === 'en' ? 'Cursive Penmanship' : 'Прописи'}
            >
              {t.sampleCopybook || 'Прописи'}
            </button>
          </div>
        </div>

        <textarea
          className="text-input-area"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.textareaPlaceholder || 'Введите или вставьте сюда текст вашей лекции или конспекта...'}
          rows={14}
        />

        {/* Quick Link to Built-in Notebook Templates */}
        <div
          className="template-shortcut-card"
          onClick={() => setActiveTab('presets')}
          title={t.templateShortcutSub || 'Перейти к полной коллекции готовых шаблонов тетрадей'}
        >
          <div className="shortcut-info">
            <Sparkles size={16} className="shortcut-sparkle" />
            <div>
              <span className="shortcut-title">
                {t.templateShortcutTitle ? t.templateShortcutTitle.replace('{count}', builtinPresets.length) : `Готовые шаблоны тетрадей (${builtinPresets.length})`}
              </span>
              <span className="shortcut-sub">
                {t.templateShortcutSub || 'Школа, университет, формулы, линейка, прописи, планер'}
              </span>
            </div>
          </div>
          <ChevronRight size={16} />
        </div>

        <div className="text-stats">
          <div className="stat-item">
            {t.statChars || 'Символов:'} <strong>{text.length}</strong>
          </div>
          <div className="stat-item">
            {t.statWords || 'Слов:'} <strong>{text.trim() ? text.trim().split(/\s+/).length : 0}</strong>
          </div>
          <div className="stat-item">
            {t.statLines || 'Строк:'} <strong>{totalLines}</strong>
          </div>
          <div className="stat-item">
            {t.statPages || 'Страниц:'} <strong>{Math.max(1, totalPages)}</strong>
          </div>
        </div>

        <div className="pane-footer">
          <button
            className="secondary-btn"
            onClick={() => setText('')}
            disabled={!text}
          >
            <Trash2 size={16} />
            <span>{t.clearTextBtn || 'Очистить текст'}</span>
          </button>
        </div>
      </div>
  );
}
