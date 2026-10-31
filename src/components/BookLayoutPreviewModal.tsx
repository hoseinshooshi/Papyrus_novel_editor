import React, { useRef, useState, useMemo } from 'react';
import { NovelProject } from '../types/novel';
import {
  Book,
  Download,
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Layout,
  Sliders,
  Check
} from 'lucide-react';
import { PapyrusLogo } from './PapyrusLogo';

interface BookLayoutPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  novel: NovelProject;
  onExportPdf: () => void;
  onExportDocx: () => void;
  onExportEpub: () => void;
  onExportKindle: () => void;
  language: 'en' | 'fa';
}

interface RenderedPage {
  pageNumber: number;
  chapterTitle?: string;
  chapterIndex?: number;
  isCover?: boolean;
  isChapterOpening?: boolean;
  paragraphs: string[];
}

export const BookLayoutPreviewModal: React.FC<BookLayoutPreviewModalProps> = ({
  isOpen,
  onClose,
  novel,
  onExportPdf,
  onExportDocx,
  onExportEpub,
  onExportKindle,
  language
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'scroll' | 'spread'>('scroll');
  const [currentPageSpread, setCurrentPageSpread] = useState<number>(0);

  // Paginate chapters cleanly so paragraphs/words NEVER overflow page bounds
  const pages: RenderedPage[] = useMemo(() => {
    const list: RenderedPage[] = [];

    // Page 1: Cover / Title Page
    list.push({
      pageNumber: 1,
      isCover: true,
      paragraphs: []
    });

    let currentPg = 2;

    novel.chapters.forEach((chap, cIdx) => {
      // Clean paragraphs from chapter content
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = chap.content;
      const pElements = tempDiv.querySelectorAll('p, h1, h2, h3, div');
      const rawParas: string[] = [];

      if (pElements.length > 0) {
        pElements.forEach(p => {
          const t = p.textContent?.trim();
          if (t) rawParas.push(t);
        });
      } else {
        const text = tempDiv.textContent?.trim() || '';
        text.split('\n').forEach(s => {
          if (s.trim()) rawParas.push(s.trim());
        });
      }

      if (rawParas.length === 0) {
        rawParas.push(language === 'fa' ? 'متن این فصل هنوز نوشته نشده است...' : 'This chapter is still empty...');
      }

      // Split paragraphs across pages
      // On an A5/digest book page at 16-18px font with 1.8 line height:
      // Opening chapter page has room for ~250 words (~2-3 paras), subsequent pages fit ~350-400 words (~3-4 paras).
      let currentWordCount = 0;
      let currentPageParas: string[] = [];
      let isFirstPageOfChapter = true;
      const maxWordsFirstPage = 260;
      const maxWordsNormalPage = 380;

      rawParas.forEach((para) => {
        const wordsInPara = para.split(/\s+/).length;
        const limit = isFirstPageOfChapter ? maxWordsFirstPage : maxWordsNormalPage;

        if (currentWordCount + wordsInPara > limit && currentPageParas.length > 0) {
          // Push current page
          list.push({
            pageNumber: currentPg++,
            chapterTitle: chap.title,
            chapterIndex: cIdx + 1,
            isChapterOpening: isFirstPageOfChapter,
            paragraphs: currentPageParas
          });
          currentPageParas = [para];
          currentWordCount = wordsInPara;
          isFirstPageOfChapter = false;
        } else {
          currentPageParas.push(para);
          currentWordCount += wordsInPara;
        }
      });

      if (currentPageParas.length > 0) {
        list.push({
          pageNumber: currentPg++,
          chapterTitle: chap.title,
          chapterIndex: cIdx + 1,
          isChapterOpening: isFirstPageOfChapter,
          paragraphs: currentPageParas
        });
      }
    });

    return list;
  }, [novel, language]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#2d2621]/95 text-[#ece5d8] backdrop-blur-md animate-in fade-in duration-200">
      {/* Top Action Toolbar */}
      <header className="px-6 py-3 border-b border-[#4a4039] bg-[#3a322c] flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <PapyrusLogo size="sm" variant="dark" motion="hover" />
          <div>
            <h2 className="font-serif font-bold text-sm text-[#ece5d8] flex items-center gap-2">
              {language === 'fa' ? 'پیش‌نمایش صفحه‌بندی کتاب و صحافی' : 'Book Layout, Typesetting & Margin Preview'}
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#59493e] text-[#ece5d8] font-mono">
                {pages.length} {language === 'fa' ? 'صفحه صحافی‌شده' : 'Typeset Pages'}
              </span>
            </h2>
            <p className="text-xs text-[#c5bcac]">
              {novel.title} • {novel.author} • {novel.language === 'fa' ? 'نسخه فارسی (RTL)' : 'English Edition (LTR)'}
            </p>
          </div>
        </div>

        {/* View Controls & Zoom */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#2d2621] rounded border border-[#4a4039] p-0.5 text-xs">
            <button
              onClick={() => setZoomLevel(Math.max(0.75, zoomLevel - 0.1))}
              className="p-1 hover:text-white transition"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 font-mono text-[11px] text-[#c5bcac]">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel(Math.min(1.4, zoomLevel + 0.1))}
              className="p-1 hover:text-white transition"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setViewMode(viewMode === 'scroll' ? 'spread' : 'scroll')}
            className={`px-2.5 py-1 rounded text-xs border border-[#4a4039] flex items-center gap-1.5 transition ${
              viewMode === 'spread' ? 'bg-[#c0a080] text-[#2d2621] font-semibold' : 'bg-[#2d2621] text-[#ece5d8] hover:bg-[#4a4039]'
            }`}
            title="Toggle Book Spread View (Two Pages Side-by-Side)"
          >
            <Layout className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {viewMode === 'spread'
                ? (language === 'fa' ? 'نمای ستونی' : 'Single Scroll')
                : (language === 'fa' ? 'نمای دوصفحه‌ای (کتاب)' : 'Book Spread')}
            </span>
          </button>
        </div>

        {/* Export Formats */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={onExportPdf}
            className="px-3 py-1.5 bg-[#c0a080] text-[#2d2621] text-xs font-semibold rounded hover:opacity-90 transition cursor-pointer flex items-center gap-1.5 shadow-xs"
            title="Download PDF format"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>

          <button
            onClick={onExportDocx}
            className="px-3 py-1.5 bg-[#4a4039] hover:bg-[#59493e] text-[#ece5d8] border border-[#59493e] text-xs font-medium rounded transition cursor-pointer flex items-center gap-1.5"
            title="Download Microsoft Word format"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Word (.docx)</span>
          </button>

          <button
            onClick={onExportEpub}
            className="px-3 py-1.5 bg-[#4a4039] hover:bg-[#59493e] text-[#ece5d8] border border-[#59493e] text-xs font-medium rounded transition cursor-pointer flex items-center gap-1.5"
            title="Download standard EPUB format"
          >
            <Book className="w-3.5 h-3.5" />
            <span>EPUB</span>
          </button>

          <button
            onClick={onExportKindle}
            className="px-3 py-1.5 bg-[#4a4039] hover:bg-[#59493e] text-[#ece5d8] border border-[#59493e] text-xs font-medium rounded transition cursor-pointer flex items-center gap-1.5"
            title="Download Amazon Kindle package"
          >
            <Book className="w-3.5 h-3.5" />
            <span>Kindle</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 text-[#c5bcac] hover:text-white rounded ml-2 cursor-pointer"
            title="Close Preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Pages Container */}
      <div className="flex-1 overflow-y-auto p-6 md:p-12 flex justify-center bg-[#231e1a]">
        <div
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top center' }}
          className={`transition-transform duration-150 flex ${
            viewMode === 'spread'
              ? 'flex-row flex-wrap justify-center gap-6 max-w-6xl'
              : 'flex-col items-center gap-10 max-w-3xl'
          }`}
        >
          {pages.map((pg) => {
            // Render Cover Page
            if (pg.isCover) {
              return (
                <div
                  key="cover-page"
                  className="w-[520px] h-[740px] bg-[#fffcf5] text-[#4a3f35] border border-[#dbd0ba] p-12 shadow-2xl rounded-xs flex flex-col justify-between text-center relative shrink-0 overflow-hidden box-border"
                  style={{ fontFamily: novel.activeFont }}
                >
                  {/* Decorative Border Frame */}
                  <div className="absolute inset-4 border border-[#a67c52]/30 pointer-events-none" />

                  {novel.coverImage ? (
                    <div className="my-auto flex flex-col items-center">
                      <img
                        src={novel.coverImage}
                        alt="Novel Cover"
                        className="max-h-80 object-contain rounded shadow-md border border-[#dbd0ba] mb-6"
                      />
                      <h1 className="text-3xl font-bold text-[#4a3f35] leading-tight mb-2">
                        {novel.title}
                      </h1>
                      {novel.subtitle && (
                        <p className="text-sm text-[#7d6b56] italic">{novel.subtitle}</p>
                      )}
                    </div>
                  ) : (
                    <div className="my-auto space-y-6">
                      <div className="w-12 h-1 bg-[#a67c52] mx-auto mb-6" />
                      <h1 className="text-4xl font-bold text-[#4a3f35] tracking-tight leading-tight">
                        {novel.title}
                      </h1>
                      {novel.subtitle && (
                        <h3 className="text-lg text-[#7d6b56] italic font-light">
                          {novel.subtitle}
                        </h3>
                      )}
                      <div className="w-8 h-0.5 bg-[#a67c52]/40 mx-auto mt-6" />
                    </div>
                  )}

                  <div className="space-y-2 mt-auto flex flex-col items-center">
                    <PapyrusLogo size="xs" variant="light" />
                    <p className="text-base font-serif text-[#4a3f35] font-semibold">
                      {language === 'fa' ? `اثر: ${novel.author}` : `By ${novel.author}`}
                    </p>
                    <p className="text-[11px] text-[#7d6b56] font-mono">
                      {novel.genre} • Papyrus Novelist Edition
                    </p>
                  </div>
                </div>
              );
            }

            // Standard Book Text Page
            return (
              <div
                key={`page-${pg.pageNumber}`}
                dir={novel.language === 'fa' ? 'rtl' : 'ltr'}
                className="w-[520px] h-[740px] bg-[#fffcf5] text-[#4a3f35] border border-[#dbd0ba] p-10 md:p-12 shadow-2xl rounded-xs flex flex-col justify-between relative shrink-0 overflow-hidden box-border"
                style={{
                  fontFamily: novel.activeFont,
                  fontSize: `${Math.min(novel.fontSize || 16, 16)}px`,
                  lineHeight: novel.lineSpacing || 1.8
                }}
              >
                {/* Running Header */}
                <div className="text-[10px] font-serif uppercase tracking-widest text-[#a67c52]/80 pb-2 border-b border-[#dbd0ba]/60 flex items-center justify-between mb-4 select-none">
                  <span className="truncate max-w-[200px]">{novel.title}</span>
                  <span className="italic truncate max-w-[200px]">{pg.chapterTitle}</span>
                </div>

                {/* Chapter Title if Opening Page */}
                {pg.isChapterOpening && (
                  <div className="mb-5 text-center shrink-0">
                    <span className="text-[11px] font-mono uppercase tracking-widest text-[#a67c52] block mb-1">
                      {novel.language === 'fa' ? `بخش ${pg.chapterIndex}` : `Chapter ${pg.chapterIndex}`}
                    </span>
                    <h2 className="text-xl font-serif font-bold text-[#4a3f35] mb-2">
                      {pg.chapterTitle}
                    </h2>
                    <div className="w-8 h-0.5 bg-[#a67c52]/40 mx-auto" />
                  </div>
                )}

                {/* Prose Content (Strictly fitted within page height) */}
                <div className="flex-1 overflow-hidden space-y-3 novel-prose text-[#2d2621]">
                  {pg.paragraphs.map((para, pIdx) => (
                    <p
                      key={pIdx}
                      className={
                        novel.paragraphIndent && !(pg.isChapterOpening && pIdx === 0)
                          ? 'indent-6'
                          : 'indent-0'
                      }
                      style={{ textAlign: 'justify', textJustify: 'inter-word' }}
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {/* Running Footer with Page Number */}
                {novel.pageNumbering && (
                  <div
                    className={`pt-3 border-t border-[#dbd0ba]/40 text-[11px] text-[#7d6b56] font-mono mt-3 select-none flex ${
                      novel.pageNumberPosition === 'bottom-right'
                        ? 'justify-end'
                        : novel.pageNumberPosition === 'top-right'
                        ? 'justify-end'
                        : 'justify-center'
                    }`}
                  >
                    <span>— {pg.pageNumber} —</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
