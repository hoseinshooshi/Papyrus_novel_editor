import React, { useRef, useState, useEffect } from 'react';
import { NovelProject, NovelChapter, LookupDefinition } from '../types/novel';
import { BUILT_IN_FONTS } from '../lib/initialData';
import { DocumentFindReplace } from './DocumentFindReplace';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Indent,
  Outdent,
  Highlighter,
  Palette,
  Maximize2,
  Minimize2,
  Search,
  Replace,
  Type,
  Heading1,
  Sparkles,
  Bookmark,
  Upload,
  ArrowDownAZ,
  ArrowUpZA,
  PaintBucket,
  Square,
  CaseSensitive,
  Sliders,
  ChevronDown,
  Check,
  Undo2,
  Redo2,
  MousePointerClick,
  CheckSquare,
  Quote
} from 'lucide-react';

interface NovelEditorProps {
  novel: NovelProject;
  activeChapter: NovelChapter | undefined;
  onUpdateChapter: (chapterId: string, updates: Partial<NovelChapter>) => void;
  onUpdateNovel: (updater: (prev: NovelProject) => NovelProject) => void;
  onWordLookup: (word: string, position: { top: number; left: number }) => void;
  onOpenQuickBrowser: (word?: string) => void;
  onOpenFontManager: () => void;
  language: 'en' | 'fa';
}

const FONT_SIZES = [9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72];

const TEXT_COLORS = [
  { name: 'Default Dark', color: '#4a3f35' },
  { name: 'Pure Black', color: '#000000' },
  { name: 'Burgundy Crimson', color: '#991b1b' },
  { name: 'Rust Amber', color: '#c2410c' },
  { name: 'Forest Green', color: '#166534' },
  { name: 'Navy Blue', color: '#1e40af' },
  { name: 'Imperial Purple', color: '#6b21a8' },
  { name: 'Slate Gray', color: '#64748b' },
];

const HIGHLIGHT_COLORS = [
  { name: 'No Color', color: 'transparent', isClear: true },
  { name: 'Warm Amber', color: '#fef08a' },
  { name: 'Lemon Yellow', color: '#fde047' },
  { name: 'Soft Sage', color: '#bbf7d0' },
  { name: 'Sky Cyan', color: '#bae6fd' },
  { name: 'Rose Petal', color: '#fbcfe8' },
  { name: 'Lavender Mist', color: '#e9d5ff' },
  { name: 'Tangerine', color: '#fed7aa' },
];

export const NovelEditor: React.FC<NovelEditorProps> = ({
  novel,
  activeChapter,
  onUpdateChapter,
  onUpdateNovel,
  onWordLookup,
  onOpenQuickBrowser,
  onOpenFontManager,
  language
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isDistractionFree, setIsDistractionFree] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);

  // Active popover menus
  const [activeMenu, setActiveMenu] = useState<
    'textColor' | 'highlightColor' | 'changeCase' | 'spacing' | 'shading' | 'sort' | 'select' | null
  >(null);

  // Find & Replace
  const [isFindReplaceOpen, setIsFindReplaceOpen] = useState(false);
  const [findReplaceMode, setFindReplaceMode] = useState<'find' | 'replace'>('find');

  // Temporary toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Sync content into contentEditable
  useEffect(() => {
    if (editorRef.current && activeChapter) {
      if (editorRef.current.innerHTML !== activeChapter.content) {
        editorRef.current.innerHTML = activeChapter.content;
        updateCounts();
      }
    }
  }, [activeChapter?.id]);

  // Close menus on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement)?.closest('.editor-popover-container')) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const updateCounts = () => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || '';
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setWordCount(words);
    setCharCount(text.length);

    if (activeChapter && activeChapter.wordCount !== words) {
      onUpdateChapter(activeChapter.id, {
        wordCount: words,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const handleInput = () => {
    if (!editorRef.current || !activeChapter) return;
    const html = editorRef.current.innerHTML;
    updateCounts();
    onUpdateChapter(activeChapter.id, {
      content: html,
      updatedAt: new Date().toISOString()
    });
  };

  // Text selection handler for instant word definition popup
  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    const selectedText = selection.toString().trim();
    // Only look up single words or short idioms (1 to 3 words)
    if (selectedText && selectedText.split(/\s+/).length <= 3) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      onWordLookup(selectedText, {
        top: rect.bottom + 8,
        left: rect.left
      });
    }
  };

  // Rich Text Exec Commands
  const formatDoc = (cmd: string, val: string | undefined = undefined) => {
    document.execCommand(cmd, false, val);
    if (editorRef.current) {
      handleInput();
    }
  };

  // Keyboard shortcut listener for Ctrl+B, Ctrl+I, Ctrl+U, Ctrl+F, Ctrl+H
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      const key = e.key.toLowerCase();
      if (key === 'b') {
        e.preventDefault();
        formatDoc('bold');
      } else if (key === 'i') {
        e.preventDefault();
        formatDoc('italic');
      } else if (key === 'u') {
        e.preventDefault();
        formatDoc('underline');
      } else if (key === 'f') {
        e.preventDefault();
        setFindReplaceMode('find');
        setIsFindReplaceOpen(true);
      } else if (key === 'h') {
        e.preventDefault();
        setFindReplaceMode('replace');
        setIsFindReplaceOpen(true);
      }
    }
  };

  // Font Typeface Change
  const handleFontChange = (fontFamily: string) => {
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) {
      document.execCommand('fontName', false, fontFamily);
      handleInput();
    }
    // Also set novel active font
    onUpdateNovel(prev => ({
      ...prev,
      activeFont: fontFamily,
      updatedAt: new Date().toISOString()
    }));
  };

  // Font Point Size Change
  const handleFontSizeChange = (sizePt: number) => {
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) {
      // Apply inline font size to selection
      const range = selection.getRangeAt(0);
      const span = document.createElement('span');
      span.style.fontSize = `${sizePt}pt`;
      try {
        range.surroundContents(span);
      } catch {
        document.execCommand('fontSize', false, '3');
      }
      handleInput();
      showToast(language === 'fa' ? `اندازه قلم ${sizePt}pt روی متن اعمال شد` : `Font size ${sizePt}pt applied to selection`);
    } else {
      onUpdateNovel(prev => ({
        ...prev,
        fontSize: sizePt,
        updatedAt: new Date().toISOString()
      }));
      showToast(language === 'fa' ? `اندازه قلم متن به ${sizePt}pt تغییر یافت` : `Document font size set to ${sizePt}pt`);
    }
  };

  const handleAdjustFontSize = (delta: number) => {
    const current = novel.fontSize || 18;
    const next = Math.max(8, Math.min(72, current + delta));
    handleFontSizeChange(next);
  };

  // Text Color & Highlight Color
  const handleApplyColor = (colorHex: string) => {
    formatDoc('foreColor', colorHex);
    setActiveMenu(null);
  };

  const handleApplyHighlight = (colorHex: string, isClear?: boolean) => {
    if (isClear) {
      document.execCommand('removeFormat', false);
    } else {
      document.execCommand('hiliteColor', false, colorHex);
      document.execCommand('backColor', false, colorHex);
    }
    handleInput();
    setActiveMenu(null);
  };

  // Change Case functionality
  const handleChangeCase = (caseType: 'sentence' | 'lower' | 'upper' | 'title' | 'toggle') => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      showToast(language === 'fa' ? 'ابتدا متنی را انتخاب کنید' : 'Please select text first');
      setActiveMenu(null);
      return;
    }

    const text = selection.toString();
    let transformed = text;

    switch (caseType) {
      case 'sentence':
        transformed = text.toLowerCase().replace(/(^\s*|\.\s*)([a-z\u00C0-\u00FF])/gi, (_, p1, p2) => p1 + p2.toUpperCase());
        break;
      case 'lower':
        transformed = text.toLowerCase();
        break;
      case 'upper':
        transformed = text.toUpperCase();
        break;
      case 'title':
        transformed = text.replace(/\b([a-z\u00C0-\u00FF])/gi, c => c.toUpperCase());
        break;
      case 'toggle':
        transformed = text
          .split('')
          .map(c => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
          .join('');
        break;
    }

    document.execCommand('insertText', false, transformed);
    handleInput();
    setActiveMenu(null);
  };

  // Sorting functionality
  const handleSortSelected = (direction: 'asc' | 'desc') => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      showToast(language === 'fa' ? 'لطفاً سطرهای مورد نظر را انتخاب کنید' : 'Select lines or list items to sort');
      setActiveMenu(null);
      return;
    }

    const text = selection.toString();
    const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length <= 1) {
      showToast(language === 'fa' ? 'حداقل ۲ سطر برای مرتب‌سازی انتخاب کنید' : 'Select at least 2 lines to sort');
      setActiveMenu(null);
      return;
    }

    const collator = new Intl.Collator(language === 'fa' ? 'fa' : 'en', { numeric: true, sensitivity: 'base' });
    lines.sort((a, b) => (direction === 'asc' ? collator.compare(a, b) : collator.compare(b, a)));

    document.execCommand('insertText', false, lines.join('\n'));
    handleInput();
    setActiveMenu(null);
    showToast(
      language === 'fa'
        ? `سطرها به صورت ${direction === 'asc' ? 'الفبا (صعودی)' : 'وارونه (نزولی)'} مرتب شدند`
        : `Sorted lines ${direction === 'asc' ? 'A → Z' : 'Z → A'}`
    );
  };

  // Shading & Borders
  const handleApplyShadingBorder = (type: 'callout' | 'frame' | 'pullquote' | 'shade' | 'clear', color?: string) => {
    setActiveMenu(null);
    const selection = window.getSelection();

    if (type === 'clear') {
      if (selection && !selection.isCollapsed) {
        document.execCommand('removeFormat');
      }
      handleInput();
      showToast(language === 'fa' ? 'سایه و کادر پاک شد' : 'Cleared shading & borders');
      return;
    }

    if (type === 'callout') {
      const selectedHtml = selection && !selection.isCollapsed ? selection.toString() : (language === 'fa' ? 'متن مهم یا یادداشت ویژه...' : 'Important callout or scene note...');
      formatDoc(
        'insertHTML',
        `<blockquote class="callout-box" style="margin: 1.2em 0; padding: 0.85em 1.2em; border-radius: 4px;">${selectedHtml}</blockquote>`
      );
    } else if (type === 'frame') {
      const selectedHtml = selection && !selection.isCollapsed ? selection.toString() : (language === 'fa' ? 'متن کادربندی‌شده...' : 'Framed paragraph content...');
      formatDoc(
        'insertHTML',
        `<div class="framed-box" style="margin: 1.2em 0; padding: 1em 1.2em; border-radius: 4px;">${selectedHtml}</div>`
      );
    } else if (type === 'pullquote') {
      const selectedHtml = selection && !selection.isCollapsed ? selection.toString() : (language === 'fa' ? 'جمله‌ای برجسته و به یادماندنی از رمان...' : 'A memorable excerpt or dramatic novel dialogue...');
      formatDoc(
        'insertHTML',
        `<div class="pull-quote" style="margin: 1.5em 0; font-style: italic; text-align: center;">${selectedHtml}</div>`
      );
    } else if (type === 'shade' && color) {
      const selectedHtml = selection && !selection.isCollapsed ? selection.toString() : (language === 'fa' ? 'متن سایه‌دار...' : 'Shaded paragraph text...');
      formatDoc(
        'insertHTML',
        `<div style="background-color: ${color}; padding: 0.85em 1.2em; margin: 1em 0; border-radius: 4px; border: 1px solid var(--border);">${selectedHtml}</div>`
      );
    }
  };

  // Selection Tools
  const handleSelectTools = (type: 'all' | 'paragraph' | 'similar') => {
    setActiveMenu(null);
    if (!editorRef.current) return;

    if (type === 'all') {
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      showToast(language === 'fa' ? 'همه متن انتخاب شد (Ctrl+A)' : 'Selected all text (Ctrl+A)');
    } else if (type === 'paragraph') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        let node = sel.anchorNode;
        while (node && node !== editorRef.current && node.parentElement !== editorRef.current) {
          if (['P', 'DIV', 'H1', 'H2', 'H3', 'BLOCKQUOTE', 'LI'].includes(node.nodeName)) break;
          node = node.parentNode;
        }
        if (node && node !== editorRef.current) {
          const range = document.createRange();
          range.selectNodeContents(node);
          sel.removeAllRanges();
          sel.addRange(range);
          showToast(language === 'fa' ? 'پاراگراف فعلی انتخاب شد' : 'Selected current paragraph');
        }
      }
    } else if (type === 'similar') {
      const sel = window.getSelection();
      if (sel && sel.anchorNode?.parentElement) {
        const parentTag = sel.anchorNode.parentElement.tagName.toLowerCase();
        const matches = editorRef.current.getElementsByTagName(parentTag);
        showToast(
          language === 'fa'
            ? `${matches.length} مورد مشابه با قالب‌بندی «<${parentTag}>» در متن وجود دارد`
            : `Found ${matches.length} items with similar <${parentTag}> formatting in chapter`
        );
      }
    }
  };

  // Spacing adjustments
  const handleLineSpacingChange = (spacing: number) => {
    onUpdateNovel(prev => ({
      ...prev,
      lineSpacing: spacing,
      updatedAt: new Date().toISOString()
    }));
    setActiveMenu(null);
    showToast(language === 'fa' ? `فاصله خطوط به ${spacing} تنظیم شد` : `Line spacing set to ${spacing}`);
  };

  const handleParagraphSpacing = (action: 'before' | 'after' | 'indent') => {
    if (action === 'indent') {
      onUpdateNovel(prev => ({
        ...prev,
        paragraphIndent: !prev.paragraphIndent,
        updatedAt: new Date().toISOString()
      }));
      showToast(
        language === 'fa'
          ? novel.paragraphIndent
            ? 'تورفتگی سطر اول غیرفعال شد'
            : 'تورفتگی سطر اول فعال شد'
          : novel.paragraphIndent
          ? 'First-line indent disabled'
          : 'First-line indent enabled'
      );
    } else if (action === 'before' || action === 'after') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && editorRef.current) {
        let node = sel.anchorNode;
        while (node && node !== editorRef.current && node.parentElement !== editorRef.current) {
          if (['P', 'DIV', 'H1', 'H2', 'H3', 'BLOCKQUOTE'].includes(node.nodeName)) break;
          node = node.parentNode;
        }
        if (node && (node as HTMLElement).style) {
          const el = node as HTMLElement;
          if (action === 'before') {
            el.style.marginTop = el.style.marginTop === '1.5em' ? '0' : '1.5em';
          } else {
            el.style.marginBottom = el.style.marginBottom === '1.5em' ? '0' : '1.5em';
          }
          handleInput();
        }
      }
    }
    setActiveMenu(null);
  };

  // Insert Chapter Title Placement
  const insertChapterHeader = () => {
    if (!activeChapter) return;
    formatDoc(
      'insertHTML',
      `<h2 style="text-align: center; margin-top: 1.5em; margin-bottom: 1em; font-size: 1.8em; font-weight: bold; color: var(--foreground);">${activeChapter.title}</h2>`
    );
  };

  // Insert Subtitle / Section Heading
  const insertSectionTitle = () => {
    formatDoc(
      'insertHTML',
      `<h3 style="text-align: center; margin-top: 1.2em; margin-bottom: 0.8em; font-size: 1.3em; font-style: italic; color: var(--muted-foreground);">~ * ~</h3>`
    );
  };

  // Easy adding PS (Postscript / پی‌نوشت)
  const insertPostscript = () => {
    formatDoc(
      'insertHTML',
      `<div class="no-indent" style="margin-top: 2em; padding-top: 1em; border-top: 1px dashed var(--border); font-style: italic; color: var(--muted-foreground);"><strong>${
        language === 'fa' ? 'پی‌نوشت (P.S.):' : 'P.S. (Postscript):'
      }</strong> </div>`
    );
  };

  if (!activeChapter) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background text-muted-foreground p-8">
        <p className="font-serif italic text-base">
          {language === 'fa' ? 'لطفاً فصلی را برای نوشتن انتخاب کنید...' : 'Select or create a chapter to begin writing...'}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`flex-1 flex flex-col overflow-hidden bg-background transition-all ${
        isDistractionFree ? 'fixed inset-0 z-50 bg-[#fffcf5] dark:bg-[#2d2621]' : 'relative'
      }`}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 bg-primary text-primary-foreground px-3 py-1.5 rounded shadow-lg text-xs font-medium flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1">
          <Check className="w-3.5 h-3.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Floating Find & Replace Modal */}
      <DocumentFindReplace
        isOpen={isFindReplaceOpen}
        initialMode={findReplaceMode}
        onClose={() => setIsFindReplaceOpen(false)}
        editorRef={editorRef}
        onContentChange={handleInput}
        language={language}
      />

      {/* Top Ribbon & Formatting Bar */}
      <div className="px-3 py-1.5 bg-card border-b border-border flex flex-wrap items-center justify-between gap-1.5 text-xs select-none">
        {/* Left Toolbar Cluster */}
        <div className="flex items-center gap-1 flex-wrap">
          {/* Undo / Redo */}
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => formatDoc('undo')}
              className="p-1 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('redo')}
              className="p-1 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="w-px h-4 bg-border mx-0.5" />

          {/* 1. Font Typeface Dropdown */}
          <div className="flex items-center gap-1 bg-muted/80 border border-border rounded px-2 py-0.5">
            <Type className="w-3.5 h-3.5 text-primary shrink-0" />
            <select
              value={novel.activeFont}
              onChange={e => handleFontChange(e.target.value)}
              className="text-xs bg-transparent text-foreground focus:outline-none cursor-pointer max-w-[130px] truncate py-0.5"
              title="Font Typeface"
            >
              <optgroup label={language === 'fa' ? 'فونت‌های پیش‌فرض' : 'Standard Fonts'}>
                {BUILT_IN_FONTS.map(f => (
                  <option key={f.fontFamily} value={f.fontFamily}>
                    {f.name}
                  </option>
                ))}
              </optgroup>
              {(novel.customFonts || []).length > 0 && (
                <optgroup label={language === 'fa' ? 'فونت‌های شما (آپلودشده)' : 'Your Uploaded Fonts'}>
                  {novel.customFonts.map(f => {
                    const ext = f.fileName?.split('.').pop()?.toUpperCase() || (f.format ? f.format.toUpperCase() : 'TTF');
                    return (
                      <option key={f.fontFamily} value={f.fontFamily}>
                        ★ {f.name} ({ext})
                      </option>
                    );
                  })}
                </optgroup>
              )}
            </select>

            <button
              onClick={onOpenFontManager}
              className="p-0.5 hover:text-primary transition cursor-pointer text-muted-foreground ml-0.5"
              title="Upload Font (.ttf/.otf) or Add Web Font"
            >
              <Upload className="w-3 h-3" />
            </button>
          </div>

          {/* 2. Font Size Dropdown & Stepper */}
          <div className="flex items-center bg-muted/80 border border-border rounded px-1.5 py-0.5">
            <button
              onClick={() => handleAdjustFontSize(-1)}
              className="px-1 text-xs font-bold text-muted-foreground hover:text-foreground transition cursor-pointer"
              title="Decrease Font Size"
            >
              A-
            </button>

            <select
              value={novel.fontSize || 18}
              onChange={e => handleFontSizeChange(Number(e.target.value))}
              className="text-xs font-mono bg-transparent text-foreground focus:outline-none cursor-pointer px-1 py-0.5 text-center"
              title="Font Size (pt)"
            >
              {FONT_SIZES.map(sz => (
                <option key={sz} value={sz}>
                  {sz} pt
                </option>
              ))}
            </select>

            <button
              onClick={() => handleAdjustFontSize(1)}
              className="px-1 text-xs font-bold text-muted-foreground hover:text-foreground transition cursor-pointer"
              title="Increase Font Size"
            >
              A+
            </button>
          </div>

          <span className="w-px h-4 bg-border mx-0.5" />

          {/* 3. Text Styles: Bold, Italic, Underline */}
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => formatDoc('bold')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Bold (Ctrl + B)"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('italic')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Italic (Ctrl + I)"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('underline')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Underline (Ctrl + U)"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>

            {/* Strikethrough, Subscript, Superscript */}
            <button
              onClick={() => formatDoc('strikeThrough')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Strikethrough"
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('subscript')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Subscript"
            >
              <Subscript className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('superscript')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Superscript"
            >
              <Superscript className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="w-px h-4 bg-border mx-0.5" />

          {/* 4. Text Highlight & Color */}
          <div className="flex items-center gap-0.5 editor-popover-container relative">
            {/* Font Color */}
            <div className="relative">
              <button
                onClick={() => setActiveMenu(activeMenu === 'textColor' ? null : 'textColor')}
                className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer flex items-center gap-0.5"
                title="Font Text Color"
              >
                <Palette className="w-3.5 h-3.5 text-primary" />
                <ChevronDown className="w-2.5 h-2.5 text-muted-foreground" />
              </button>

              {activeMenu === 'textColor' && (
                <div
                  dir={language === 'fa' ? 'rtl' : 'ltr'}
                  className="absolute top-full left-0 mt-1 z-50 bg-card border border-border shadow-xl rounded-md p-2.5 w-44 animate-in fade-in"
                >
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-1.5">
                    {language === 'fa' ? 'رنگ قلم متن' : 'Text Color'}
                  </span>
                  <div className="grid grid-cols-4 gap-1.5 mb-2">
                    {TEXT_COLORS.map(c => (
                      <button
                        key={c.color}
                        onClick={() => handleApplyColor(c.color)}
                        style={{ backgroundColor: c.color }}
                        className="w-7 h-7 rounded border border-border hover:scale-110 transition cursor-pointer shadow-xs"
                        title={c.name}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 pt-1.5 border-t border-border">
                    <span className="text-[10px] text-muted-foreground">{language === 'fa' ? 'دلخواه:' : 'Custom:'}</span>
                    <input
                      type="color"
                      onChange={e => handleApplyColor(e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border-none bg-transparent"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Text Highlight Color */}
            <div className="relative">
              <button
                onClick={() => setActiveMenu(activeMenu === 'highlightColor' ? null : 'highlightColor')}
                className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer flex items-center gap-0.5"
                title="Text Highlight Color"
              >
                <Highlighter className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <ChevronDown className="w-2.5 h-2.5 text-muted-foreground" />
              </button>

              {activeMenu === 'highlightColor' && (
                <div
                  dir={language === 'fa' ? 'rtl' : 'ltr'}
                  className="absolute top-full left-0 mt-1 z-50 bg-card border border-border shadow-xl rounded-md p-2.5 w-44 animate-in fade-in"
                >
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-1.5">
                    {language === 'fa' ? 'رنگ هایلایت' : 'Highlight Color'}
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {HIGHLIGHT_COLORS.map(c => (
                      <button
                        key={c.name}
                        onClick={() => handleApplyHighlight(c.color, c.isClear)}
                        style={{ backgroundColor: c.isClear ? 'var(--muted)' : c.color }}
                        className="w-7 h-7 rounded border border-border hover:scale-110 transition cursor-pointer flex items-center justify-center text-[10px] shadow-xs"
                        title={c.name}
                      >
                        {c.isClear && <span className="text-[9px] text-muted-foreground">×</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 5. Change Case */}
            <div className="relative">
              <button
                onClick={() => setActiveMenu(activeMenu === 'changeCase' ? null : 'changeCase')}
                className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer flex items-center gap-0.5"
                title="Change Case (Sentence case, lower, UPPER, Title)"
              >
                <CaseSensitive className="w-3.5 h-3.5" />
                <ChevronDown className="w-2.5 h-2.5 text-muted-foreground" />
              </button>

              {activeMenu === 'changeCase' && (
                <div
                  dir={language === 'fa' ? 'rtl' : 'ltr'}
                  className="absolute top-full left-0 mt-1 z-50 bg-card border border-border shadow-xl rounded-md p-1.5 w-48 animate-in fade-in text-xs space-y-0.5"
                >
                  <button
                    onClick={() => handleChangeCase('sentence')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer"
                  >
                    Sentence case.
                  </button>
                  <button
                    onClick={() => handleChangeCase('lower')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer lowercase"
                  >
                    lowercase
                  </button>
                  <button
                    onClick={() => handleChangeCase('upper')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer uppercase"
                  >
                    UPPERCASE
                  </button>
                  <button
                    onClick={() => handleChangeCase('title')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer"
                  >
                    Capitalize Each Word
                  </button>
                  <button
                    onClick={() => handleChangeCase('toggle')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer"
                  >
                    tOGGLE cASE
                  </button>
                </div>
              )}
            </div>
          </div>

          <span className="w-px h-4 bg-border mx-0.5" />

          {/* 6. Alignment & Lists */}
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => formatDoc('justifyLeft')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Align Left"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('justifyCenter')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Align Center"
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('justifyRight')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Align Right"
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('justifyFull')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Justify"
            >
              <AlignJustify className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="w-px h-4 bg-border mx-0.5" />

          {/* 7. Bullets, Numbering & Indentation */}
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => formatDoc('insertUnorderedList')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Bullet List"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('insertOrderedList')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Numbered List"
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('outdent')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Decrease Indent"
            >
              <Outdent className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => formatDoc('indent')}
              className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer"
              title="Increase Indent"
            >
              <Indent className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="w-px h-4 bg-border mx-0.5" />

          {/* 8. Line & Paragraph Spacing, 9. Shading & Borders, 10. Sorting */}
          <div className="flex items-center gap-0.5 editor-popover-container relative">
            {/* Line & Paragraph Spacing */}
            <div className="relative">
              <button
                onClick={() => setActiveMenu(activeMenu === 'spacing' ? null : 'spacing')}
                className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer flex items-center gap-0.5"
                title="Line & Paragraph Spacing"
              >
                <Sliders className="w-3.5 h-3.5" />
                <ChevronDown className="w-2.5 h-2.5 text-muted-foreground" />
              </button>

              {activeMenu === 'spacing' && (
                <div
                  dir={language === 'fa' ? 'rtl' : 'ltr'}
                  className="absolute top-full left-0 mt-1 z-50 bg-card border border-border shadow-xl rounded-md p-2 w-52 animate-in fade-in text-xs space-y-1"
                >
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-1">
                    {language === 'fa' ? 'فاصله خطوط' : 'Line Spacing'}
                  </span>
                  {[1.0, 1.15, 1.5, 1.85, 2.0, 2.5].map(sp => (
                    <button
                      key={sp}
                      onClick={() => handleLineSpacingChange(sp)}
                      className={`w-full text-left px-2 py-1 rounded transition flex items-center justify-between cursor-pointer ${
                        novel.lineSpacing === sp ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted'
                      }`}
                    >
                      <span>
                        {sp === 1.0 ? '1.0 (Single)' : sp === 1.85 ? '1.85 (Book Standard)' : sp === 2.0 ? '2.0 (Double)' : `${sp}`}
                      </span>
                      {novel.lineSpacing === sp && <Check className="w-3.5 h-3.5 text-primary" />}
                    </button>
                  ))}

                  <div className="pt-1.5 border-t border-border mt-1 space-y-1">
                    <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block">
                      {language === 'fa' ? 'فاصله پاراگراف' : 'Paragraph Spacing'}
                    </span>
                    <button
                      onClick={() => handleParagraphSpacing('before')}
                      className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer"
                    >
                      {language === 'fa' ? 'افزودن فاصله قبل از پاراگراف' : 'Add Space Before Paragraph'}
                    </button>
                    <button
                      onClick={() => handleParagraphSpacing('after')}
                      className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer"
                    >
                      {language === 'fa' ? 'افزودن فاصله بعد از پاراگراف' : 'Add Space After Paragraph'}
                    </button>
                    <button
                      onClick={() => handleParagraphSpacing('indent')}
                      className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer flex items-center justify-between"
                    >
                      <span>{language === 'fa' ? 'تورفتگی سطر اول' : 'First-Line Paragraph Indent'}</span>
                      {novel.paragraphIndent && <Check className="w-3.5 h-3.5 text-primary" />}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Shading & Borders */}
            <div className="relative">
              <button
                onClick={() => setActiveMenu(activeMenu === 'shading' ? null : 'shading')}
                className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer flex items-center gap-0.5"
                title="Shading & Borders (Callouts, Quote Frame, Tinted Box)"
              >
                <PaintBucket className="w-3.5 h-3.5" />
                <ChevronDown className="w-2.5 h-2.5 text-muted-foreground" />
              </button>

              {activeMenu === 'shading' && (
                <div
                  dir={language === 'fa' ? 'rtl' : 'ltr'}
                  className="absolute top-full left-0 mt-1 z-50 bg-card border border-border shadow-xl rounded-md p-2 w-52 animate-in fade-in text-xs space-y-1"
                >
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-1">
                    {language === 'fa' ? 'کادر و کادربندی' : 'Borders & Frames'}
                  </span>
                  <button
                    onClick={() => handleApplyShadingBorder('callout')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer flex items-center gap-2"
                  >
                    <div className="w-3 h-3 bg-muted border-l-2 border-primary" />
                    <span>{language === 'fa' ? 'کادر یادداشت برجسته (Callout)' : 'Callout Box (Accent Border)'}</span>
                  </button>
                  <button
                    onClick={() => handleApplyShadingBorder('frame')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer flex items-center gap-2"
                  >
                    <Square className="w-3 h-3 text-muted-foreground" />
                    <span>{language === 'fa' ? 'کادر کامل دور متن (Framed)' : 'Framed Text Box'}</span>
                  </button>
                  <button
                    onClick={() => handleApplyShadingBorder('pullquote')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer flex items-center gap-2"
                  >
                    <Quote className="w-3 h-3 text-primary" />
                    <span>{language === 'fa' ? 'نقل‌قول رمان (Pull Quote)' : 'Novel Pull Quote'}</span>
                  </button>

                  <div className="pt-1.5 border-t border-border mt-1">
                    <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-1">
                      {language === 'fa' ? 'سایه پس‌زمینه پاراگراف' : 'Paragraph Shading Tint'}
                    </span>
                    <div className="grid grid-cols-4 gap-1.5 mb-1.5">
                      {[
                        { name: 'Parchment', color: '#fbf8f1' },
                        { name: 'Warm Cream', color: '#fdfbf7' },
                        { name: 'Sage Tint', color: '#f0fdf4' },
                        { name: 'Sky Mist', color: '#f0f9ff' },
                      ].map(s => (
                        <button
                          key={s.name}
                          onClick={() => handleApplyShadingBorder('shade', s.color)}
                          style={{ backgroundColor: s.color }}
                          className="w-7 h-7 rounded border border-border hover:scale-110 transition cursor-pointer shadow-xs"
                          title={s.name}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="pt-1 border-t border-border">
                    <button
                      onClick={() => handleApplyShadingBorder('clear')}
                      className="w-full text-left px-2 py-1 rounded hover:bg-destructive/10 text-destructive transition cursor-pointer"
                    >
                      {language === 'fa' ? 'حذف کادر و سایه' : 'Clear Borders & Shading'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Sorting (A-Z, Z-A) */}
            <div className="relative">
              <button
                onClick={() => setActiveMenu(activeMenu === 'sort' ? null : 'sort')}
                className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer flex items-center gap-0.5"
                title="Alphabetize / Sort Selected Lines or Lists"
              >
                <ArrowDownAZ className="w-3.5 h-3.5" />
                <ChevronDown className="w-2.5 h-2.5 text-muted-foreground" />
              </button>

              {activeMenu === 'sort' && (
                <div
                  dir={language === 'fa' ? 'rtl' : 'ltr'}
                  className="absolute top-full left-0 mt-1 z-50 bg-card border border-border shadow-xl rounded-md p-1.5 w-44 animate-in fade-in text-xs space-y-1"
                >
                  <button
                    onClick={() => handleSortSelected('asc')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer flex items-center gap-2"
                  >
                    <ArrowDownAZ className="w-3.5 h-3.5 text-primary" />
                    <span>{language === 'fa' ? 'مرتب‌سازی صعودی (A → Z)' : 'Sort Ascending (A → Z)'}</span>
                  </button>
                  <button
                    onClick={() => handleSortSelected('desc')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer flex items-center gap-2"
                  >
                    <ArrowUpZA className="w-3.5 h-3.5 text-primary" />
                    <span>{language === 'fa' ? 'مرتب‌سازی نزولی (Z → A)' : 'Sort Descending (Z → A)'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Select Tools */}
            <div className="relative">
              <button
                onClick={() => setActiveMenu(activeMenu === 'select' ? null : 'select')}
                className="p-1.5 rounded hover:bg-muted text-foreground transition cursor-pointer flex items-center gap-0.5"
                title="Selection Tools (Select All, Current Paragraph, Similar Formatting)"
              >
                <MousePointerClick className="w-3.5 h-3.5 text-primary" />
                <ChevronDown className="w-2.5 h-2.5 text-muted-foreground" />
              </button>

              {activeMenu === 'select' && (
                <div
                  dir={language === 'fa' ? 'rtl' : 'ltr'}
                  className="absolute top-full left-0 mt-1 z-50 bg-card border border-border shadow-xl rounded-md p-1.5 w-52 animate-in fade-in text-xs space-y-1"
                >
                  <button
                    onClick={() => handleSelectTools('all')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer flex items-center justify-between"
                  >
                    <span>{language === 'fa' ? 'انتخاب همه متن' : 'Select All'}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">Ctrl+A</span>
                  </button>
                  <button
                    onClick={() => handleSelectTools('paragraph')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer"
                  >
                    {language === 'fa' ? 'انتخاب پاراگراف فعلی' : 'Select Current Paragraph'}
                  </button>
                  <button
                    onClick={() => handleSelectTools('similar')}
                    className="w-full text-left px-2 py-1 rounded hover:bg-muted transition cursor-pointer"
                  >
                    {language === 'fa' ? 'انتخاب متن با قالب‌بندی مشابه' : 'Select Similar Formatting'}
                  </button>
                </div>
              )}
            </div>
          </div>

          <span className="w-px h-4 bg-border mx-0.5" />

          {/* Chapter Title, Scene Break, Postscript */}
          <div className="flex items-center gap-1">
            <button
              onClick={insertChapterHeader}
              className="px-2 py-1 rounded bg-muted hover:bg-muted/80 text-foreground transition cursor-pointer flex items-center gap-1 font-serif text-[11px]"
              title="Insert Chapter Title Heading"
            >
              <Heading1 className="w-3.5 h-3.5 text-primary" />
              <span>{language === 'fa' ? 'عنوان فصل' : 'Chapter Title'}</span>
            </button>

            <button
              onClick={insertSectionTitle}
              className="px-2 py-1 rounded bg-muted hover:bg-muted/80 text-foreground transition cursor-pointer flex items-center gap-1 font-serif text-[11px]"
              title="Insert Scene Break Ornament"
            >
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>{language === 'fa' ? 'جداکننده' : 'Break'}</span>
            </button>

            <button
              onClick={insertPostscript}
              className="px-2 py-1 rounded bg-muted hover:bg-muted/80 text-foreground transition cursor-pointer flex items-center gap-1 font-serif text-[11px]"
              title="Easy Add P.S. (Postscript / پی‌نوشت)"
            >
              <Bookmark className="w-3.5 h-3.5 text-primary" />
              <span>{language === 'fa' ? 'پی‌نوشت' : 'P.S.'}</span>
            </button>
          </div>
        </div>

        {/* Right Toolbar Cluster: Find, Replace, Quick Browser, Distraction-Free */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Find (Ctrl + F) */}
          <button
            onClick={() => {
              setFindReplaceMode('find');
              setIsFindReplaceOpen(true);
            }}
            className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer flex items-center gap-1"
            title="Find Text (Ctrl + F)"
          >
            <Search className="w-3.5 h-3.5 text-primary" />
            <span className="hidden md:inline font-mono text-[11px]">{language === 'fa' ? 'جستجو' : 'Find'}</span>
          </button>

          {/* Replace (Ctrl + H) */}
          <button
            onClick={() => {
              setFindReplaceMode('replace');
              setIsFindReplaceOpen(true);
            }}
            className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer flex items-center gap-1"
            title="Replace Text (Ctrl + H)"
          >
            <Replace className="w-3.5 h-3.5 text-primary" />
            <span className="hidden md:inline font-mono text-[11px]">{language === 'fa' ? 'جایگزینی' : 'Replace'}</span>
          </button>

          {/* Quick Literary Web Browser */}
          <button
            onClick={() => onOpenQuickBrowser()}
            className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
            title="Quick Literary Web Reference & Research"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Distraction-Free Zen Writing Mode */}
          <button
            onClick={() => setIsDistractionFree(!isDistractionFree)}
            className={`px-2.5 py-1 rounded text-xs transition cursor-pointer flex items-center gap-1.5 font-medium ${
              isDistractionFree
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-muted hover:bg-muted/80 text-foreground border border-border'
            }`}
            title="Distraction-Free Zen Writing Mode"
          >
            {isDistractionFree ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {language === 'fa' ? (isDistractionFree ? 'خروج از تمرکز' : 'حالت تمرکز') : isDistractionFree ? 'Exit Zen' : 'Distraction-Free'}
            </span>
          </button>
        </div>
      </div>

      {/* Chapter Synopsis Quick Toggle Ribbon */}
      <div className="px-6 py-2 bg-muted/30 border-b border-border/60 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-2 flex-1 mr-4">
          <span className="font-mono text-[10px] text-primary uppercase tracking-wider shrink-0">
            {language === 'fa' ? 'خلاصه صحنه / فصل:' : 'Scene Synopsis:'}
          </span>
          <input
            type="text"
            value={activeChapter.synopsis || ''}
            onChange={e =>
              onUpdateChapter(activeChapter.id, {
                synopsis: e.target.value,
                updatedAt: new Date().toISOString()
              })
            }
            placeholder={
              language === 'fa'
                ? 'خلاصه این فصل برای مراجعه سریع در هنگام نگارش...'
                : 'Brief summary of what happens in this chapter...'
            }
            className="w-full bg-transparent border-none text-foreground text-xs focus:outline-none placeholder:text-muted-foreground/60 italic"
          />
        </div>

        <div className="flex items-center gap-3 shrink-0 font-mono text-[11px]">
          <span>
            {wordCount.toLocaleString()} {language === 'fa' ? 'کلمه' : 'words'}
          </span>
          <span>•</span>
          <span>
            {charCount.toLocaleString()} {language === 'fa' ? 'نویسه' : 'chars'}
          </span>
        </div>
      </div>

      {/* Editor Main Canvas (Book Page Simulation) */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center bg-muted/30">
        <div
          dir={novel.language === 'fa' ? 'rtl' : 'ltr'}
          className="w-full max-w-3xl bg-card border border-border p-10 md:p-16 rounded-sm shadow-md min-h-[900px] flex flex-col relative focus-within:shadow-xl transition-shadow"
          style={{
            fontFamily: novel.activeFont,
            fontSize: `${novel.fontSize || 18}px`,
            lineHeight: novel.lineSpacing || 1.85
          }}
        >
          {/* Running Page Top Indicator */}
          <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest pb-4 mb-6 border-b border-border/40 flex items-center justify-between pointer-events-none select-none">
            <span>{novel.title}</span>
            <span className="text-primary font-medium">{activeChapter.title}</span>
          </div>

          {/* Chapter Title in Document */}
          <div className="mb-8 text-center">
            <input
              type="text"
              value={activeChapter.title}
              onChange={e =>
                onUpdateChapter(activeChapter.id, {
                  title: e.target.value,
                  updatedAt: new Date().toISOString()
                })
              }
              className="font-serif font-bold text-2xl md:text-3xl text-center text-foreground bg-transparent border-none focus:outline-none w-full pb-1"
            />
            <div className="w-12 h-0.5 bg-primary/40 mx-auto mt-2" />
          </div>

          {/* ContentEditable Prose Canvas */}
          <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            onMouseUp={handleMouseUp}
            onKeyDown={handleKeyDown}
            className={`flex-1 outline-none novel-prose text-foreground selection:bg-accent selection:text-foreground cursor-text min-h-[600px] ${
              novel.paragraphIndent ? '' : 'no-indent-prose'
            }`}
          />

          {/* Bottom Page Numbering Simulation */}
          {novel.pageNumbering && (
            <div
              className={`pt-6 border-t border-border/40 text-xs text-muted-foreground font-mono mt-8 select-none flex ${
                novel.pageNumberPosition === 'bottom-right'
                  ? 'justify-end'
                  : novel.pageNumberPosition === 'top-right'
                  ? 'justify-end'
                  : 'justify-center'
              }`}
            >
              <span>— {activeChapter.order} —</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
