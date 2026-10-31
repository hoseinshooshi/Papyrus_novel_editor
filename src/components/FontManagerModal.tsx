import React, { useRef, useState, useMemo } from 'react';
import { NovelProject, CustomFont } from '../types/novel';
import {
  Type,
  Upload,
  Check,
  Trash2,
  Edit2,
  Sliders,
  Sparkles,
  AlertCircle,
  Search,
  FileText,
  X,
  FileCheck
} from 'lucide-react';
import { PapyrusLogo } from './PapyrusLogo';

interface FontManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableFonts: CustomFont[];
  activeFont: string;
  onSelectFont: (fontFamily: string) => void;
  onAddCustomFont: (font: CustomFont) => void;
  onRemoveCustomFont?: (fontFamily: string) => void;
  onRenameCustomFont?: (fontFamily: string, newName: string) => void;
  language: 'en' | 'fa';
}

export const FontManagerModal: React.FC<FontManagerModalProps> = ({
  isOpen,
  onClose,
  availableFonts,
  activeFont,
  onSelectFont,
  onAddCustomFont,
  onRemoveCustomFont,
  onRenameCustomFont,
  language
}) => {
  const [filterType, setFilterType] = useState<'all' | 'custom' | 'standard'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewText, setPreviewText] = useState(
    language === 'fa'
      ? 'سحرگه رهروی در سرزمینی، همی گفت این معما با قرینی'
      : 'The cartographer watched the constellations align over the desert of Isfahan.'
  );
  const [previewSize, setPreviewSize] = useState(16);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editingFontFamily, setEditingFontFamily] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState('');

  // Web font form states
  const [showWebFontForm, setShowWebFontForm] = useState(false);
  const [webFontName, setWebFontName] = useState('');
  const [webFontFamily, setWebFontFamily] = useState('');
  const [webFontUrl, setWebFontUrl] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Process uploaded font file (.ttf, .otf, .woff, .woff2)
  const processFontFile = (file: File) => {
    const fileName = file.name;
    const ext = fileName.split('.').pop()?.toLowerCase();

    if (!['ttf', 'otf', 'woff', 'woff2'].includes(ext || '')) {
      setErrorMessage(
        language === 'fa'
          ? 'فرمت فایل معتبر نیست. لطفاً یک فایل با پسوند .ttf یا .otf انتخاب کنید.'
          : 'Invalid file format. Please upload a .ttf or .otf font file.'
      );
      return;
    }

    const formatMap: Record<string, 'truetype' | 'opentype' | 'woff' | 'woff2'> = {
      ttf: 'truetype',
      otf: 'opentype',
      woff: 'woff',
      woff2: 'woff2'
    };
    const format = formatMap[ext || 'ttf'] || 'truetype';

    // Derive a clean, human-readable font name from the file name
    const rawBaseName = fileName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    const fontDisplayName = rawBaseName
      .split(' ')
      .filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

    // Unique family identifier
    const safeFamilyId = `PapyrusFont_${Date.now()}_${rawBaseName.replace(/[^a-zA-Z0-9]/g, '')}`;
    const generatedFamily = `'${safeFamilyId}', sans-serif`;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;

      try {
        // 1. Inject @font-face style tag
        const styleId = `font-face-${safeFamilyId}`;
        const existingStyle = document.getElementById(styleId);
        if (existingStyle) existingStyle.remove();

        const styleTag = document.createElement('style');
        styleTag.id = styleId;
        styleTag.textContent = `
          @font-face {
            font-family: '${safeFamilyId}';
            src: url('${base64Data}') format('${format}');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }
        `;
        document.head.appendChild(styleTag);

        // 2. Also register via browser FontFace API for synchronous text rendering
        if ('FontFace' in window) {
          try {
            const fontFace = new FontFace(safeFamilyId, `url(${base64Data})`, {
              style: 'normal',
              weight: 'normal'
            });
            const loaded = await fontFace.load();
            document.fonts.add(loaded);
          } catch (e) {
            console.warn('FontFace API registration fallback:', e);
          }
        }

        const customFont: CustomFont = {
          name: fontDisplayName,
          fontFamily: generatedFamily,
          fileData: base64Data,
          fileName: fileName,
          format: format,
          isCustom: true
        };

        onAddCustomFont(customFont);
        onSelectFont(generatedFamily);
        setSuccessMessage(
          language === 'fa'
            ? `فونت «${fontDisplayName}» (.${ext?.toUpperCase()}) با موفقیت نصب و فعال شد!`
            : `Font "${fontDisplayName}" (.${ext?.toUpperCase()}) uploaded and activated!`
        );
        setErrorMessage('');
        setTimeout(() => setSuccessMessage(''), 4000);
      } catch (err: any) {
        setErrorMessage(err.message || 'Error processing font file');
      }
    };

    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        processFontFile(files[i]);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        processFontFile(files[i]);
      }
    }
  };

  const handleAddWebFontSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!webFontName.trim()) {
      setErrorMessage(language === 'fa' ? 'نام فونت الزامی است' : 'Font name is required');
      return;
    }

    const family = webFontFamily.trim() || `'${webFontName.trim()}', sans-serif`;

    if (webFontUrl.trim()) {
      try {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = webFontUrl.trim();
        document.head.appendChild(link);
      } catch (err) {
        console.error('Failed to append web font stylesheet:', err);
      }
    }

    const custom: CustomFont = {
      name: webFontName.trim(),
      fontFamily: family,
      url: webFontUrl.trim() || undefined,
      isCustom: true
    };

    onAddCustomFont(custom);
    onSelectFont(family);
    setWebFontName('');
    setWebFontFamily('');
    setWebFontUrl('');
    setShowWebFontForm(false);
    setSuccessMessage(
      language === 'fa'
        ? `فونت ${custom.name} اضافه و فعال شد.`
        : `Web font "${custom.name}" added and activated.`
    );
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const filteredFonts = useMemo(() => {
    return availableFonts.filter(f => {
      const matchesSearch =
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (f.fileName && f.fileName.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (filterType === 'custom') return f.isCustom;
      if (filterType === 'standard') return !f.isCustom;
      return true;
    });
  }, [availableFonts, searchQuery, filterType]);

  const customFontsCount = availableFonts.filter(f => f.isCustom).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border bg-muted/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PapyrusLogo size="sm" variant="adaptive" motion="hover" />
            <div>
              <h3 className="font-serif font-bold text-base text-foreground flex items-center gap-2">
                <span>{language === 'fa' ? 'مدیریت و آپلود فونت‌های اختصاصی' : 'Font Manager & Typography Studio'}</span>
                {customFontsCount > 0 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30">
                    {customFontsCount} {language === 'fa' ? 'فونت سفارشی' : 'Custom'}
                  </span>
                )}
              </h3>
              <p className="text-xs text-muted-foreground">
                {language === 'fa'
                  ? 'فایل‌های فونت .ttf و .otf خود را برای نگارش، منو و خروجی اضافه کنید'
                  : 'Upload and manage .ttf & .otf fonts for writing, layout, and e-book export'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-muted-foreground hover:text-foreground rounded transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Container */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Upload Dropzone for .ttf and .otf */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`p-6 border-2 border-dashed rounded-xl text-center space-y-3 transition cursor-pointer ${
              isDragging
                ? 'border-primary bg-primary/10 scale-[1.01]'
                : 'border-border/80 bg-muted/20 hover:bg-muted/40 hover:border-primary/60'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-12 h-12 rounded-full bg-primary/15 text-primary flex items-center justify-center mx-auto shadow-inner">
              <Upload className="w-6 h-6" />
            </div>

            <div>
              <h4 className="font-serif font-bold text-sm text-foreground">
                {language === 'fa'
                  ? 'برای آپلود فایل‌های فونت (.ttf / .otf) کلیک کنید یا آن‌ها را بکشید و رها کنید'
                  : 'Drag & Drop your .ttf or .otf font files here, or browse from PC'}
              </h4>
              <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                {language === 'fa'
                  ? 'پشتیبانی کامل از فونت‌های فارسی و انگلیسی TrueType (.ttf) و OpenType (.otf).'
                  : 'Supports TrueType (.ttf), OpenType (.otf), and Web fonts (.woff/.woff2). Automatically embedded into EPUB and novel previews.'}
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2,application/x-font-truetype,application/x-font-opentype"
              onChange={handleFileInputChange}
              className="hidden"
            />

            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="px-4 py-2 bg-primary text-primary-foreground font-medium text-xs rounded-md hover:opacity-90 transition cursor-pointer inline-flex items-center gap-2 shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{language === 'fa' ? 'انتخاب فایل فونت (.ttf / .otf)...' : 'Upload Font Files (.ttf / .otf)'}</span>
              </button>

              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  setShowWebFontForm(!showWebFontForm);
                }}
                className="px-3 py-2 bg-muted hover:bg-muted/80 text-foreground border border-border text-xs rounded-md transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <Type className="w-3.5 h-3.5 text-primary" />
                <span>{language === 'fa' ? 'لینک وب‌فونت' : 'Add Webfont URL'}</span>
              </button>
            </div>
          </div>

          {/* Messages */}
          {errorMessage && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-xs text-destructive flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-primary/15 border border-primary/30 rounded-lg text-xs text-primary flex items-center gap-2 font-medium animate-in fade-in">
              <FileCheck className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Webfont link toggle form */}
          {showWebFontForm && (
            <form onSubmit={handleAddWebFontSubmit} className="p-4 bg-muted/40 border border-border rounded-lg space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between pb-1 border-b border-border">
                <span className="font-serif font-semibold text-xs text-foreground">
                  {language === 'fa' ? 'افزودن فونت از طریق لینک اینترنتی / Google Fonts' : 'Add Font via Webfont Link (Google Fonts, etc.)'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowWebFontForm(false)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                    {language === 'fa' ? 'نام نمایشی فونت:' : 'Font Display Name:'}
                  </label>
                  <input
                    type="text"
                    value={webFontName}
                    onChange={e => setWebFontName(e.target.value)}
                    placeholder="e.g. Shabnam, Cinzel, Noto Naskh"
                    className="w-full px-3 py-1.5 text-xs bg-card border border-input rounded text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                    {language === 'fa' ? 'نام CSS (Font-Family):' : 'CSS font-family name:'}
                  </label>
                  <input
                    type="text"
                    value={webFontFamily}
                    onChange={e => setWebFontFamily(e.target.value)}
                    placeholder="'Shabnam', sans-serif"
                    className="w-full px-3 py-1.5 text-xs bg-card border border-input rounded text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                  {language === 'fa' ? 'آدرس CSS وب‌فونت (اختیاری):' : 'Webfont CSS URL (Optional):'}
                </label>
                <input
                  type="url"
                  value={webFontUrl}
                  onChange={e => setWebFontUrl(e.target.value)}
                  placeholder="https://fonts.googleapis.com/css2?family=Cinzel&display=swap"
                  className="w-full px-3 py-1.5 text-xs bg-card border border-input rounded text-foreground text-[11px] focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-primary text-primary-foreground font-medium text-xs rounded hover:opacity-90 transition cursor-pointer"
              >
                {language === 'fa' ? 'تأیید و افزودن وب‌فونت' : 'Add and Activate Font'}
              </button>
            </form>
          )}

          {/* Interactive Live Sample Text Preview Bar */}
          <div className="p-3.5 bg-muted/30 border border-border rounded-lg space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-primary" />
                <span>{language === 'fa' ? 'متن آزمایشی پیش‌نمایش فونت‌ها:' : 'Live Font Preview Sentence:'}</span>
              </span>

              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewText(
                      language === 'fa'
                        ? 'سحرگه رهروی در سرزمینی، همی گفت این معما با قرینی'
                        : 'The cartographer watched the constellations align over the desert of Isfahan.'
                    )
                  }
                  className="px-2 py-0.5 rounded bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground border border-border"
                >
                  {language === 'fa' ? 'شعر فارسی' : 'Classic Quote'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewText('The quick brown fox jumps over the lazy dog 1234567890')
                  }
                  className="px-2 py-0.5 rounded bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground border border-border"
                >
                  Pangram
                </button>

                {/* Size slider */}
                <div className="flex items-center gap-1 ml-2 border-l border-border pl-2">
                  <span className="font-mono text-[10px] text-muted-foreground">{previewSize}px</span>
                  <input
                    type="range"
                    min={12}
                    max={28}
                    value={previewSize}
                    onChange={e => setPreviewSize(Number(e.target.value))}
                    className="w-16 h-1 accent-primary cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <input
              type="text"
              value={previewText}
              onChange={e => setPreviewText(e.target.value)}
              placeholder="Type anything here to preview all fonts live..."
              className="w-full px-3 py-1.5 text-xs bg-card border border-input rounded text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg border border-border text-xs">
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 rounded-md transition cursor-pointer ${
                  filterType === 'all'
                    ? 'bg-card text-foreground font-semibold shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {language === 'fa' ? 'همه فونت‌ها' : 'All Fonts'} ({availableFonts.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterType('custom')}
                className={`px-3 py-1 rounded-md transition cursor-pointer flex items-center gap-1 ${
                  filterType === 'custom'
                    ? 'bg-card text-foreground font-semibold shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>{language === 'fa' ? 'فونت‌های آپلودشده شما' : 'Your Uploaded Fonts'}</span>
                {customFontsCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-primary/20 text-primary text-[10px] font-mono">
                    {customFontsCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setFilterType('standard')}
                className={`px-3 py-1 rounded-md transition cursor-pointer ${
                  filterType === 'standard'
                    ? 'bg-card text-foreground font-semibold shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {language === 'fa' ? 'پیش‌فرض' : 'Standard'}
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={language === 'fa' ? 'جستجوی نام فونت...' : 'Search font...'}
                className="pl-8 pr-3 py-1 text-xs bg-muted/40 border border-input rounded-md text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-44"
              />
            </div>
          </div>

          {/* Font List Cards */}
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {filteredFonts.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground bg-muted/20 rounded-lg border border-border">
                <Type className="w-8 h-8 text-muted-foreground/60 mx-auto mb-2" />
                <p className="text-xs font-serif">
                  {language === 'fa' ? 'فونتی مطابق جستجوی شما یافت نشد.' : 'No fonts match your search criteria.'}
                </p>
              </div>
            ) : (
              filteredFonts.map(f => {
                const isActive = activeFont === f.fontFamily;
                const isEditing = editingFontFamily === f.fontFamily;
                const fileExt = f.fileName?.split('.').pop()?.toUpperCase() || (f.format ? f.format.toUpperCase() : 'FONT');

                return (
                  <div
                    key={f.fontFamily + f.name}
                    className={`p-3.5 rounded-lg border transition duration-150 ${
                      isActive
                        ? 'border-primary bg-primary/10 shadow-sm ring-1 ring-primary/40'
                        : 'border-border bg-card hover:bg-muted/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5 flex-1">
                            <input
                              type="text"
                              value={editNameValue}
                              onChange={e => setEditNameValue(e.target.value)}
                              className="px-2 py-1 text-xs bg-background border border-input rounded text-foreground focus:outline-none"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (editNameValue.trim() && onRenameCustomFont) {
                                  onRenameCustomFont(f.fontFamily, editNameValue.trim());
                                }
                                setEditingFontFamily(null);
                              }}
                              className="p-1 rounded bg-primary text-primary-foreground hover:opacity-90"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingFontFamily(null)}
                              className="p-1 rounded bg-muted hover:bg-muted/80 text-muted-foreground"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-serif font-bold text-sm text-foreground">
                              {f.name}
                            </span>

                            {f.isCustom ? (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-accent text-accent-foreground border border-border">
                                ★ {fileExt}
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                                {language === 'fa' ? 'پیش‌فرض' : 'Built-in'}
                              </span>
                            )}

                            {f.fileName && (
                              <span className="text-[10px] text-muted-foreground truncate max-w-[140px] font-mono">
                                ({f.fileName})
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Right Action Buttons */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isActive ? (
                          <span className="px-2.5 py-1 rounded bg-primary text-primary-foreground text-xs font-medium flex items-center gap-1 shadow-2xs">
                            <Check className="w-3 h-3" />
                            <span>{language === 'fa' ? 'فونت فعال' : 'Active'}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectFont(f.fontFamily);
                              setSuccessMessage(
                                language === 'fa'
                                  ? `فونت «${f.name}» روی رمان فعال شد.`
                                  : `Font "${f.name}" set as document typeface.`
                              );
                              setTimeout(() => setSuccessMessage(''), 2500);
                            }}
                            className="px-2.5 py-1 rounded bg-muted hover:bg-primary hover:text-primary-foreground text-foreground border border-border text-xs font-medium transition cursor-pointer"
                          >
                            {language === 'fa' ? 'انتخاب فونت' : 'Apply'}
                          </button>
                        )}

                        {f.isCustom && (
                          <>
                            {onRenameCustomFont && !isEditing && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingFontFamily(f.fontFamily);
                                  setEditNameValue(f.name);
                                }}
                                className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                                title="Rename font"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {onRemoveCustomFont && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (
                                    confirm(
                                      language === 'fa'
                                        ? `آیا از حذف فونت «${f.name}» مطمئن هستید؟`
                                        : `Are you sure you want to delete font "${f.name}"?`
                                    )
                                  ) {
                                    onRemoveCustomFont(f.fontFamily);
                                  }
                                }}
                                className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                                title="Delete uploaded font"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Live Preview Rendered with that exact font */}
                    <div
                      className="p-3 bg-background rounded border border-border/60 text-foreground transition-all duration-150 overflow-hidden"
                      style={{
                        fontFamily: f.fontFamily,
                        fontSize: `${previewSize}px`,
                        lineHeight: 1.6
                      }}
                    >
                      {previewText}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-border bg-muted/40 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {language === 'fa'
              ? 'فونت‌های اضافه شده به طور خودکار در منوی ویرایشگر و خروجی‌های کتاب قرار می‌گیرند.'
              : 'Uploaded fonts appear in the top editor dropdown and are bundled into EPUB exports.'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-primary text-primary-foreground font-medium text-xs rounded-md hover:opacity-90 transition cursor-pointer"
          >
            {language === 'fa' ? 'بستن' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
