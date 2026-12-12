import React, { useState, useRef, useMemo } from 'react';
import { FileText, Type, Image as ImageIcon, Sliders, Download, Bookmark } from 'lucide-react';
import { SAMPLE_TEXTS } from '../utils/constants';
import { getPaperPresets } from '../utils/paperEngine';
import { getBuiltinPresets } from '../utils/presetManager';
import { TRANSLATIONS, SAMPLE_TEXTS_EN } from '../utils/i18n';

import TextTab from './sidebar/TextTab';
import FontTab from './sidebar/FontTab';
import PaperTab from './sidebar/PaperTab';
import LayoutTab from './sidebar/LayoutTab';
import PresetsTab from './sidebar/PresetsTab';
import ExportTab from './sidebar/ExportTab';

export default function Sidebar({
  initialTab,
  isOpen = true,
  text,
  setText,
  config,
  setConfig,
  textBlocks,
  activeBlockId,
  onSelectBlock,
  onAddBlock,
  onDeleteBlock,
  onDuplicateBlock,
  onRenameBlock,
  userPresets,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
  onExportPreset,
  onImportPreset,
  userFonts,
  onUploadFont,
  onRemoveUserFont,
  customImage,
  onUploadPhoto,
  onRemovePhoto,
  onResetPhotoAdjustments,
  onSetPageFormat,
  onExportPNG,
  onExportJPG,
  onExportPDF,
  onPrint,
  onResetAll,
  totalPages,
  totalLines,
  lang = 'ru',
  t: propT,
  onGoToDownload,
}) {
  const t = propT || TRANSLATIONS[lang] || TRANSLATIONS.ru;
  const builtinPresets = useMemo(() => getBuiltinPresets(lang), [lang]);
  const paperPresets = useMemo(() => getPaperPresets(lang), [lang]);
  const sampleTexts = lang === 'en' ? SAMPLE_TEXTS_EN : SAMPLE_TEXTS;

  const [activeTab, setActiveTab] = useState(initialTab || 'text');
  const [newPresetName, setNewPresetName] = useState('');
  const [presetSaveSuccess, setPresetSaveSuccess] = useState(false);
  const [appliedPresetId, setAppliedPresetId] = useState(null);
  const [appliedMode, setAppliedMode] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [editingBlockNameId, setEditingBlockNameId] = useState(null);
  const [tempBlockName, setTempBlockName] = useState('');

  const fontInputRef = useRef(null);
  const photoInputRef = useRef(null);
  const presetFileInputRef = useRef(null);

  const activeBlock = (textBlocks && textBlocks.find((b) => b.id === activeBlockId)) || textBlocks?.[0];

  const updateConfig = (key, val) => {
    setConfig((prev) => ({ ...prev, [key]: val }));
  };

  const handleFontFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFont(file);
      e.target.value = '';
    }
  };

  const handlePhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadPhoto(file);
      e.target.value = '';
    }
  };

  const tabProps = {
    text,
    setText,
    config,
    setConfig,
    textBlocks,
    activeBlockId,
    onSelectBlock,
    onAddBlock,
    onDeleteBlock,
    onDuplicateBlock,
    onRenameBlock,
    userPresets,
    onSavePreset,
    onApplyPreset,
    onDeletePreset,
    onExportPreset,
    onImportPreset,
    userFonts,
    onUploadFont,
    onRemoveUserFont,
    customImage,
    onUploadPhoto,
    onRemovePhoto,
    onResetPhotoAdjustments,
    onSetPageFormat,
    onExportPNG,
    onExportJPG,
    onExportPDF,
    onPrint,
    onResetAll,
    totalPages,
    totalLines,
    lang,
    onGoToDownload,
    t,
    builtinPresets,
    paperPresets,
    sampleTexts,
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
    editingBlockNameId,
    setEditingBlockNameId,
    tempBlockName,
    setTempBlockName,
    fontInputRef,
    photoInputRef,
    presetFileInputRef,
    activeBlock,
    updateConfig,
    handleFontFile,
    handlePhotoFile,
    setActiveTab,
  };

  return (
    <aside className={`app-sidebar ${!isOpen ? 'collapsed' : ''}`}>
      {/* Header bar of sidebar containing tabs and pinned collapse button */}
      <div className="sidebar-header-bar">
        <nav className="sidebar-tabs" aria-label="Разделы настроек">
          <button
            className={`tab-btn ${activeTab === 'text' ? 'active' : ''}`}
            onClick={() => setActiveTab('text')}
          >
            <FileText size={17} />
            <span>{t.tabText || 'Текст'}</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'font' ? 'active' : ''}`}
            onClick={() => setActiveTab('font')}
          >
            <Type size={17} />
            <span>{t.tabFont || 'Шрифт'}</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'paper' ? 'active' : ''}`}
            onClick={() => setActiveTab('paper')}
          >
            <ImageIcon size={17} />
            <span>{t.tabPaper || 'Тетрадь'}</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'layout' ? 'active' : ''}`}
            onClick={() => setActiveTab('layout')}
          >
            <Sliders size={17} />
            <span>{t.tabLayout || 'Поля'}</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'presets' ? 'active' : ''}`}
            onClick={() => setActiveTab('presets')}
            title={t.tabPresets || 'Сохранённые и готовые пресеты настроек'}
          >
            <Bookmark size={17} />
            <span>{t.tabPresets || 'Пресеты'}</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'export' ? 'active' : ''}`}
            onClick={() => setActiveTab('export')}
          >
            <Download size={17} />
            <span>{t.tabExport || 'Экспорт'}</span>
          </button>
        </nav>
      </div>

      {/* Tab contents */}
      <div className="tab-content">
        {activeTab === 'text' && <TextTab {...tabProps} />}
        {activeTab === 'font' && <FontTab {...tabProps} />}
        {activeTab === 'paper' && <PaperTab {...tabProps} />}
        {activeTab === 'layout' && <LayoutTab {...tabProps} />}
        {activeTab === 'presets' && <PresetsTab {...tabProps} />}
        {activeTab === 'export' && <ExportTab {...tabProps} />}
      </div>
    </aside>
  );
}
