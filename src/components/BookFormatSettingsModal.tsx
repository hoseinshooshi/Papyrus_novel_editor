import React, { useRef } from 'react';
import { NovelProject, CustomFont } from '../types/novel';
import { Settings, Image as ImageIcon, Sliders, Type, AlignJustify, Upload, Hash, Check } from 'lucide-react';

interface BookFormatSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  novel: NovelProject;
  onUpdateNovel: (updater: (prev: NovelProject) => NovelProject) => void;
  language: 'en' | 'fa';
}

export const BookFormatSettingsModal: React.FC<BookFormatSettingsModalProps> = ({
  isOpen,
  onClose,
  novel,
  onUpdateNovel,
  language
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      onUpdateNovel(prev => ({
        ...prev,
        coverImage: dataUrl,
        coverImageFileId: undefined,
        updatedAt: new Date().toISOString()
      }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-xl rounded-lg shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border bg-muted/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-primary" />
            <h3 className="font-serif font-bold text-base text-foreground">
              {language === 'fa' ? 'تنظیمات کتاب، طرح جلد و صفحه‌بندی' : 'Book Layout, Cover & Page Numbering'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm px-2 py-1 rounded cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
          {/* Cover Art Upload Section */}
          <div className="space-y-3">
            <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground block">
              {language === 'fa' ? 'طرح جلد کتاب (Book Cover Artwork)' : 'Novel Cover Artwork'}
            </label>
            <div className="flex items-start gap-4 p-4 rounded border border-border bg-background">
              {novel.coverImage ? (
                <div className="relative group shrink-0">
                  <img
                    src={novel.coverImage}
                    alt="Cover"
                    className="w-24 h-36 object-cover rounded shadow-md border border-border"
                  />
                  <button
                    onClick={() =>
                      onUpdateNovel(prev => ({
                        ...prev,
                        coverImage: undefined,
                        coverImageFileId: undefined,
                        updatedAt: new Date().toISOString()
                      }))
                    }
                    className="absolute inset-0 bg-black/60 text-white text-xs opacity-0 group-hover:opacity-100 flex items-center justify-center rounded transition cursor-pointer"
                  >
                    {language === 'fa' ? 'حذف جلد' : 'Remove'}
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-24 h-36 rounded border-2 border-dashed border-border hover:border-primary flex flex-col items-center justify-center text-center p-2 text-muted-foreground hover:text-foreground transition cursor-pointer bg-muted/20"
                >
                  <ImageIcon className="w-6 h-6 mb-1 text-primary" />
                  <span className="text-[10px]">
                    {language === 'fa' ? 'آپلود فایل جلد' : 'Upload Cover'}
                  </span>
                </div>
              )}

              <div className="flex-1 text-xs text-muted-foreground space-y-2">
                <p>
                  {language === 'fa'
                    ? 'طرح جلدی که از پیش طراحی کرده‌اید را انتخاب کنید تا به ابتدای پیش‌نمایش و فایل‌های دانلودی (PDF, EPUB) افزوده شود.'
                    : 'Attach your pre-designed cover art to be embedded on the first page of your book preview and exports.'}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-muted text-foreground hover:bg-muted/80 border border-border rounded text-xs flex items-center gap-1.5 cursor-pointer font-medium"
                >
                  <Upload className="w-3.5 h-3.5 text-primary" />
                  <span>{language === 'fa' ? 'انتخاب تصویر از کامپیوتر' : 'Browse Local Image...'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Book Metadata */}
          <div className="space-y-3">
            <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground block">
              {language === 'fa' ? 'مشخصات شناسنامه کتاب' : 'Book Identification'}
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-muted-foreground block mb-1">
                  {language === 'fa' ? 'نام نویسنده' : 'Author Name'}
                </label>
                <input
                  type="text"
                  value={novel.author}
                  onChange={e =>
                    onUpdateNovel(prev => ({
                      ...prev,
                      author: e.target.value,
                      updatedAt: new Date().toISOString()
                    }))
                  }
                  className="w-full text-xs bg-background border border-input rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>

              <div>
                <label className="text-[11px] text-muted-foreground block mb-1">
                  {language === 'fa' ? 'ژانر داستانی' : 'Genre'}
                </label>
                <input
                  type="text"
                  value={novel.genre}
                  onChange={e =>
                    onUpdateNovel(prev => ({
                      ...prev,
                      genre: e.target.value,
                      updatedAt: new Date().toISOString()
                    }))
                  }
                  className="w-full text-xs bg-background border border-input rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] text-muted-foreground block mb-1">
                {language === 'fa' ? 'زبان پیش‌فرض نگارش' : 'Primary Language & Script'}
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateNovel(prev => ({
                      ...prev,
                      language: 'en',
                      activeFont: prev.activeFont.includes('Vazir') ? "'Lora', serif" : prev.activeFont,
                      updatedAt: new Date().toISOString()
                    }))
                  }
                  className={`flex-1 py-2 text-xs rounded border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    novel.language === 'en'
                      ? 'border-primary bg-primary/10 text-foreground font-semibold'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {novel.language === 'en' && <Check className="w-3.5 h-3.5 text-primary" />}
                  <span>English (LTR)</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateNovel(prev => ({
                      ...prev,
                      language: 'fa',
                      activeFont: prev.activeFont.includes('Lora') ? "'Vazirmatn', sans-serif" : prev.activeFont,
                      updatedAt: new Date().toISOString()
                    }))
                  }
                  className={`flex-1 py-2 text-xs rounded border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    novel.language === 'fa'
                      ? 'border-primary bg-primary/10 text-foreground font-semibold'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {novel.language === 'fa' && <Check className="w-3.5 h-3.5 text-primary" />}
                  <span>فارسی (راست‌چین / RTL)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Page Numbering & Typography Settings */}
          <div className="space-y-3 pt-2 border-t border-border">
            <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground block">
              {language === 'fa' ? 'شماره‌گذاری صفحات و چیدمان پاراگراف' : 'Page Numbering & Indentation'}
            </label>

            <div className="space-y-3">
              <label className="flex items-center gap-2.5 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={novel.pageNumbering}
                  onChange={e =>
                    onUpdateNovel(prev => ({
                      ...prev,
                      pageNumbering: e.target.checked,
                      updatedAt: new Date().toISOString()
                    }))
                  }
                  className="rounded text-primary focus:ring-ring"
                />
                <span>{language === 'fa' ? 'فعال بودن شماره صفحه در کتاب و خروجی‌ها' : 'Display page numbers on pages & exports'}</span>
              </label>

              {novel.pageNumbering && (
                <div className="pl-6">
                  <label className="text-[11px] text-muted-foreground block mb-1">
                    {language === 'fa' ? 'محل قرارگیری شماره صفحه' : 'Page Number Position'}
                  </label>
                  <select
                    value={novel.pageNumberPosition}
                    onChange={e =>
                      onUpdateNovel(prev => ({
                        ...prev,
                        pageNumberPosition: e.target.value as any,
                        updatedAt: new Date().toISOString()
                      }))
                    }
                    className="text-xs bg-background border border-input rounded px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    <option value="bottom-center">{language === 'fa' ? 'پایین - وسط صفحه' : 'Bottom Center'}</option>
                    <option value="bottom-right">{language === 'fa' ? 'پایین - گوشه صفحه' : 'Bottom Right'}</option>
                    <option value="top-center">{language === 'fa' ? 'بالا - وسط سربرگ' : 'Top Center'}</option>
                    <option value="top-right">{language === 'fa' ? 'بالا - گوشه سربرگ' : 'Top Right'}</option>
                  </select>
                </div>
              )}

              <label className="flex items-center gap-2.5 text-xs text-foreground cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={novel.paragraphIndent}
                  onChange={e =>
                    onUpdateNovel(prev => ({
                      ...prev,
                      paragraphIndent: e.target.checked,
                      updatedAt: new Date().toISOString()
                    }))
                  }
                  className="rounded text-primary focus:ring-ring"
                />
                <span>{language === 'fa' ? 'فرورفتگی خط اول پاراگراف (First-line Indent)' : 'Indent first line of paragraphs (Book typesetting standard)'}</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-border bg-muted/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-primary text-primary-foreground font-medium text-xs rounded hover:opacity-90 transition cursor-pointer"
          >
            {language === 'fa' ? 'ذخیره و تایید' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
