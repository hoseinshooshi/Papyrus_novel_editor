import React, { useRef, useState } from 'react';
import { NovelProject, CustomFont } from '../types/novel';
import { Type, Plus, Check, Trash2, Upload, FileText, Sparkles, AlertCircle } from 'lucide-react';

interface FontManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableFonts: CustomFont[];
  activeFont: string;
  onSelectFont: (fontFamily: string) => void;
  onAddCustomFont: (font: CustomFont) => void;
  onRemoveCustomFont?: (fontFamily: string) => void;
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
  language
}) => {
  const [newFontName, setNewFontName] = useState('');
  const [newFontFamily, setNewFontFamily] = useState('');
  const [newFontUrl, setNewFontUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadedFileStatus, setUploadedFileStatus] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Handle uploading physical font files (.ttf, .otf, .woff, .woff2)
  const handleFontFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name;
    const ext = fileName.split('.').pop()?.toLowerCase();

    if (!['ttf', 'otf', 'woff', 'woff2'].includes(ext || '')) {
      setErrorMessage(
        language === 'fa'
          ? 'لطفاً یک فایل فونت معتبر با پسوند ttf. یا otf. یا woff. انتخاب کنید'
          : 'Please select a valid font file (.ttf, .otf, .woff, .woff2)'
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

    // Derive a clean font family name from file name
    const cleanBaseName = fileName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    const fontDisplayName = cleanBaseName.charAt(0).toUpperCase() + cleanBaseName.slice(1);
    const generatedFamily = `'CustomFont_${Date.now()}', sans-serif`;

    const reader = new FileReader();
    reader.onload = () => {
      const base64Data = reader.result as string;

      try {
        // Inject @font-face into document head
        const styleId = `font-face-${Date.now()}`;
        const styleTag = document.createElement('style');
        styleTag.id = styleId;
        styleTag.textContent = `
          @font-face {
            font-family: ${generatedFamily.split(',')[0]};
            src: url('${base64Data}') format('${format}');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }
        `;
        document.head.appendChild(styleTag);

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
        setUploadedFileStatus(`${fileName} uploaded successfully!`);
        setErrorMessage('');
      } catch (err: any) {
        setErrorMessage(err.message || 'Error processing font file');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddWebFont = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFontName.trim()) {
      setErrorMessage(language === 'fa' ? 'نام فونت الزامی است' : 'Font name is required');
      return;
    }

    const family = newFontFamily.trim() || `'${newFontName.trim()}', sans-serif`;

    // If external URL provided (e.g. Google Font or web font CSS link)
    if (newFontUrl.trim()) {
      try {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = newFontUrl.trim();
        document.head.appendChild(link);
      } catch (err) {
        console.error('Failed to load font URL:', err);
      }
    }

    const custom: CustomFont = {
      name: newFontName.trim(),
      fontFamily: family,
      url: newFontUrl.trim() || undefined,
      isCustom: true
    };

    onAddCustomFont(custom);
    onSelectFont(family);
    setNewFontName('');
    setNewFontFamily('');
    setNewFontUrl('');
    setErrorMessage('');
    setUploadedFileStatus(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-xl rounded-lg shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border bg-muted/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Type className="w-5 h-5 text-primary" />
            <h3 className="font-serif font-bold text-base text-foreground">
              {language === 'fa' ? 'مدیریت و آپلود فونت‌های دلخواه' : 'Typography & Custom Font Uploads'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm px-2 py-1 rounded cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-6 overflow-y-auto max-h-[75vh]">
          {/* 1. Upload Local Font File (.ttf, .otf, .woff) */}
          <div className="p-4 bg-muted/30 border-2 border-dashed border-border rounded-lg text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-sm text-foreground">
                {language === 'fa' ? 'آپلود فایل فونت دلخواه (.ttf, .otf, .woff)' : 'Upload Custom Font File (.ttf, .otf, .woff)'}
              </h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-0.5">
                {language === 'fa'
                  ? 'فایل فونت را از کامپیوتر خود انتخاب کنید تا فوراً در ویرایشگر و کتاب‌خوان فعال شود.'
                  : 'Select any .ttf, .otf, or .woff font from your PC to use directly inside the novel editor.'}
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
              onChange={handleFontFileUpload}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-primary text-primary-foreground font-medium text-xs rounded hover:opacity-90 transition cursor-pointer inline-flex items-center gap-2 shadow-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'انتخاب فایل فونت از سیستم...' : 'Browse Font File (.ttf / .otf)...'}</span>
            </button>

            {uploadedFileStatus && (
              <p className="text-xs text-primary font-medium flex items-center justify-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>{uploadedFileStatus}</span>
              </p>
            )}
          </div>

          {/* 2. Available Fonts List */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2.5">
              {language === 'fa' ? 'فونت‌های فعال و آماده استفاده' : 'Available Fonts in Studio'}
            </h4>
            <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
              {availableFonts.map((f) => {
                const isActive = activeFont === f.fontFamily;
                return (
                  <div
                    key={f.name + f.fontFamily}
                    className={`flex items-center justify-between p-3 rounded border transition cursor-pointer ${
                      isActive
                        ? 'border-primary bg-primary/10 shadow-xs'
                        : 'border-border bg-background hover:bg-muted/50'
                    }`}
                    onClick={() => onSelectFont(f.fontFamily)}
                  >
                    <div className="flex-1 min-w-0 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-foreground">{f.name}</span>
                        {f.isCustom && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/40 text-foreground font-mono">
                            {f.fileName ? `File: ${f.fileName}` : (language === 'fa' ? 'سفارشی' : 'Custom')}
                          </span>
                        )}
                      </div>
                      <p
                        className="text-xs text-muted-foreground truncate mt-0.5"
                        style={{ fontFamily: f.fontFamily }}
                      >
                        {language === 'fa'
                          ? 'سحرگه رهروی در سرزمینی، همی گفت این معما با قرینی'
                          : 'The cartographer of Isfahan watched the stars align over the desert.'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isActive && <Check className="w-4 h-4 text-primary" />}
                      {f.isCustom && onRemoveCustomFont && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveCustomFont(f.fontFamily);
                          }}
                          className="p-1 text-muted-foreground hover:text-destructive rounded transition cursor-pointer"
                          title="Remove custom font"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Add via Web Font URL or System Font-Family */}
          <div className="pt-3 border-t border-border">
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" />
              {language === 'fa' ? 'افزودن نام فونت سیستم یا لینک وب‌فونت' : 'Add via System Font-Family or Google Webfont URL'}
            </h4>

            <form onSubmit={handleAddWebFont} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    {language === 'fa' ? 'نام فونت:' : 'Display Name:'}
                  </label>
                  <input
                    type="text"
                    value={newFontName}
                    onChange={(e) => setNewFontName(e.target.value)}
                    placeholder={language === 'fa' ? 'مثال: Shabnam یا IranNastaliq' : 'e.g. EB Garamond, Shabnam'}
                    className="w-full px-3 py-1.5 text-xs bg-background border border-input rounded text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    {language === 'fa' ? 'نام CSS (Font-Family):' : 'CSS Font-Family:'}
                  </label>
                  <input
                    type="text"
                    value={newFontFamily}
                    onChange={(e) => setNewFontFamily(e.target.value)}
                    placeholder={language === 'fa' ? "'Shabnam', sans-serif" : "'EB Garamond', serif"}
                    className="w-full px-3 py-1.5 text-xs bg-background border border-input rounded text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1">
                  {language === 'fa' ? 'لینک Google Fonts یا CSS وب‌فونت (اختیاری):' : 'Web Font CSS URL (Optional):'}
                </label>
                <input
                  type="url"
                  value={newFontUrl}
                  onChange={(e) => setNewFontUrl(e.target.value)}
                  placeholder="https://fonts.googleapis.com/css2?family=Cinzel&display=swap"
                  className="w-full px-3 py-1.5 text-xs bg-background border border-input rounded text-foreground text-[11px] focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>

              {errorMessage && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errorMessage}</span>
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2 bg-muted hover:bg-muted/80 text-foreground font-medium text-xs rounded border border-border transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-primary" />
                <span>{language === 'fa' ? 'افزودن نام فونت' : 'Add Web/System Font'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
