import React, { useState } from 'react';
import { CharacterProfile } from '../types/novel';
import { User, Users, ChevronRight, Sparkles, BookOpen, Shield, HeartHandshake, Eye, EyeOff } from 'lucide-react';

interface CharacterSynopsisPopupProps {
  characters: CharacterProfile[];
  isOpen: boolean;
  onToggle: () => void;
  onSelectCharacter?: (char: CharacterProfile) => void;
  language: 'en' | 'fa';
}

export const CharacterSynopsisPopup: React.FC<CharacterSynopsisPopupProps> = ({
  characters,
  isOpen,
  onToggle,
  onSelectCharacter,
  language
}) => {
  const [selectedCharId, setSelectedCharId] = useState<string>(characters[0]?.id || '');
  const activeChar = characters.find((c) => c.id === selectedCharId) || characters[0];

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-6 right-6 z-40 bg-card border border-border text-foreground hover:bg-muted p-2.5 rounded-full shadow-lg flex items-center gap-2 text-xs font-medium transition group cursor-pointer"
        title="Open Character Synopsis Reference"
      >
        <div className="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center">
          <Users className="w-3.5 h-3.5" />
        </div>
        <span className="hidden sm:inline">
          {language === 'fa' ? 'شخصیت‌ها و خلاصه' : 'Characters & Synopsis'}
        </span>
        <span className="px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-mono">
          {characters.length}
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 w-96 bg-card/95 backdrop-blur-md border border-border text-card-foreground rounded-lg shadow-2xl flex flex-col max-h-[70vh] overflow-hidden animate-in slide-in-from-bottom-5 duration-200">
      {/* Header */}
      <div className="px-4 py-3 bg-muted/60 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          <h4 className="font-serif font-bold text-sm text-foreground">
            {language === 'fa' ? 'مرجع سریع شخصیت‌ها و پی‌رنگ' : 'Quick Character & Synopsis Reference'}
          </h4>
        </div>
        <button
          onClick={onToggle}
          className="text-muted-foreground hover:text-foreground p-1 rounded cursor-pointer"
          title="Minimize"
        >
          <EyeOff className="w-4 h-4" />
        </button>
      </div>

      {/* Character Selector Pills */}
      <div className="flex gap-1.5 p-2.5 overflow-x-auto border-b border-border/60 bg-background/50">
        {characters.map((char) => {
          const isSelected = char.id === activeChar?.id;
          return (
            <button
              key={char.id}
              onClick={() => setSelectedCharId(char.id)}
              className={`px-3 py-1 text-xs rounded-full whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-primary text-primary-foreground font-medium shadow-xs'
                  : 'bg-muted hover:bg-muted/80 text-foreground border border-border/40'
              }`}
            >
              <User className="w-3 h-3" />
              <span>{char.name}</span>
            </button>
          );
        })}
      </div>

      {/* Active Character Quick Card Details */}
      {activeChar ? (
        <div className="p-4 overflow-y-auto space-y-3.5 text-xs flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h5 className="font-serif font-bold text-base text-foreground flex items-center gap-1.5">
                {activeChar.name}
              </h5>
              <p className="text-[11px] text-muted-foreground font-medium capitalize">
                {activeChar.role} • {activeChar.archetype || (language === 'fa' ? 'بدون آرکی‌تایپ' : 'No Archetype')}
              </p>
            </div>
            {activeChar.tags && activeChar.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {activeChar.tags.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-1.5 py-0.5 bg-accent/30 text-foreground rounded text-[10px]"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Synopsis & Summary */}
          <div className="bg-background/80 p-2.5 rounded border border-border/60">
            <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-1">
              {language === 'fa' ? 'خلاصه نقش در داستان' : 'Story Summary & Role'}
            </span>
            <p className="text-foreground leading-relaxed">
              {activeChar.summary || (language === 'fa' ? 'هنوز خلاصه‌ای ثبت نشده است.' : 'No summary recorded.')}
            </p>
          </div>

          {/* Core Motivation & Conflict */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-muted/30 p-2 rounded border border-border/40">
              <span className="text-[10px] font-semibold text-primary block mb-0.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {language === 'fa' ? 'انگیزه' : 'Motivation'}
              </span>
              <p className="text-foreground text-[11px] line-clamp-3">
                {activeChar.motivation || '—'}
              </p>
            </div>
            <div className="bg-muted/30 p-2 rounded border border-border/40">
              <span className="text-[10px] font-semibold text-destructive block mb-0.5 flex items-center gap-1">
                <Shield className="w-3 h-3" /> {language === 'fa' ? 'تضاد / کشمکش' : 'Conflict'}
              </span>
              <p className="text-foreground text-[11px] line-clamp-3">
                {activeChar.conflict || '—'}
              </p>
            </div>
          </div>

          {/* Appearance & Physical quirks */}
          {activeChar.appearance && (
            <div>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-0.5">
                {language === 'fa' ? 'ویژگی‌های ظاهری و رفتاری' : 'Appearance & Sensory Details'}
              </span>
              <p className="text-muted-foreground text-[11px] italic leading-normal">
                {activeChar.appearance}
              </p>
            </div>
          )}

          {/* Personality Traits */}
          {activeChar.personality && (
            <div>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-0.5">
                {language === 'fa' ? 'روان‌شناسی و رفتار' : 'Personality Traits'}
              </span>
              <p className="text-foreground text-[11px] leading-relaxed">
                {activeChar.personality}
              </p>
            </div>
          )}

          {/* Relationships with other cast members */}
          {activeChar.relationships && activeChar.relationships.length > 0 && (
            <div className="bg-muted/40 p-2.5 rounded border border-border/50 space-y-1">
              <span className="text-[10px] font-mono text-primary uppercase tracking-wider block font-semibold flex items-center gap-1">
                <HeartHandshake className="w-3 h-3" />
                {language === 'fa' ? 'روابط کلیدی:' : 'Key Relationships:'}
              </span>
              {activeChar.relationships.map((rel) => {
                const other = characters.find(c => c.id === rel.targetCharacterId);
                return (
                  <div key={rel.id} className="text-[11px] text-foreground">
                    <span className="font-semibold text-primary">↔ {other?.name || 'Unknown'}:</span>{' '}
                    <span className="italic text-muted-foreground">({rel.relationshipType})</span>{' '}
                    <span>{rel.description}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Notes */}
          {activeChar.notes && (
            <div className="bg-accent/15 p-2 rounded border border-accent/30 text-[11px] text-foreground">
              <span className="font-semibold text-primary block mb-0.5">
                {language === 'fa' ? 'یادداشت نویسنده:' : 'Writer Note:'}
              </span>
              {activeChar.notes}
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 text-center text-muted-foreground text-xs">
          {language === 'fa' ? 'شخصیتی یافت نشد.' : 'No characters created yet.'}
        </div>
      )}
    </div>
  );
};
