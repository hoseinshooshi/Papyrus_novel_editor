import React from 'react';
import { LookupDefinition } from '../types/novel';
import { BookOpen, Volume2, BookmarkPlus, ExternalLink, X } from 'lucide-react';

interface DefinitionPopupProps {
  definition: LookupDefinition | null;
  position: { top: number; left: number } | null;
  onClose: () => void;
  onAddAsResearchNote?: (def: LookupDefinition) => void;
  onOpenQuickBrowser?: (word: string) => void;
  language: 'en' | 'fa';
}

export const DefinitionPopup: React.FC<DefinitionPopupProps> = ({
  definition,
  position,
  onClose,
  onAddAsResearchNote,
  onOpenQuickBrowser,
  language
}) => {
  if (!definition || !position) return null;

  return (
    <div
      style={{
        top: `${Math.max(20, position.top)}px`,
        left: `${Math.max(10, Math.min(window.innerWidth - 340, position.left))}px`
      }}
      className="fixed z-50 w-80 bg-popover border border-border text-popover-foreground rounded-lg shadow-xl p-4 animate-in fade-in zoom-in-95 duration-150"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-border/60 pb-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-primary" />
          <h4 className="font-serif font-bold text-foreground text-sm leading-tight">
            {definition.word}
          </h4>
          {definition.phonetic && (
            <span className="text-xs text-muted-foreground font-mono">
              {definition.phonetic}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground p-0.5 rounded cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Meanings */}
      <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1 text-xs">
        {definition.meanings.map((m, idx) => (
          <div key={idx} className="space-y-1">
            <span className="inline-block text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 bg-muted rounded text-muted-foreground">
              {m.partOfSpeech}
            </span>
            <p className="text-foreground leading-relaxed">
              {m.definition}
            </p>
            {m.example && (
              <p className="text-muted-foreground italic pl-2 border-l-2 border-accent">
                "{m.example}"
              </p>
            )}
            {m.synonyms && m.synonyms.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-0.5">
                <span className="text-muted-foreground text-[10px]">
                  {language === 'fa' ? 'هم‌معنی:' : 'Synonyms:'}
                </span>
                {m.synonyms.map((s, sIdx) => (
                  <span
                    key={sIdx}
                    className="px-1.5 py-0.5 bg-background border border-border text-[10px] rounded text-foreground"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-3 pt-2.5 border-t border-border flex items-center justify-between gap-2 text-xs">
        {onAddAsResearchNote && (
          <button
            onClick={() => onAddAsResearchNote(definition)}
            className="flex items-center gap-1 text-primary hover:underline cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'افزودن به یادداشت‌ها' : 'Save as Note'}</span>
          </button>
        )}
        {onOpenQuickBrowser && (
          <button
            onClick={() => onOpenQuickBrowser(definition.word)}
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'جستجوی آنلاین' : 'Browse Web'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
