import React, { useState } from 'react';
import { NovelProject, ResearchNote } from '../types/novel';
import { BookOpen, Plus, Trash2, Tag, ExternalLink, Globe, Sparkles, Folder, Search } from 'lucide-react';

interface ResearchNotesPanelProps {
  novel: NovelProject;
  onUpdateNovel: (updater: (prev: NovelProject) => NovelProject) => void;
  onOpenQuickBrowser: (initialQuery?: string) => void;
  language: 'en' | 'fa';
}

const CATEGORIES = [
  { id: 'all', labelEn: 'All Notes', labelFa: 'همه یادداشت‌ها' },
  { id: 'worldbuilding', labelEn: 'Worldbuilding', labelFa: 'جهان‌سازی و جغرافیا' },
  { id: 'history', labelEn: 'History & Lore', labelFa: 'تاریخ و اساطیر' },
  { id: 'locations', labelEn: 'Locations & Architecture', labelFa: 'مکان‌ها و معماری' },
  { id: 'dialogue', labelEn: 'Dialogue & Vernacular', labelFa: 'دیالوگ و لهجه‌ها' },
  { id: 'reference', labelEn: 'Reference & Artifacts', labelFa: 'مراجع و اشیا' },
  { id: 'general', labelEn: 'General', labelFa: 'عمومی' }
];

export const ResearchNotesPanel: React.FC<ResearchNotesPanelProps> = ({
  novel,
  onUpdateNovel,
  onOpenQuickBrowser,
  language
}) => {
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [selectedNoteId, setSelectedNoteId] = useState<string>(novel.researchNotes[0]?.id || '');

  const filteredNotes = novel.researchNotes.filter(note => {
    const matchesCat = selectedCat === 'all' || note.category === selectedCat;
    const matchesSearch =
      !searchFilter.trim() ||
      note.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      note.content.toLowerCase().includes(searchFilter.toLowerCase()) ||
      note.tags.some(t => t.toLowerCase().includes(searchFilter.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const activeNote = novel.researchNotes.find(n => n.id === selectedNoteId) || filteredNotes[0];

  const handleAddNote = () => {
    const newNote: ResearchNote = {
      id: `res-${Date.now()}`,
      title: language === 'fa' ? 'یادداشت پژوهشی جدید' : 'New Research Note',
      category: 'worldbuilding',
      tags: [language === 'fa' ? 'پژوهش' : 'Research'],
      content: '',
      createdAt: new Date().toISOString()
    };

    onUpdateNovel(prev => ({
      ...prev,
      researchNotes: [newNote, ...prev.researchNotes],
      updatedAt: new Date().toISOString()
    }));
    setSelectedNoteId(newNote.id);
  };

  const handleDeleteNote = (noteId: string) => {
    onUpdateNovel(prev => ({
      ...prev,
      researchNotes: prev.researchNotes.filter(n => n.id !== noteId),
      updatedAt: new Date().toISOString()
    }));
  };

  const handleUpdateNoteField = (field: keyof ResearchNote, value: any) => {
    if (!activeNote) return;
    onUpdateNovel(prev => ({
      ...prev,
      researchNotes: prev.researchNotes.map(n => (n.id === activeNote.id ? { ...n, [field]: value } : n)),
      updatedAt: new Date().toISOString()
    }));
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-background">
      {/* Index Sidebar */}
      <div className="w-80 border-r border-border bg-card/60 flex flex-col shrink-0">
        <div className="p-4 border-b border-border space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" />
              <h3 className="font-serif font-bold text-sm text-foreground">
                {language === 'fa' ? 'برگه‌های پژوهش و فکت' : 'Research Note Cards'}
              </h3>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onOpenQuickBrowser()}
                className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
                title="Open Quick Internet Research Browser"
              >
                <Globe className="w-4 h-4" />
              </button>
              <button
                onClick={handleAddNote}
                className="p-1 rounded bg-primary text-primary-foreground hover:opacity-90 transition cursor-pointer"
                title="Create Note Card"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              placeholder={language === 'fa' ? 'جستجو در یادداشت‌ها...' : 'Search research...'}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-background border border-input rounded text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex gap-1 overflow-x-auto pb-1 text-[11px]">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                className={`px-2 py-0.5 rounded whitespace-nowrap transition cursor-pointer ${
                  selectedCat === cat.id
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {language === 'fa' ? cat.labelFa : cat.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Note Cards List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredNotes.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">
              {language === 'fa' ? 'هیچ یادداشتی یافت نشد.' : 'No notes match your filter.'}
            </div>
          ) : (
            filteredNotes.map(note => {
              const isSelected = note.id === activeNote?.id;
              return (
                <div
                  key={note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`p-3 rounded border transition cursor-pointer flex flex-col gap-1 ${
                    isSelected
                      ? 'border-primary bg-primary/10 shadow-xs'
                      : 'border-border/60 bg-background hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif font-bold text-xs text-foreground truncate">
                      {note.title}
                    </span>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        handleDeleteNote(note.id);
                      }}
                      className="text-muted-foreground hover:text-destructive p-1 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>

                  <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                    {note.content || (language === 'fa' ? 'بدون متن...' : 'Empty note...')}
                  </p>

                  <div className="flex items-center gap-1 flex-wrap pt-1">
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-accent/30 text-foreground font-mono">
                      {note.category}
                    </span>
                    {note.tags.map((t, idx) => (
                      <span key={idx} className="text-[10px] text-muted-foreground">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Note Editor */}
      {activeNote ? (
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
          <div className="bg-card border border-border p-6 rounded space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex-1 min-w-[240px]">
                <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                  {language === 'fa' ? 'عنوان برگه پژوهشی' : 'Research Note Title'}
                </label>
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={e => handleUpdateNoteField('title', e.target.value)}
                  className="font-serif text-2xl font-bold text-foreground bg-transparent border-b border-border/80 focus:border-primary focus:outline-none w-full pb-1"
                />
              </div>

              <div className="flex items-center gap-3">
                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                    {language === 'fa' ? 'دسته‌بندی موضوعی' : 'Category'}
                  </label>
                  <select
                    value={activeNote.category}
                    onChange={e => handleUpdateNoteField('category', e.target.value)}
                    className="text-xs bg-background border border-input rounded px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring font-medium"
                  >
                    <option value="worldbuilding">{language === 'fa' ? 'جهان‌سازی (Worldbuilding)' : 'Worldbuilding'}</option>
                    <option value="history">{language === 'fa' ? 'تاریخ و وقایع (History)' : 'History & Lore'}</option>
                    <option value="locations">{language === 'fa' ? 'مکان‌ها (Locations)' : 'Locations & Architecture'}</option>
                    <option value="dialogue">{language === 'fa' ? 'دیالوگ و اصطلاحات (Dialogue)' : 'Dialogue & Vernacular'}</option>
                    <option value="reference">{language === 'fa' ? 'مراجع و اشیا (Reference)' : 'Reference & Artifacts'}</option>
                    <option value="general">{language === 'fa' ? 'عمومی (General)' : 'General'}</option>
                  </select>
                </div>

                <button
                  onClick={() => onOpenQuickBrowser(activeNote.title)}
                  className="self-end px-3 py-1.5 bg-muted text-foreground border border-border hover:bg-muted/80 rounded text-xs flex items-center gap-1.5 cursor-pointer"
                  title="Search this topic online"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{language === 'fa' ? 'بررسی اینترنتی' : 'Verify Online'}</span>
                </button>
              </div>
            </div>

            {/* Tags & Source link */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                  {language === 'fa' ? 'برچسب‌ها (با کاما جدا کنید)' : 'Tags (comma separated)'}
                </label>
                <input
                  type="text"
                  value={activeNote.tags.join(', ')}
                  onChange={e =>
                    handleUpdateNoteField(
                      'tags',
                      e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                    )
                  }
                  placeholder="e.g. Isfahan, Safavid, Silk Road"
                  className="w-full text-xs bg-background border border-input rounded px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                  {language === 'fa' ? 'منبع یا لینک مرجع (Source URL)' : 'Reference URL or Book Citation'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={activeNote.sourceUrl || ''}
                    onChange={e => handleUpdateNoteField('sourceUrl', e.target.value)}
                    placeholder="https://... or Book page citation"
                    className="flex-1 text-xs bg-background border border-input rounded px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                  {activeNote.sourceUrl && (
                    <a
                      href={activeNote.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 border border-border rounded bg-background hover:bg-muted text-foreground flex items-center"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Note Content */}
            <div className="pt-2">
              <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                {language === 'fa' ? 'یادداشت‌های تحلیلی و مستندات تاریخی' : 'Documented Notes, Excerpts & Historical Facts'}
              </label>
              <textarea
                value={activeNote.content}
                onChange={e => handleUpdateNoteField('content', e.target.value)}
                placeholder={
                  language === 'fa'
                    ? 'فکت‌های تاریخی، نحوه کارکرد اشیا، زمان‌بندی سفرها، توصیفات معماری...'
                    : 'Paste excerpts, timelines, historical data, vocabulary nuances, or world mechanics...'
                }
                rows={12}
                className="w-full text-xs bg-background border border-input rounded p-4 text-foreground focus:outline-none focus:ring-1 focus:ring-ring leading-relaxed"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
