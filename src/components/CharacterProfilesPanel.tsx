import React, { useState } from 'react';
import {
  NovelProject,
  CharacterProfile,
  CharacterRelationship,
  WorldLocation,
  TimelineEvent,
  LoreEntry
} from '../types/novel';
import {
  Users,
  Compass,
  Clock,
  Sparkles,
  Plus,
  Trash2,
  Edit3,
  MapPin,
  Calendar,
  Scroll,
  HeartHandshake,
  Shield,
  Search,
  BookOpen,
  Tag,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

interface CharacterProfilesPanelProps {
  novel: NovelProject;
  onUpdateNovel: (updater: (prev: NovelProject) => NovelProject) => void;
  language: 'en' | 'fa';
}

export const CharacterProfilesPanel: React.FC<CharacterProfilesPanelProps> = ({
  novel,
  onUpdateNovel,
  language
}) => {
  // Navigation inside the Hub
  const [hubSection, setHubSection] = useState<'characters' | 'locations' | 'timeline' | 'lore'>('characters');

  // Selected entities
  const [selectedCharId, setSelectedCharId] = useState<string>(novel.characters[0]?.id || '');
  const [selectedLocationId, setSelectedLocationId] = useState<string>(novel.locations?.[0]?.id || '');
  const [selectedLoreId, setSelectedLoreId] = useState<string>(novel.lore?.[0]?.id || '');
  const [searchFilter, setSearchFilter] = useState<string>('');

  const activeChar = novel.characters.find(c => c.id === selectedCharId) || novel.characters[0];
  const activeLocation = novel.locations?.find(l => l.id === selectedLocationId) || novel.locations?.[0];
  const activeLore = novel.lore?.find(l => l.id === selectedLoreId) || novel.lore?.[0];

  // ================= CHARACTER HANDLERS =================
  const handleAddCharacter = () => {
    const newChar: CharacterProfile = {
      id: `char-${Date.now()}`,
      name: language === 'fa' ? 'شخصیت جدید' : 'New Character',
      age: '28',
      role: 'supporting',
      archetype: '',
      summary: '',
      appearance: '',
      personality: '',
      motivation: '',
      conflict: '',
      backstory: '',
      notes: '',
      relationships: [],
      tags: [language === 'fa' ? 'شخصیت' : 'Cast']
    };

    onUpdateNovel(prev => ({
      ...prev,
      characters: [...prev.characters, newChar],
      updatedAt: new Date().toISOString()
    }));
    setSelectedCharId(newChar.id);
  };

  const handleDeleteCharacter = (charId: string) => {
    if (novel.characters.length <= 1) return;
    onUpdateNovel(prev => ({
      ...prev,
      characters: prev.characters.filter(c => c.id !== charId),
      updatedAt: new Date().toISOString()
    }));
    const remaining = novel.characters.filter(c => c.id !== charId);
    if (remaining.length > 0) setSelectedCharId(remaining[0].id);
  };

  const handleUpdateActiveChar = (field: keyof CharacterProfile, value: any) => {
    if (!activeChar) return;
    onUpdateNovel(prev => ({
      ...prev,
      characters: prev.characters.map(c => (c.id === activeChar.id ? { ...c, [field]: value } : c)),
      updatedAt: new Date().toISOString()
    }));
  };

  const handleAddRelationship = () => {
    if (!activeChar) return;
    const target = novel.characters.find(c => c.id !== activeChar.id);
    if (!target) return;

    const newRel: CharacterRelationship = {
      id: `rel-${Date.now()}`,
      targetCharacterId: target.id,
      relationshipType: language === 'fa' ? 'متحد / همراه' : 'Ally & Confidante',
      description: ''
    };

    handleUpdateActiveChar('relationships', [...(activeChar.relationships || []), newRel]);
  };

  const handleDeleteRelationship = (relId: string) => {
    if (!activeChar) return;
    handleUpdateActiveChar(
      'relationships',
      (activeChar.relationships || []).filter(r => r.id !== relId)
    );
  };

  const handleUpdateRelationship = (relId: string, updates: Partial<CharacterRelationship>) => {
    if (!activeChar) return;
    handleUpdateActiveChar(
      'relationships',
      (activeChar.relationships || []).map(r => (r.id === relId ? { ...r, ...updates } : r))
    );
  };

  // ================= WORLD BUILDING HANDLERS =================
  const handleAddLocation = () => {
    const newLoc: WorldLocation = {
      id: `loc-${Date.now()}`,
      name: language === 'fa' ? 'مکان جدید' : 'New World Location',
      type: language === 'fa' ? 'شهر / بنا' : 'City / Citadel',
      description: '',
      sensoryDetails: '',
      historicalSignificance: '',
      tags: []
    };
    onUpdateNovel(prev => ({
      ...prev,
      locations: [...(prev.locations || []), newLoc],
      updatedAt: new Date().toISOString()
    }));
    setSelectedLocationId(newLoc.id);
  };

  const handleUpdateLocation = (field: keyof WorldLocation, value: any) => {
    if (!activeLocation) return;
    onUpdateNovel(prev => ({
      ...prev,
      locations: (prev.locations || []).map(l => (l.id === activeLocation.id ? { ...l, [field]: value } : l)),
      updatedAt: new Date().toISOString()
    }));
  };

  const handleDeleteLocation = (locId: string) => {
    onUpdateNovel(prev => ({
      ...prev,
      locations: (prev.locations || []).filter(l => l.id !== locId),
      updatedAt: new Date().toISOString()
    }));
  };

  const handleAddTimelineEvent = () => {
    const newEvent: TimelineEvent = {
      id: `time-${Date.now()}`,
      dateOrEra: 'Era / Date',
      title: language === 'fa' ? 'رویداد تاریخی جدید' : 'New Historical Event',
      description: '',
      impactOnStory: '',
      category: 'present_story'
    };
    onUpdateNovel(prev => ({
      ...prev,
      timeline: [...(prev.timeline || []), newEvent],
      updatedAt: new Date().toISOString()
    }));
  };

  const handleUpdateTimelineEvent = (eventId: string, updates: Partial<TimelineEvent>) => {
    onUpdateNovel(prev => ({
      ...prev,
      timeline: (prev.timeline || []).map(t => (t.id === eventId ? { ...t, ...updates } : t)),
      updatedAt: new Date().toISOString()
    }));
  };

  const handleDeleteTimelineEvent = (eventId: string) => {
    onUpdateNovel(prev => ({
      ...prev,
      timeline: (prev.timeline || []).filter(t => t.id !== eventId),
      updatedAt: new Date().toISOString()
    }));
  };

  const handleAddLore = () => {
    const newLore: LoreEntry = {
      id: `lore-${Date.now()}`,
      title: language === 'fa' ? 'مفهوم / آیین جدید' : 'New Lore / Magic / Faction',
      category: 'magic_system',
      content: '',
      secretReveal: ''
    };
    onUpdateNovel(prev => ({
      ...prev,
      lore: [...(prev.lore || []), newLore],
      updatedAt: new Date().toISOString()
    }));
    setSelectedLoreId(newLore.id);
  };

  const handleUpdateLore = (field: keyof LoreEntry, value: any) => {
    if (!activeLore) return;
    onUpdateNovel(prev => ({
      ...prev,
      lore: (prev.lore || []).map(l => (l.id === activeLore.id ? { ...l, [field]: value } : l)),
      updatedAt: new Date().toISOString()
    }));
  };

  const handleDeleteLore = (loreId: string) => {
    onUpdateNovel(prev => ({
      ...prev,
      lore: (prev.lore || []).filter(l => l.id !== loreId),
      updatedAt: new Date().toISOString()
    }));
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Hub Category Navigation Ribbon */}
      <div className="px-6 py-2.5 bg-card border-b border-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-primary/10 text-primary flex items-center justify-center font-bold">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif font-bold text-sm text-foreground">
              {language === 'fa' ? 'مرکز شخصیت‌پردازی و جهان‌سازی رمان' : 'Character & World-Building Hub'}
            </h2>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1 bg-muted/60 p-1 rounded border border-border/80 text-xs">
          <button
            onClick={() => setHubSection('characters')}
            className={`px-3 py-1.5 rounded transition cursor-pointer flex items-center gap-1.5 font-medium ${
              hubSection === 'characters'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'شخصیت‌ها' : 'Characters'}</span>
            <span className="text-[10px] px-1 rounded bg-muted text-muted-foreground font-mono">
              {novel.characters.length}
            </span>
          </button>

          <button
            onClick={() => setHubSection('locations')}
            className={`px-3 py-1.5 rounded transition cursor-pointer flex items-center gap-1.5 font-medium ${
              hubSection === 'locations'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'مکان‌ها و جغرافیا' : 'Locations'}</span>
            <span className="text-[10px] px-1 rounded bg-muted text-muted-foreground font-mono">
              {novel.locations?.length || 0}
            </span>
          </button>

          <button
            onClick={() => setHubSection('timeline')}
            className={`px-3 py-1.5 rounded transition cursor-pointer flex items-center gap-1.5 font-medium ${
              hubSection === 'timeline'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'گاه‌شمار تاریخی' : 'Historical Timeline'}</span>
            <span className="text-[10px] px-1 rounded bg-muted text-muted-foreground font-mono">
              {novel.timeline?.length || 0}
            </span>
          </button>

          <button
            onClick={() => setHubSection('lore')}
            className={`px-3 py-1.5 rounded transition cursor-pointer flex items-center gap-1.5 font-medium ${
              hubSection === 'lore'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Scroll className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'آیین، فرقه‌ها و افسانه‌ها' : 'Lore & Factions'}</span>
            <span className="text-[10px] px-1 rounded bg-muted text-muted-foreground font-mono">
              {novel.lore?.length || 0}
            </span>
          </button>
        </div>
      </div>

      {/* SECTION 1: DETAILED CHARACTER PROFILES & RELATIONSHIPS */}
      {hubSection === 'characters' && (
        <div className="flex-1 flex overflow-hidden">
          {/* Character Directory Sidebar */}
          <div className="w-72 border-r border-border bg-card/60 flex flex-col shrink-0">
            <div className="p-3 border-b border-border flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                {language === 'fa' ? 'فهرست شخصیت‌ها' : 'Dossiers'}
              </span>
              <button
                onClick={handleAddCharacter}
                className="p-1 rounded bg-primary text-primary-foreground hover:opacity-90 transition cursor-pointer"
                title="Add New Character"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {novel.characters.map(char => {
                const isSelected = char.id === activeChar?.id;
                return (
                  <div
                    key={char.id}
                    onClick={() => setSelectedCharId(char.id)}
                    className={`p-3 rounded border transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-xs'
                        : 'border-transparent hover:bg-muted/60 text-foreground'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-serif font-bold text-sm text-foreground truncate">
                          {char.name}
                        </span>
                        {char.age && (
                          <span className="text-[10px] text-muted-foreground font-mono">
                            ({char.age})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                        <span className="capitalize text-primary font-medium">{char.role}</span>
                        {char.archetype && <span className="truncate">• {char.archetype}</span>}
                      </div>
                    </div>

                    {novel.characters.length > 1 && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          handleDeleteCharacter(char.id);
                        }}
                        className="p-1 text-muted-foreground hover:text-destructive opacity-0 hover:opacity-100 group-hover:opacity-100 transition"
                        title="Delete character"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Character Profile Full Form */}
          {activeChar ? (
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
              {/* Header Dossier */}
              <div className="bg-card border border-border p-6 rounded shadow-xs space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'نام کامل شخصیت' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      value={activeChar.name}
                      onChange={e => handleUpdateActiveChar('name', e.target.value)}
                      className="font-serif text-2xl font-bold text-foreground bg-transparent border-b border-border/80 focus:border-primary focus:outline-none w-full pb-1"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'سن / دوره زندگی' : 'Age / Era'}
                    </label>
                    <input
                      type="text"
                      value={activeChar.age || ''}
                      onChange={e => handleUpdateActiveChar('age', e.target.value)}
                      placeholder="e.g. 34, Late twenties"
                      className="text-xs bg-background border border-input rounded px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-full"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'نقش داستانی' : 'Narrative Role'}
                    </label>
                    <select
                      value={activeChar.role}
                      onChange={e => handleUpdateActiveChar('role', e.target.value)}
                      className="text-xs bg-background border border-input rounded px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-full font-medium"
                    >
                      <option value="protagonist">{language === 'fa' ? 'قهرمان اصلی (Protagonist)' : 'Protagonist'}</option>
                      <option value="antagonist">{language === 'fa' ? 'ضدقهرمان (Antagonist)' : 'Antagonist'}</option>
                      <option value="deuteragonist">{language === 'fa' ? 'نقش مکمل اول (Deuteragonist)' : 'Deuteragonist'}</option>
                      <option value="supporting">{language === 'fa' ? 'شخصیت فرعی (Supporting)' : 'Supporting'}</option>
                      <option value="minor">{language === 'fa' ? 'شخصیت گذرا (Minor)' : 'Minor'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'کهن‌الگو (Archetype)' : 'Archetype'}
                    </label>
                    <input
                      type="text"
                      value={activeChar.archetype || ''}
                      onChange={e => handleUpdateActiveChar('archetype', e.target.value)}
                      placeholder={language === 'fa' ? 'مثال: پژوهشگر، سایه، عصیانگر' : 'e.g. Mentor, Rebel, Shadow'}
                      className="text-xs bg-background border border-input rounded px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-full"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                    {language === 'fa' ? 'خلاصه نقش در داستان' : 'Story Synopsis & Core Summary'}
                  </label>
                  <textarea
                    value={activeChar.summary}
                    onChange={e => handleUpdateActiveChar('summary', e.target.value)}
                    rows={2}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Personality & Appearance */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-card border border-border p-5 rounded space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                    {language === 'fa' ? 'روان‌شناسی و شخصیت (Personality)' : 'Personality & Psychological Traits'}
                  </label>
                  <textarea
                    value={activeChar.personality || ''}
                    onChange={e => handleUpdateActiveChar('personality', e.target.value)}
                    placeholder={
                      language === 'fa'
                        ? 'الگوهای فکری، واکنش به استرس، خطوط قرمز اخلاقی، نحوه شوخ‌طبعی یا عصبانیت...'
                        : 'Behavioral quirks, morality, cognitive style, temper under pressure, defense mechanisms...'
                    }
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
                  />
                </div>

                <div className="bg-card border border-border p-5 rounded space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                    {language === 'fa' ? 'ویژگی‌های ظاهری و حسی (Appearance)' : 'Appearance & Sensory Details'}
                  </label>
                  <textarea
                    value={activeChar.appearance || ''}
                    onChange={e => handleUpdateActiveChar('appearance', e.target.value)}
                    placeholder={
                      language === 'fa'
                        ? 'رنگ چشم، پوشش، لحن صدا، عطر، خطوط چهره یا اثر زخم...'
                        : 'Postures, distinctive voice timbre, scents, clothing, scars, physical habits...'
                    }
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Motivations & Conflicts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-card border border-border p-5 rounded space-y-2">
                  <div className="flex items-center gap-1.5 text-primary text-xs font-mono uppercase">
                    <Sparkles className="w-4 h-4" />
                    <span>{language === 'fa' ? 'انگیزه درونی و هدف اصلی' : 'Core Motivation & Desire'}</span>
                  </div>
                  <textarea
                    value={activeChar.motivation || ''}
                    onChange={e => handleUpdateActiveChar('motivation', e.target.value)}
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
                  />
                </div>

                <div className="bg-card border border-border p-5 rounded space-y-2">
                  <div className="flex items-center gap-1.5 text-destructive text-xs font-mono uppercase">
                    <Shield className="w-4 h-4" />
                    <span>{language === 'fa' ? 'کشمکش، مانع یا عیب مهلک' : 'Conflict & Flaw'}</span>
                  </div>
                  <textarea
                    value={activeChar.conflict || ''}
                    onChange={e => handleUpdateActiveChar('conflict', e.target.value)}
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Backstory */}
              <div className="bg-card border border-border p-5 rounded space-y-2">
                <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                  {language === 'fa' ? 'پیشینه و خاستگاه گذشته (Backstory)' : 'Character Backstory & Formative Events'}
                </label>
                <textarea
                  value={activeChar.backstory || ''}
                  onChange={e => handleUpdateActiveChar('backstory', e.target.value)}
                  rows={4}
                  className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
                />
              </div>

              {/* Relationships Network Section */}
              <div className="bg-card border border-border p-6 rounded space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4 text-primary" />
                    <h4 className="font-serif font-bold text-sm text-foreground">
                      {language === 'fa' ? 'شبکه ارتباطات با سایر شخصیت‌ها' : 'Character Relationships & Dynamics'}
                    </h4>
                  </div>
                  <button
                    onClick={handleAddRelationship}
                    className="px-2.5 py-1 rounded bg-muted hover:bg-muted/80 text-foreground border border-border text-xs flex items-center gap-1 cursor-pointer font-medium"
                  >
                    <Plus className="w-3.5 h-3.5 text-primary" />
                    <span>{language === 'fa' ? 'افزودن رابطه جدید' : 'Add Relationship'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(activeChar.relationships || []).length === 0 ? (
                    <p className="text-xs text-muted-foreground italic py-2">
                      {language === 'fa' ? 'هنوز رابطه‌ای برای این شخصیت تعریف نشده است.' : 'No relationships linked yet.'}
                    </p>
                  ) : (
                    activeChar.relationships.map((rel) => {
                      const targetChar = novel.characters.find(c => c.id === rel.targetCharacterId);
                      return (
                        <div
                          key={rel.id}
                          className="p-3.5 rounded border border-border bg-background space-y-2 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-1">
                              <span className="font-medium text-foreground">
                                {activeChar.name} ⟷
                              </span>
                              <select
                                value={rel.targetCharacterId}
                                onChange={e =>
                                  handleUpdateRelationship(rel.id, { targetCharacterId: e.target.value })
                                }
                                className="bg-card border border-input rounded px-2 py-1 text-xs text-foreground focus:outline-none"
                              >
                                {novel.characters
                                  .filter(c => c.id !== activeChar.id)
                                  .map(c => (
                                    <option key={c.id} value={c.id}>
                                      {c.name}
                                    </option>
                                  ))}
                              </select>

                              <input
                                type="text"
                                value={rel.relationshipType}
                                onChange={e =>
                                  handleUpdateRelationship(rel.id, { relationshipType: e.target.value })
                                }
                                placeholder="e.g. Mentor, Nemesis, Sibling"
                                className="bg-card border border-input rounded px-2.5 py-1 text-xs text-foreground focus:outline-none flex-1 max-w-[200px]"
                              />
                            </div>

                            <button
                              onClick={() => handleDeleteRelationship(rel.id)}
                              className="text-muted-foreground hover:text-destructive p-1 rounded cursor-pointer"
                              title="Delete relationship"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <input
                            type="text"
                            value={rel.description}
                            onChange={e =>
                              handleUpdateRelationship(rel.id, { description: e.target.value })
                            }
                            placeholder={
                              language === 'fa'
                                ? 'توصیف تنش، احساس متقابل یا راز مشترک میان این دو شخصیت...'
                                : 'Describe their tension, shared history, trust level, or mutual loyalty...'
                            }
                            className="w-full bg-card border border-input rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                          />
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* SECTION 2: WORLD LOCATIONS */}
      {hubSection === 'locations' && (
        <div className="flex-1 flex overflow-hidden">
          {/* Location Sidebar */}
          <div className="w-72 border-r border-border bg-card/60 flex flex-col shrink-0">
            <div className="p-3 border-b border-border flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                {language === 'fa' ? 'مکان‌های جغرافیایی' : 'World Atlas'}
              </span>
              <button
                onClick={handleAddLocation}
                className="p-1 rounded bg-primary text-primary-foreground hover:opacity-90 transition cursor-pointer"
                title="Add Location"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {(novel.locations || []).map(loc => {
                const isSelected = loc.id === activeLocation?.id;
                return (
                  <div
                    key={loc.id}
                    onClick={() => setSelectedLocationId(loc.id)}
                    className={`p-3 rounded border transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-xs'
                        : 'border-transparent hover:bg-muted/60 text-foreground'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-serif font-bold text-sm text-foreground truncate block">
                        {loc.name}
                      </span>
                      <span className="text-[11px] text-muted-foreground capitalize">
                        {loc.type || 'Setting'}
                      </span>
                    </div>

                    <button
                      onClick={e => {
                        e.stopPropagation();
                        handleDeleteLocation(loc.id);
                      }}
                      className="p-1 text-muted-foreground hover:text-destructive opacity-0 hover:opacity-100 group-hover:opacity-100 transition"
                      title="Delete location"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Location Detail */}
          {activeLocation ? (
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
              <div className="bg-card border border-border p-6 rounded shadow-xs space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'نام مکان یا شهر' : 'Location Name'}
                    </label>
                    <input
                      type="text"
                      value={activeLocation.name}
                      onChange={e => handleUpdateLocation('name', e.target.value)}
                      className="font-serif text-2xl font-bold text-foreground bg-transparent border-b border-border/80 focus:border-primary focus:outline-none w-full pb-1"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'نوع مکان' : 'Location Type'}
                    </label>
                    <input
                      type="text"
                      value={activeLocation.type}
                      onChange={e => handleUpdateLocation('type', e.target.value)}
                      placeholder="e.g. Palace, Workshop, Ruins"
                      className="text-xs bg-background border border-input rounded px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-full"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                    {language === 'fa' ? 'توصیف بصری و معماری' : 'Visual & Architectural Description'}
                  </label>
                  <textarea
                    value={activeLocation.description}
                    onChange={e => handleUpdateLocation('description', e.target.value)}
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                    {language === 'fa' ? 'جزئیات حسی (صداها، بوها، نور، اقلیم)' : 'Sensory Details (Sounds, Scents, Climate, Lighting)'}
                  </label>
                  <textarea
                    value={activeLocation.sensoryDetails || ''}
                    onChange={e => handleUpdateLocation('sensoryDetails', e.target.value)}
                    rows={3}
                    placeholder="Scent of saffron ink, cool desert wind, acoustic reverberation beneath domes..."
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                    {language === 'fa' ? 'اهمیت تاریخی و روایی در رمان' : 'Historical & Narrative Significance'}
                  </label>
                  <textarea
                    value={activeLocation.historicalSignificance || ''}
                    onChange={e => handleUpdateLocation('historicalSignificance', e.target.value)}
                    rows={3}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* SECTION 3: HISTORICAL TIMELINE */}
      {hubSection === 'timeline' && (
        <div className="flex-1 overflow-y-auto p-6 md:p-8 max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-base text-foreground">
                {language === 'fa' ? 'گاه‌شمار رخدادهای تاریخی و داستانی' : 'Chronological Story Timeline'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {language === 'fa'
                  ? 'ثبت وقایع تاریخی پیش‌زمینه و حوادث زمان حال رمان'
                  : 'Track background world lore, prequel events, and present-day chapter chronology'}
              </p>
            </div>
            <button
              onClick={handleAddTimelineEvent}
              className="px-3 py-1.5 rounded bg-primary text-primary-foreground text-xs flex items-center gap-1.5 font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'افزودن رویداد' : 'Add Event'}</span>
            </button>
          </div>

          <div className="space-y-4 relative border-l-2 border-primary/30 pl-6 ml-3">
            {(novel.timeline || []).map((event) => (
              <div
                key={event.id}
                className="bg-card border border-border p-5 rounded relative shadow-xs space-y-3"
              >
                {/* Timeline node circle */}
                <div className="absolute -left-[31px] top-6 w-3 h-3 rounded-full bg-primary border-2 border-background" />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={event.dateOrEra}
                      onChange={e => handleUpdateTimelineEvent(event.id, { dateOrEra: e.target.value })}
                      placeholder="e.g. 1650 CE or Year 4 of Reign"
                      className="font-mono text-xs font-semibold text-primary bg-background border border-input rounded px-2.5 py-1 w-44"
                    />

                    <input
                      type="text"
                      value={event.title}
                      onChange={e => handleUpdateTimelineEvent(event.id, { title: e.target.value })}
                      className="font-serif font-bold text-base text-foreground bg-transparent border-b border-border focus:border-primary focus:outline-none flex-1"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={event.category}
                      onChange={e => handleUpdateTimelineEvent(event.id, { category: e.target.value as any })}
                      className="text-xs bg-background border border-input rounded px-2.5 py-1 text-foreground"
                    >
                      <option value="historical">{language === 'fa' ? 'تاریخ کهن' : 'Historical Lore'}</option>
                      <option value="backstory">{language === 'fa' ? 'پیشینه شخصیت‌ها' : 'Character Backstory'}</option>
                      <option value="present_story">{language === 'fa' ? 'زمان حال داستان' : 'Present Plot'}</option>
                    </select>

                    <button
                      onClick={() => handleDeleteTimelineEvent(event.id)}
                      className="text-muted-foreground hover:text-destructive p-1 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <textarea
                    value={event.description}
                    onChange={e => handleUpdateTimelineEvent(event.id, { description: e.target.value })}
                    placeholder="What happened in this era..."
                    rows={2}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground leading-relaxed"
                  />
                </div>

                <div>
                  <input
                    type="text"
                    value={event.impactOnStory}
                    onChange={e => handleUpdateTimelineEvent(event.id, { impactOnStory: e.target.value })}
                    placeholder={
                      language === 'fa'
                        ? 'تأثیر و پیامد این رویداد بر شخصیت‌ها و پیرنگ داستان...'
                        : 'How this event impacts character choices, conflicts, or stakes...'
                    }
                    className="w-full text-xs bg-background/50 border border-input rounded px-2.5 py-1.5 text-foreground font-sans italic"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: LORE & FACTIONS */}
      {hubSection === 'lore' && (
        <div className="flex-1 flex overflow-hidden">
          {/* Lore Sidebar */}
          <div className="w-72 border-r border-border bg-card/60 flex flex-col shrink-0">
            <div className="p-3 border-b border-border flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                {language === 'fa' ? 'مفاهیم و فرقه‌ها' : 'Lore Codex'}
              </span>
              <button
                onClick={handleAddLore}
                className="p-1 rounded bg-primary text-primary-foreground hover:opacity-90 transition cursor-pointer"
                title="Add Lore Entry"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {(novel.lore || []).map(entry => {
                const isSelected = entry.id === activeLore?.id;
                return (
                  <div
                    key={entry.id}
                    onClick={() => setSelectedLoreId(entry.id)}
                    className={`p-3 rounded border transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-xs'
                        : 'border-transparent hover:bg-muted/60 text-foreground'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-serif font-bold text-sm text-foreground truncate block">
                        {entry.title}
                      </span>
                      <span className="text-[11px] text-muted-foreground capitalize">
                        {entry.category.replace('_', ' ')}
                      </span>
                    </div>

                    <button
                      onClick={e => {
                        e.stopPropagation();
                        handleDeleteLore(entry.id);
                      }}
                      className="p-1 text-muted-foreground hover:text-destructive opacity-0 hover:opacity-100 group-hover:opacity-100 transition"
                      title="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lore Editor */}
          {activeLore ? (
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
              <div className="bg-card border border-border p-6 rounded shadow-xs space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'عنوان فرقه، آیین یا پدیده' : 'Lore / Faction / Magic Title'}
                    </label>
                    <input
                      type="text"
                      value={activeLore.title}
                      onChange={e => handleUpdateLore('title', e.target.value)}
                      className="font-serif text-2xl font-bold text-foreground bg-transparent border-b border-border/80 focus:border-primary focus:outline-none w-full pb-1"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'دسته‌بندی' : 'Category'}
                    </label>
                    <select
                      value={activeLore.category}
                      onChange={e => handleUpdateLore('category', e.target.value)}
                      className="text-xs bg-background border border-input rounded px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-full font-medium"
                    >
                      <option value="magic_system">{language === 'fa' ? 'قوانین و پدیده‌ها (Magic/Cosmology)' : 'Cosmology / Rules'}</option>
                      <option value="factions">{language === 'fa' ? 'فرقه‌ها و خاندان‌ها (Factions)' : 'Factions & Guilds'}</option>
                      <option value="mythology">{language === 'fa' ? 'اساطیر و باورها (Mythology)' : 'Mythology & Faith'}</option>
                      <option value="artifacts">{language === 'fa' ? 'اشیا و دست‌نوشته‌ها (Artifacts)' : 'Artifacts & Relics'}</option>
                      <option value="customs_culture">{language === 'fa' ? 'آداب و رسوم (Customs)' : 'Cultural Customs'}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                    {language === 'fa' ? 'شرح و کارکرد در داستان' : 'Mechanics, Culture & Secret Truths'}
                  </label>
                  <textarea
                    value={activeLore.content}
                    onChange={e => handleUpdateLore('content', e.target.value)}
                    rows={6}
                    className="w-full text-xs bg-background border border-input rounded p-3 text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
                  />
                </div>

                <div className="bg-destructive/10 border border-destructive/30 p-4 rounded space-y-1">
                  <label className="text-[11px] font-semibold text-destructive block">
                    {language === 'fa' ? 'راز پنهان یا چرخش داستانی این مفهوم (Secret Plot Twist)' : 'Secret Reveal / Underlying Mystery'}
                  </label>
                  <textarea
                    value={activeLore.secretReveal || ''}
                    onChange={e => handleUpdateLore('secretReveal', e.target.value)}
                    placeholder="The truth only revealed in later acts..."
                    rows={3}
                    className="w-full text-xs bg-background border border-input rounded p-2 text-foreground focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
