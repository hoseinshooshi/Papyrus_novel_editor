import React, { useState } from 'react';
import { Search, Globe, ExternalLink, X, BookOpen, Sparkles, RefreshCw } from 'lucide-react';

interface QuickBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  language: 'en' | 'fa';
}

interface SearchPreset {
  title: string;
  titleFa: string;
  url: string;
  category: string;
}

const RESEARCH_PORTALS: SearchPreset[] = [
  {
    title: 'Wikipedia Encyclopedia',
    titleFa: 'دانشنامه ویکی‌پدیا',
    url: 'https://en.wikipedia.org/wiki/Special:Search?search=',
    category: 'General'
  },
  {
    title: 'Encyclopaedia Iranica',
    titleFa: 'ایرانیکا (فرهنگ و تاریخ ایران)',
    url: 'https://www.iranicaonline.org/?s=',
    category: 'Persian History'
  },
  {
    title: 'Merriam-Webster Dictionary & Thesaurus',
    titleFa: 'فرهنگ لغت مریام-وبستر',
    url: 'https://www.merriam-webster.com/dictionary/',
    category: 'Language'
  },
  {
    title: 'Vajehyab Persian Dictionary',
    titleFa: 'واژه‌یاب (دهخدا، معین و عمید)',
    url: 'https://vajehyab.com/?q=',
    category: 'Farsi Lexicon'
  },
  {
    title: 'Internet Archive Open Books',
    titleFa: 'آرشیو کتاب‌های تاریخی',
    url: 'https://archive.org/search.php?query=',
    category: 'Archives'
  },
  {
    title: 'Behind the Name (Character Names)',
    titleFa: 'ریشه‌یابی اسامی شخصیت‌ها',
    url: 'https://www.behindthename.com/names/search.php?terms=',
    category: 'Characters'
  }
];

export const QuickBrowserModal: React.FC<QuickBrowserProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
  language
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [activePortal, setActivePortal] = useState<SearchPreset>(
    language === 'fa' ? RESEARCH_PORTALS[3] : RESEARCH_PORTALS[0]
  );
  const [iframeUrl, setIframeUrl] = useState<string>('');

  if (!isOpen) return null;

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;
    const clean = encodeURIComponent(query.trim());
    setIframeUrl(`${activePortal.url}${clean}`);
  };

  const handlePresetSelect = (preset: SearchPreset) => {
    setActivePortal(preset);
    if (query.trim()) {
      setIframeUrl(`${preset.url}${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-4xl h-[85vh] rounded-lg shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-border bg-muted/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-primary/10 text-primary flex items-center justify-center font-bold">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-foreground text-sm flex items-center gap-2">
                {language === 'fa' ? 'کاوشگر و مرجع‌یاب سریع اینترنت' : 'Quick Literary Web Browser & Research'}
                <span className="text-xs px-2 py-0.5 rounded bg-primary/15 text-primary font-mono font-normal">
                  Novelist Tool
                </span>
              </h3>
              <p className="text-xs text-muted-foreground">
                {language === 'fa'
                  ? 'بررسی سریع وقایع تاریخی، اسامی، واژه‌ها و مراجع بدون ترک صفحه نوشتن'
                  : 'Look up historical facts, names, words, and references without breaking flow'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar & Research Portals */}
        <div className="p-4 border-b border-border bg-card space-y-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  language === 'fa'
                    ? 'واژه، شخصیت، واقعه تاریخی یا محل جغرافیایی را جستجو کنید...'
                    : 'Search historical term, character name, location, or artifact...'
                }
                className="w-full pl-9 pr-4 py-2 text-sm bg-background border border-input rounded focus:outline-none focus:ring-1 focus:ring-ring text-foreground"
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded hover:opacity-90 transition cursor-pointer flex items-center gap-1.5"
            >
              <Search className="w-4 h-4" />
              <span>{language === 'fa' ? 'جستجو' : 'Search'}</span>
            </button>
            {iframeUrl && (
              <a
                href={iframeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 border border-border bg-background hover:bg-muted text-foreground text-sm rounded flex items-center gap-1.5 transition"
                title="Open in new window"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="hidden sm:inline">{language === 'fa' ? 'باز کردن در پنجره جدید' : 'New Tab'}</span>
              </a>
            )}
          </form>

          {/* Quick presets */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-muted-foreground mr-1 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              {language === 'fa' ? 'درگاه‌ها:' : 'Portals:'}
            </span>
            {RESEARCH_PORTALS.map((portal) => {
              const isSelected = activePortal.title === portal.title;
              return (
                <button
                  key={portal.title}
                  onClick={() => handlePresetSelect(portal)}
                  className={`px-2.5 py-1 rounded text-xs transition cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                      : 'bg-muted hover:bg-muted/80 text-foreground border border-border/50'
                  }`}
                >
                  {language === 'fa' ? portal.titleFa : portal.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Browser Content Area */}
        <div className="flex-1 bg-background relative overflow-hidden flex flex-col items-center justify-center">
          {iframeUrl ? (
            <div className="w-full h-full flex flex-col">
              <div className="px-3 py-1 bg-muted/60 border-b border-border text-xs text-muted-foreground flex items-center justify-between">
                <span className="truncate max-w-xl font-mono text-[11px]">{iframeUrl}</span>
                <button
                  onClick={() => setIframeUrl(iframeUrl)}
                  className="hover:text-foreground p-1"
                  title="Reload"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>
              <iframe
                src={iframeUrl}
                sandbox="allow-scripts allow-same-origin allow-forms"
                className="w-full flex-1 border-0 bg-white"
                title="Quick Research Viewer"
              />
            </div>
          ) : (
            <div className="text-center p-8 max-w-md">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="font-serif font-bold text-foreground text-base mb-1">
                {language === 'fa' ? 'آماده برای کاوش ادبی' : 'Ready for Quick Literary Verification'}
              </h4>
              <p className="text-xs text-muted-foreground mb-4">
                {language === 'fa'
                  ? 'یک کلیدواژه را تایپ کنید و یکی از درگاه‌های ایرانیکا، واژه‌یاب یا دانشنامه را انتخاب نمایید.'
                  : 'Type a word or select a research portal above to check historical facts, terminology, or mythology while writing.'}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {['Astrolabe', 'Safavid Dynasty', 'Saffron Ink', 'Isfahan Bazaar', 'Chahar Bagh'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      setQuery(tag);
                      setIframeUrl(`${activePortal.url}${encodeURIComponent(tag)}`);
                    }}
                    className="px-2.5 py-1 text-xs rounded bg-muted hover:bg-accent text-foreground transition cursor-pointer"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
