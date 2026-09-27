import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Replace,
  ChevronDown,
  ChevronUp,
  X,
  CaseSensitive,
  Check,
  WholeWord
} from 'lucide-react';

interface DocumentFindReplaceProps {
  isOpen: boolean;
  initialMode: 'find' | 'replace';
  onClose: () => void;
  editorRef: React.RefObject<HTMLDivElement | null>;
  onContentChange: () => void;
  language: 'en' | 'fa';
}

export const DocumentFindReplace: React.FC<DocumentFindReplaceProps> = ({
  isOpen,
  initialMode,
  onClose,
  editorRef,
  onContentChange,
  language
}) => {
  const [mode, setMode] = useState<'find' | 'replace'>(initialMode);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [matchCount, setMatchCount] = useState(0);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const findInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        findInputRef.current?.focus();
        findInputRef.current?.select();
      }, 50);
      countMatches(findText);
    }
  }, [isOpen]);

  useEffect(() => {
    countMatches(findText);
  }, [findText, matchCase, wholeWord]);

  const countMatches = (query: string) => {
    if (!query.trim() || !editorRef.current) {
      setMatchCount(0);
      setCurrentMatchIndex(0);
      return;
    }

    try {
      const text = editorRef.current.innerText || '';
      let pattern = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (wholeWord) {
        pattern = `\\b${pattern}\\b`;
      }
      const regex = new RegExp(pattern, matchCase ? 'g' : 'gi');
      const matches = text.match(regex);
      const count = matches ? matches.length : 0;
      setMatchCount(count);
      if (count > 0 && currentMatchIndex === 0) {
        setCurrentMatchIndex(1);
      } else if (count === 0) {
        setCurrentMatchIndex(0);
      }
    } catch {
      setMatchCount(0);
    }
  };

  const handleFindNext = (backwards = false) => {
    if (!findText.trim()) return;

    // Use native window.find API
    const found = (window as unknown as { find: (text: string, caseSensitive?: boolean, backwards?: boolean, wrapAround?: boolean, wholeWord?: boolean) => boolean }).find?.(
      findText,
      matchCase,
      backwards,
      true,
      wholeWord
    );

    if (found) {
      if (matchCount > 0) {
        setCurrentMatchIndex(prev => {
          if (backwards) {
            return prev <= 1 ? matchCount : prev - 1;
          } else {
            return prev >= matchCount ? 1 : prev + 1;
          }
        });
      }
    } else {
      setStatusMessage(language === 'fa' ? 'موردی یافت نشد' : 'No matches found');
      setTimeout(() => setStatusMessage(null), 2500);
    }
  };

  const handleReplaceSingle = () => {
    if (!findText.trim()) return;
    const selection = window.getSelection();

    // Check if current selection matches findText
    if (selection && !selection.isCollapsed) {
      const selected = selection.toString();
      const isMatch = matchCase
        ? selected === findText
        : selected.toLowerCase() === findText.toLowerCase();

      if (isMatch) {
        document.execCommand('insertText', false, replaceText);
        onContentChange();
        handleFindNext(false);
        countMatches(findText);
        return;
      }
    }

    // If selection wasn't on match, find next and prompt or replace
    handleFindNext(false);
    const updatedSelection = window.getSelection();
    if (updatedSelection && !updatedSelection.isCollapsed) {
      document.execCommand('insertText', false, replaceText);
      onContentChange();
      countMatches(findText);
    }
  };

  const handleReplaceAll = () => {
    if (!findText.trim() || !editorRef.current) return;

    try {
      const flags = matchCase ? 'g' : 'gi';
      let pattern = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (wholeWord) {
        pattern = `\\b${pattern}\\b`;
      }
      const regex = new RegExp(pattern, flags);

      let replacedCount = 0;
      const root = editorRef.current;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      let node: Node | null = walker.nextNode();

      while (node) {
        if (node.nodeValue && regex.test(node.nodeValue)) {
          const matches = node.nodeValue.match(regex);
          if (matches) replacedCount += matches.length;
          node.nodeValue = node.nodeValue.replace(regex, replaceText);
        }
        node = walker.nextNode();
      }

      onContentChange();
      countMatches(findText);

      const msg =
        language === 'fa'
          ? `${replacedCount} مورد جایگزین شد.`
          : `Replaced ${replacedCount} occurrence${replacedCount === 1 ? '' : 's'}.`;
      setStatusMessage(msg);
      setTimeout(() => setStatusMessage(null), 3000);
    } catch {
      setStatusMessage(language === 'fa' ? 'خطا در جایگزینی' : 'Error replacing');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      dir={language === 'fa' ? 'rtl' : 'ltr'}
      className="absolute top-12 right-4 sm:right-6 z-40 bg-card border border-border shadow-xl rounded-md p-3 w-80 sm:w-96 text-xs text-foreground font-sans transition-all animate-in fade-in slide-in-from-top-2 duration-150"
    >
      {/* Header Tabs */}
      <div className="flex items-center justify-between border-b border-border pb-2 mb-2.5">
        <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded">
          <button
            onClick={() => setMode('find')}
            className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition flex items-center gap-1 ${
              mode === 'find'
                ? 'bg-card text-foreground shadow-xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Search className="w-3.5 h-3.5 text-primary" />
            <span>{language === 'fa' ? 'جستجو (Ctrl+F)' : 'Find (Ctrl+F)'}</span>
          </button>
          <button
            onClick={() => setMode('replace')}
            className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition flex items-center gap-1 ${
              mode === 'replace'
                ? 'bg-card text-foreground shadow-xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Replace className="w-3.5 h-3.5 text-primary" />
            <span>{language === 'fa' ? 'جایگزینی (Ctrl+H)' : 'Replace (Ctrl+H)'}</span>
          </button>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer transition"
          title="Close (Esc)"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Find Input Row */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 bg-muted/30 border border-input rounded px-2.5 py-1.5 focus-within:ring-1 focus-within:ring-primary focus-within:border-primary">
          <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <input
            ref={findInputRef}
            type="text"
            value={findText}
            onChange={e => setFindText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                if (e.shiftKey) {
                  handleFindNext(true);
                } else {
                  handleFindNext(false);
                }
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
            placeholder={language === 'fa' ? 'یافتن کلمه یا عبارت...' : 'Find in document...'}
            className="w-full bg-transparent border-none text-xs text-foreground focus:outline-none placeholder:text-muted-foreground"
          />

          {findText && (
            <span className="text-[10px] font-mono text-muted-foreground shrink-0 px-1">
              {matchCount > 0 ? `${currentMatchIndex}/${matchCount}` : '0'}
            </span>
          )}

          <div className="flex items-center gap-0.5 shrink-0 border-l border-border pl-1 ml-0.5">
            <button
              onClick={() => handleFindNext(true)}
              className="p-0.5 rounded hover:bg-muted text-foreground cursor-pointer"
              title="Previous match (Shift+Enter)"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleFindNext(false)}
              className="p-0.5 rounded hover:bg-muted text-foreground cursor-pointer"
              title="Next match (Enter)"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Replace Input Row (if in replace mode) */}
        {mode === 'replace' && (
          <div className="flex items-center gap-1.5 bg-muted/30 border border-input rounded px-2.5 py-1.5 focus-within:ring-1 focus-within:ring-primary focus-within:border-primary">
            <Replace className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <input
              type="text"
              value={replaceText}
              onChange={e => setReplaceText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  handleReplaceSingle();
                } else if (e.key === 'Escape') {
                  onClose();
                }
              }}
              placeholder={language === 'fa' ? 'جایگزینی با...' : 'Replace with...'}
              className="w-full bg-transparent border-none text-xs text-foreground focus:outline-none placeholder:text-muted-foreground"
            />
          </div>
        )}

        {/* Options & Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {/* Toggles */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setMatchCase(!matchCase)}
              className={`px-1.5 py-1 rounded text-[11px] font-mono flex items-center gap-1 border transition cursor-pointer ${
                matchCase
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground'
              }`}
              title="Match Case (Aa)"
            >
              <CaseSensitive className="w-3.5 h-3.5" />
              <span>Aa</span>
            </button>

            <button
              onClick={() => setWholeWord(!wholeWord)}
              className={`px-1.5 py-1 rounded text-[11px] font-mono flex items-center gap-1 border transition cursor-pointer ${
                wholeWord
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground'
              }`}
              title="Whole Words Only"
            >
              <WholeWord className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'کلمه کامل' : 'Whole'}</span>
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5">
            {mode === 'find' ? (
              <button
                onClick={() => handleFindNext(false)}
                disabled={!findText.trim()}
                className="px-3 py-1 rounded bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium cursor-pointer transition disabled:opacity-50"
              >
                {language === 'fa' ? 'یافتن بعدی' : 'Find Next'}
              </button>
            ) : (
              <>
                <button
                  onClick={handleReplaceSingle}
                  disabled={!findText.trim()}
                  className="px-2.5 py-1 rounded bg-muted hover:bg-muted/80 text-foreground border border-border text-xs font-medium cursor-pointer transition disabled:opacity-50"
                >
                  {language === 'fa' ? 'جایگزینی' : 'Replace'}
                </button>
                <button
                  onClick={handleReplaceAll}
                  disabled={!findText.trim()}
                  className="px-2.5 py-1 rounded bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium cursor-pointer transition disabled:opacity-50"
                >
                  {language === 'fa' ? 'جایگزینی همه' : 'Replace All'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Status Message Notification */}
        {statusMessage && (
          <div className="text-[11px] font-medium text-primary bg-primary/10 border border-primary/20 px-2 py-1 rounded flex items-center gap-1 animate-in fade-in">
            <Check className="w-3 h-3 text-primary" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};
