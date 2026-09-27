import React, { useState } from 'react';
import { NovelProject, NovelChapter } from '../types/novel';
import {
  BookOpen,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
  Search,
  FolderOpen,
  MoreVertical,
  Sliders,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';

interface ChapterOrganizationSidebarProps {
  novel: NovelProject;
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  onUpdateNovel: (updater: (prev: NovelProject) => NovelProject) => void;
  onOpenSettings: () => void;
  language: 'en' | 'fa';
}

export const ChapterOrganizationSidebar: React.FC<ChapterOrganizationSidebarProps> = ({
  novel,
  activeChapterId,
  onSelectChapter,
  onUpdateNovel,
  onOpenSettings,
  language
}) => {
  const [searchFilter, setSearchFilter] = useState('');

  const handleAddChapter = () => {
    const chapterNum = novel.chapters.length + 1;
    const newChapter: NovelChapter = {
      id: `chap-${Date.now()}`,
      title: language === 'fa' ? `فصل ${chapterNum}: نام‌گذاری نشده` : `Chapter ${chapterNum}: Untitled`,
      order: chapterNum,
      content: language === 'fa' ? '<p>آغاز نگارش این فصل...</p>' : '<p>Begin writing this chapter...</p>',
      synopsis: '',
      status: 'draft',
      wordCount: 0,
      updatedAt: new Date().toISOString()
    };

    onUpdateNovel(prev => ({
      ...prev,
      chapters: [...prev.chapters, newChapter],
      updatedAt: new Date().toISOString()
    }));
    onSelectChapter(newChapter.id);
  };

  const handleDeleteChapter = (chapterId: string) => {
    if (novel.chapters.length <= 1) return;
    onUpdateNovel(prev => {
      const filtered = prev.chapters.filter(c => c.id !== chapterId);
      // Re-order remaining
      const reordered = filtered.map((c, idx) => ({ ...c, order: idx + 1 }));
      return {
        ...prev,
        chapters: reordered,
        updatedAt: new Date().toISOString()
      };
    });

    if (activeChapterId === chapterId) {
      const remaining = novel.chapters.filter(c => c.id !== chapterId);
      if (remaining.length > 0) {
        onSelectChapter(remaining[0].id);
      }
    }
  };

  const handleMoveChapter = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= novel.chapters.length) return;

    const list = [...novel.chapters];
    const [moved] = list.splice(index, 1);
    list.splice(targetIndex, 0, moved);

    const reordered = list.map((c, idx) => ({ ...c, order: idx + 1 }));
    onUpdateNovel(prev => ({
      ...prev,
      chapters: reordered,
      updatedAt: new Date().toISOString()
    }));
  };

  const totalWords = novel.chapters.reduce((acc, c) => acc + (c.wordCount || 0), 0);

  const filteredChapters = novel.chapters.filter(c =>
    c.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
    c.synopsis?.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <aside className="w-72 bg-sidebar border-r border-sidebar-border flex flex-col shrink-0 text-sidebar-foreground">
      {/* Novel Header Info */}
      <div className="p-4 border-b border-sidebar-border bg-card/40">
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="font-serif font-bold text-sm text-foreground truncate">
              {novel.title}
            </h2>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {novel.author} • {novel.language === 'fa' ? 'فارسی' : 'English'}
            </p>
          </div>
          <button
            onClick={onOpenSettings}
            className="p-1.5 text-muted-foreground hover:text-foreground rounded transition cursor-pointer"
            title="Book & Layout Settings"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>

        {/* Word count summary bar */}
        <div className="mt-3 pt-2.5 border-t border-sidebar-border/60 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
          <span>{novel.chapters.length} {language === 'fa' ? 'فصل' : 'chapters'}</span>
          <span className="text-foreground font-semibold">{totalWords.toLocaleString()} {language === 'fa' ? 'کلمه' : 'words'}</span>
        </div>
      </div>

      {/* Chapters Search & Add Bar */}
      <div className="p-3 border-b border-sidebar-border/80 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchFilter}
            onChange={e => setSearchFilter(e.target.value)}
            placeholder={language === 'fa' ? 'جستجوی فصل‌ها...' : 'Search chapters...'}
            className="w-full pl-8 pr-2.5 py-1 text-xs bg-background/80 border border-input rounded text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <button
          onClick={handleAddChapter}
          className="p-1.5 bg-sidebar-primary text-sidebar-primary-foreground rounded hover:opacity-90 transition cursor-pointer"
          title="Add New Chapter"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Chapters List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filteredChapters.map((chap, idx) => {
          const isActive = chap.id === activeChapterId;
          return (
            <div
              key={chap.id}
              onClick={() => onSelectChapter(chap.id)}
              className={`group p-2.5 rounded transition cursor-pointer flex flex-col gap-1 border ${
                isActive
                  ? 'border-sidebar-ring bg-card shadow-xs font-medium'
                  : 'border-transparent hover:bg-card/50 text-sidebar-foreground'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-serif font-medium truncate flex-1 pr-2">
                  {chap.title}
                </span>

                {/* Move & delete actions on hover */}
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      handleMoveChapter(idx, 'up');
                    }}
                    disabled={idx === 0}
                    className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30"
                    title="Move Up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      handleMoveChapter(idx, 'down');
                    }}
                    disabled={idx === novel.chapters.length - 1}
                    className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30"
                    title="Move Down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {novel.chapters.length > 1 && (
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        handleDeleteChapter(chap.id);
                      }}
                      className="p-0.5 text-muted-foreground hover:text-destructive ml-1"
                      title="Delete chapter"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {chap.synopsis && (
                <p className="text-[11px] text-muted-foreground line-clamp-1 italic font-light">
                  {chap.synopsis}
                </p>
              )}

              <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-0.5 font-mono">
                <span className="capitalize">{chap.status}</span>
                <span>{chap.wordCount || 0} {language === 'fa' ? 'کلمه' : 'words'}</span>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
