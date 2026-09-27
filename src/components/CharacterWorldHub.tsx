import React, { useState } from 'react';
import { NovelProject, CharacterProfile, CharacterRelationship, WorldLocation, TimelineEvent, LoreEntry } from '../types/novel';
import {
  Users,
  MapPin,
  Clock,
  BookMarked,
  Plus,
  Trash2,
  Sparkles,
  Shield,
  HeartHandshake,
  Tag,
  Calendar,
  Layers,
  Search,
  ChevronRight,
  UserPlus,
  Compass,
  FileText
} from 'lucide-react';

interface CharacterWorldHubProps {
  novel: NovelProject;
  onUpdateNovel: (updater: (prev: NovelProject) => NovelProject) => void;
  language: 'en' | 'fa';
}

type HubSection = 'characters' | 'locations' | 'timeline' | 'lore';

export const CharacterWorldHub: React.FC<CharacterWorldHubProps> = ({
  novel,
  onUpdateNovel,
  language
}) => {
  const [activeSection, setActiveSection] = useState<HubSection>('characters');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string>(novel.characters[0]?.id || '');
  const [selectedLocationId, setSelectedLocationId] = useState<string>(novel.locations?.[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');

  const activeChar = novel.characters.find(c => c.id === selectedCharacterId) || novel.characters[0];
  const activeLocation = novel.locations?.find(l => l.id === selectedLocationId) || novel.locations?.[0];

  // Character Handlers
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
      backstory: '',
      motivation: '',
      conflict: '',
      notes: '',
      relationships: [],
      tags: [language === 'fa' ? 'شخصیت' : 'Character']
    };

    onUpdateNovel(prev => ({
      ...prev,
      characters: [...prev.characters, newChar],
      updatedAt: new Date().toISOString()
    }));
    setSelectedCharacterId(newChar.id);
  };

  const handleDeleteCharacter = (charId: string) => {
    if (novel.characters.length <= 1) return;
    onUpdateNovel(prev => ({
      ...prev,
      characters: prev.characters.filter(c => c.id !== charId),
      updatedAt: new Date().toISOString()
    }));
    const rem = novel.characters.filter(c => c.id !== charId);
    if (rem[0]) setSelectedCharacterId(rem[0].id);
  };

  const handleUpdateChar = (field: keyof CharacterProfile, value: any) => {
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
      relationshipType: language === 'fa' ? 'متحد / هم‌پیمان' : 'Ally / Confidante',
      description: ''
    };

    handleUpdateChar('relationships', [...(activeChar.relationships || []), newRel]);
  };

  const handleUpdateRelationship = (relId: string, field: keyof CharacterRelationship, value: string) => {
    if (!activeChar) return;
    const updated = (activeChar.relationships || []).map(r => (r.id === relId ? { ...r, [field]: value } : r));
    handleUpdateChar('relationships', updated);
  };

  const handleDeleteRelationship = (relId: string) => {
    if (!activeChar) return;
    const updated = (activeChar.relationships || []).filter(r => r.id !== relId);
    handleUpdateChar('relationships', updated);
  };

  // Locations Handlers
  const handleAddLocation = () => {
    const newLoc: WorldLocation = {
      id: `loc-${Date.now()}`,
      name: language === 'fa' ? 'مکان جدید' : 'New World Location',
      type: language === 'fa' ? 'شهر / کاخ' : 'City / Region',
      description: '',
      sensoryDetails: '',
      historicalSignificance: '',
      tags: ['Location']
    };
    onUpdateNovel(prev => ({
      ...prev,
      locations: [...(prev.locations || []), newLoc],
      updatedAt: new Date().toISOString()
    }));
    setSelectedLocationId(newLoc.id);
  };

  const handleUpdateLocation = (locId: string, field: keyof WorldLocation, value: any) => {
    onUpdateNovel(prev => ({
      ...prev,
      locations: (prev.locations || []).map(l => (l.id === locId ? { ...l, [field]: value } : l)),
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

  // Timeline Handlers
  const handleAddTimelineEvent = () => {
    const newEvent: TimelineEvent = {
      id: `time-${Date.now()}`,
      dateOrEra: 'Year 1',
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

  const handleUpdateTimeline = (eventId: string, field: keyof TimelineEvent, value: any) => {
    onUpdateNovel(prev => ({
      ...prev,
      timeline: (prev.timeline || []).map(t => (t.id === eventId ? { ...t, [field]: value } : t)),
      updatedAt: new Date().toISOString()
    }));
  };

  const handleDeleteTimeline = (eventId: string) => {
    onUpdateNovel(prev => ({
      ...prev,
      timeline: (prev.timeline || []).filter(t => t.id !== eventId),
      updatedAt: new Date().toISOString()
    }));
  };

  // Lore Handlers
  const handleAddLore = () => {
    const newLore: LoreEntry = {
      id: `lore-${Date.now()}`,
      title: language === 'fa' ? 'افسانه یا آیین جدید' : 'New Lore Entry',
      category: 'mythology',
      content: '',
      secretReveal: ''
    };
    onUpdateNovel(prev => ({
      ...prev,
      lore: [...(prev.lore || []), newLore],
      updatedAt: new Date().toISOString()
    }));
  };

  const handleUpdateLore = (loreId: string, field: keyof LoreEntry, value: any) => {
    onUpdateNovel(prev => ({
      ...prev,
      lore: (prev.lore || []).map(l => (l.id === loreId ? { ...l, [field]: value } : l)),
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
      {/* Sub-navigation Hub Bar */}
      <div className="px-6 py-2.5 bg-card border-b border-border flex items-center justify-between gap-4 shrink-0 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSection('characters')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeSection === 'characters'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-muted/80 text-foreground hover:bg-muted'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'شخصیت‌ها و روابط' : 'Characters & Relationships'}</span>
            <span className="font-mono text-[10px] opacity-80">({novel.characters.length})</span>
          </button>

          <button
            onClick={() => setActiveSection('locations')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeSection === 'locations'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-muted/80 text-foreground hover:bg-muted'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'مکان‌ها و جغرافیا' : 'World Locations'}</span>
            <span className="font-mono text-[10px] opacity-80">({novel.locations?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveSection('timeline')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeSection === 'timeline'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-muted/80 text-foreground hover:bg-muted'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'گاه‌شمار و خط زمانی' : 'Historical Timeline'}</span>
            <span className="font-mono text-[10px] opacity-80">({novel.timeline?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveSection('lore')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeSection === 'lore'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-muted/80 text-foreground hover:bg-muted'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'افسانه‌ها، نظام جادو و فرهنگ' : 'Lore & World Mechanics'}</span>
            <span className="font-mono text-[10px] opacity-80">({novel.lore?.length || 0})</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: CHARACTERS & RELATIONSHIPS */}
      {activeSection === 'characters' && (
        <div className="flex-1 flex overflow-hidden">
          {/* Characters Sidebar */}
          <div className="w-72 border-r border-border bg-card/60 flex flex-col shrink-0">
            <div className="p-3.5 border-b border-border flex items-center justify-between">
              <span className="font-serif font-bold text-xs text-foreground uppercase tracking-wider">
                {language === 'fa' ? 'فهرست شخصیت‌ها' : 'Dramatis Personae'}
              </span>
              <button
                onClick={handleAddCharacter}
                className="p-1 rounded bg-primary text-primary-foreground hover:opacity-90 transition cursor-pointer"
                title="Add New Character"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {novel.characters.map(char => {
                const isSelected = char.id === activeChar?.id;
                return (
                  <div
                    key={char.id}
                    onClick={() => setSelectedCharacterId(char.id)}
                    className={`p-3 rounded-sm border transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-xs'
                        : 'border-transparent hover:bg-muted/60 text-foreground'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-serif font-bold text-sm text-foreground block truncate">
                        {char.name}
                      </span>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                        <span className="capitalize text-primary font-medium">{char.role}</span>
                        {char.age && <span>• {char.age} {language === 'fa' ? 'ساله' : 'yo'}</span>}
                      </div>
                    </div>
                    {novel.characters.length > 1 && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          handleDeleteCharacter(char.id);
                        }}
                        className="p-1 text-muted-foreground hover:text-destructive opacity-0 hover:opacity-100 group-hover:opacity-100 transition"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Character Deep Profile */}
          {activeChar ? (
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
              {/* Header Info */}
              <div className="bg-card border border-border p-6 rounded shadow-xs space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'نام کامل شخصیت' : 'Character Name'}
                    </label>
                    <input
                      type="text"
                      value={activeChar.name}
                      onChange={e => handleUpdateChar('name', e.target.value)}
                      className="font-serif text-2xl font-bold text-foreground bg-transparent border-b border-border focus:border-primary focus:outline-none w-full pb-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'سن (Age)' : 'Age'}
                    </label>
                    <input
                      type="text"
                      value={activeChar.age || ''}
                      onChange={e => handleUpdateChar('age', e.target.value)}
                      placeholder="e.g. 34"
                      className="text-xs bg-background border border-input rounded px-3 py-1.5 text-foreground w-full font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'نقش در داستان' : 'Narrative Role'}
                    </label>
                    <select
                      value={activeChar.role}
                      onChange={e => handleUpdateChar('role', e.target.value)}
                      className="w-full text-xs bg-background border border-input rounded px-3 py-2 text-foreground font-medium"
                    >
                      <option value="protagonist">{language === 'fa' ? 'قهرمان اصلی (Protagonist)' : 'Protagonist'}</option>
                      <option value="antagonist">{language === 'fa' ? 'ضدقهرمان (Antagonist)' : 'Antagonist'}</option>
                      <option value="deuteragonist">{language === 'fa' ? 'مکمل اول (Deuteragonist)' : 'Deuteragonist'}</option>
                      <option value="supporting">{language === 'fa' ? 'شخصیت فرعی (Supporting)' : 'Supporting'}</option>
                      <option value="minor">{language === 'fa' ? 'شخصیت گذرا (Minor)' : 'Minor'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'آرکی‌تایپ (Archetype)' : 'Archetype'}
                    </label>
                    <input
                      type="text"
                      value={activeChar.archetype || ''}
                      onChange={e => handleUpdateChar('archetype', e.target.value)}
                      placeholder="e.g. Truthseeker, Reluctant Hero, Shadow Diplomat"
                      className="w-full text-xs bg-background border border-input rounded px-3 py-2 text-foreground"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                    {language === 'fa' ? 'خلاصه داستان و جایگاه شخصیت' : 'Summary & Story Role'}
                  </label>
                  <textarea
                    value={activeChar.summary}
                    onChange={e => handleUpdateChar('summary', e.target.value)}
                    rows={2}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground leading-relaxed resize-none"
                  />
                </div>
              </div>

              {/* Personality, Motivation, Conflict */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-card border border-border p-4 rounded space-y-2">
                  <span className="text-xs font-serif font-bold text-foreground flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                    {language === 'fa' ? 'شخصیت و خلق‌وخو' : 'Personality Traits'}
                  </span>
                  <textarea
                    value={activeChar.personality || ''}
                    onChange={e => handleUpdateChar('personality', e.target.value)}
                    placeholder="Temperament, habits, humor, moral code, flaws..."
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2 text-foreground resize-none leading-relaxed"
                  />
                </div>

                <div className="bg-card border border-border p-4 rounded space-y-2">
                  <span className="text-xs font-serif font-bold text-foreground flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                    {language === 'fa' ? 'انگیزه و خواسته اصلی' : 'Core Motivation'}
                  </span>
                  <textarea
                    value={activeChar.motivation || ''}
                    onChange={e => handleUpdateChar('motivation', e.target.value)}
                    placeholder="What drives them? What is their burning desire?"
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2 text-foreground resize-none leading-relaxed"
                  />
                </div>

                <div className="bg-card border border-border p-4 rounded space-y-2">
                  <span className="text-xs font-serif font-bold text-foreground flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-destructive" />
                    {language === 'fa' ? 'کشمکش و مانع درونی' : 'Conflict & Flaw'}
                  </span>
                  <textarea
                    value={activeChar.conflict || ''}
                    onChange={e => handleUpdateChar('conflict', e.target.value)}
                    placeholder="Internal and external obstacles, fears, secret guilt..."
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2 text-foreground resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Appearance & Sensory Details */}
              <div className="bg-card border border-border p-5 rounded space-y-2">
                <span className="text-xs font-serif font-bold text-foreground block">
                  {language === 'fa' ? 'ظاهر فیزیکی، پوشش و جلوه‌های حسی' : 'Appearance, Wardrobe & Sensory Quirks'}
                </span>
                <textarea
                  value={activeChar.appearance || ''}
                  onChange={e => handleUpdateChar('appearance', e.target.value)}
                  placeholder="Height, eye color, distinct scars, signature gait, scent, unique attire..."
                  rows={3}
                  className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground resize-none leading-relaxed"
                />
              </div>

              {/* Character Relationships Matrix */}
              <div className="bg-card border border-border p-5 rounded space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-serif font-bold text-foreground flex items-center gap-1.5">
                      <HeartHandshake className="w-4 h-4 text-primary" />
                      {language === 'fa' ? 'پیوندها و روابط بین شخصیت‌ها' : 'Character Relationships & Dynamics'}
                    </span>
                    <p className="text-xs text-muted-foreground">
                      {language === 'fa'
                        ? 'رابطه این شخصیت با سایر اعضای رمان (اتحاد، رقابت، عشق، تضاد تاریخی)'
                        : 'Define bonds, tensions, allegiances, and rivalries with other cast members.'}
                    </p>
                  </div>
                  {novel.characters.length > 1 && (
                    <button
                      onClick={handleAddRelationship}
                      className="px-2.5 py-1 bg-primary text-primary-foreground text-xs rounded hover:opacity-90 transition cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{language === 'fa' ? 'افزودن رابطه' : 'Add Relationship'}</span>
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {(activeChar.relationships || []).length === 0 ? (
                    <div className="text-xs text-muted-foreground italic p-3 bg-muted/20 rounded">
                      {language === 'fa'
                        ? 'هنوز رابطه‌ای ثبت نشده است. روی افزودن رابطه کلیک کنید.'
                        : 'No specific relationships linked yet. Click "Add Relationship" to map dynamics.'}
                    </div>
                  ) : (
                    (activeChar.relationships || []).map(rel => {
                      return (
                        <div key={rel.id} className="p-3 rounded border border-border bg-background space-y-2">
                          <div className="flex items-center gap-3">
                            <select
                              value={rel.targetCharacterId}
                              onChange={e => handleUpdateRelationship(rel.id, 'targetCharacterId', e.target.value)}
                              className="text-xs bg-card border border-input rounded px-2.5 py-1 font-semibold text-foreground"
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
                              onChange={e => handleUpdateRelationship(rel.id, 'relationshipType', e.target.value)}
                              placeholder="Relationship type (e.g. Secret Rival, Mentor, Estranged Sibling)"
                              className="flex-1 text-xs bg-card border border-input rounded px-2.5 py-1 text-foreground"
                            />

                            <button
                              onClick={() => handleDeleteRelationship(rel.id)}
                              className="text-muted-foreground hover:text-destructive p-1 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <textarea
                            value={rel.description}
                            onChange={e => handleUpdateRelationship(rel.id, 'description', e.target.value)}
                            placeholder="Description of the dynamic, shared past history, or secret leverage..."
                            rows={2}
                            className="w-full text-xs bg-card border border-input rounded p-2 text-foreground resize-none"
                          />
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Backstory & Author Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-card border border-border p-4 rounded space-y-2">
                  <span className="text-xs font-serif font-bold text-foreground block">
                    {language === 'fa' ? 'پیشینه و گذشته شخصیت' : 'Character Backstory'}
                  </span>
                  <textarea
                    value={activeChar.backstory || ''}
                    onChange={e => handleUpdateChar('backstory', e.target.value)}
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground resize-none leading-relaxed"
                  />
                </div>
                <div className="bg-card border border-border p-4 rounded space-y-2">
                  <span className="text-xs font-serif font-bold text-foreground block">
                    {language === 'fa' ? 'یادداشت‌های محرمانه نویسنده' : 'Confidential Plot Notes'}
                  </span>
                  <textarea
                    value={activeChar.notes || ''}
                    onChange={e => handleUpdateChar('notes', e.target.value)}
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground resize-none leading-relaxed"
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* SECTION 2: LOCATIONS & ARCHITECTURE */}
      {activeSection === 'locations' && (
        <div className="flex-1 flex overflow-hidden">
          <div className="w-72 border-r border-border bg-card/60 flex flex-col shrink-0">
            <div className="p-3.5 border-b border-border flex items-center justify-between">
              <span className="font-serif font-bold text-xs text-foreground uppercase tracking-wider">
                {language === 'fa' ? 'مکان‌های داستان' : 'World Locations'}
              </span>
              <button
                onClick={handleAddLocation}
                className="p-1 rounded bg-primary text-primary-foreground hover:opacity-90 transition cursor-pointer"
                title="Add Location"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {(novel.locations || []).map(loc => {
                const isSelected = loc.id === activeLocation?.id;
                return (
                  <div
                    key={loc.id}
                    onClick={() => setSelectedLocationId(loc.id)}
                    className={`p-3 rounded-sm border transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-xs'
                        : 'border-transparent hover:bg-muted/60 text-foreground'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-serif font-bold text-sm text-foreground block truncate">
                        {loc.name}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{loc.type}</span>
                    </div>
                    {(novel.locations || []).length > 1 && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          handleDeleteLocation(loc.id);
                        }}
                        className="p-1 text-muted-foreground hover:text-destructive transition"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {activeLocation ? (
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
              <div className="bg-card border border-border p-6 rounded shadow-xs space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'نام مکان' : 'Location Name'}
                    </label>
                    <input
                      type="text"
                      value={activeLocation.name}
                      onChange={e => handleUpdateLocation(activeLocation.id, 'name', e.target.value)}
                      className="font-serif text-2xl font-bold text-foreground bg-transparent border-b border-border focus:border-primary focus:outline-none w-full pb-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                      {language === 'fa' ? 'نوع اقلیم / فضا' : 'Setting Type'}
                    </label>
                    <input
                      type="text"
                      value={activeLocation.type}
                      onChange={e => handleUpdateLocation(activeLocation.id, 'type', e.target.value)}
                      className="w-full text-xs bg-background border border-input rounded px-3 py-2 text-foreground"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                    {language === 'fa' ? 'توصیف جامع فضا' : 'Setting Description & Atmosphere'}
                  </label>
                  <textarea
                    value={activeLocation.description}
                    onChange={e => handleUpdateLocation(activeLocation.id, 'description', e.target.value)}
                    rows={4}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                    {language === 'fa' ? 'جلوه‌های حسی (صدا، بو، نور، بافت)' : 'Sensory Palette (Sounds, Aromas, Lighting, Textures)'}
                  </label>
                  <textarea
                    value={activeLocation.sensoryDetails || ''}
                    onChange={e => handleUpdateLocation(activeLocation.id, 'sensoryDetails', e.target.value)}
                    rows={3}
                    placeholder="e.g. Scent of burning sandalwood, echoes of cold marble water fountains..."
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                    {language === 'fa' ? 'اهمیت تاریخی یا روایی در رمان' : 'Historical & Narrative Significance'}
                  </label>
                  <textarea
                    value={activeLocation.historicalSignificance || ''}
                    onChange={e => handleUpdateLocation(activeLocation.id, 'historicalSignificance', e.target.value)}
                    rows={3}
                    className="w-full text-xs bg-background border border-input rounded p-2.5 text-foreground leading-relaxed"
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* SECTION 3: HISTORICAL TIMELINE */}
      {activeSection === 'timeline' && (
        <div className="flex-1 overflow-y-auto p-6 md:p-8 max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-serif font-bold text-foreground">
                {language === 'fa' ? 'خط زمانی و سیر تاریخی وقایع' : 'Historical Timeline & Event Sequence'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {language === 'fa'
                  ? 'ثبت و پیگیری رویدادهای گذشته، وقایع داستان و زمان‌بندی دقیق رمان'
                  : 'Track backstory milestones, inciting incidents, and active storyline chronologies.'}
              </p>
            </div>
            <button
              onClick={handleAddTimelineEvent}
              className="px-3 py-1.5 bg-primary text-primary-foreground text-xs rounded hover:opacity-90 transition cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'ثبت رویداد جدید' : 'Add Event'}</span>
            </button>
          </div>

          <div className="relative border-l-2 border-primary/40 pl-6 ml-4 space-y-6">
            {(novel.timeline || []).map(event => (
              <div key={event.id} className="relative bg-card border border-border p-4 rounded shadow-xs space-y-3">
                <div className="absolute -left-[31px] top-4 w-3.5 h-3.5 rounded-full bg-primary border-2 border-background" />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    value={event.dateOrEra}
                    onChange={e => handleUpdateTimeline(event.id, 'dateOrEra', e.target.value)}
                    placeholder="Date or Era (e.g. 1650 CE - Spring Equinox)"
                    className="text-xs font-mono font-bold text-primary bg-background border border-input rounded px-2.5 py-1 w-64"
                  />

                  <div className="flex items-center gap-2">
                    <select
                      value={event.category}
                      onChange={e => handleUpdateTimeline(event.id, 'category', e.target.value)}
                      className="text-[11px] bg-background border border-input rounded px-2 py-1 text-foreground"
                    >
                      <option value="historical">{language === 'fa' ? 'تاریخ کهن' : 'Historical Lore'}</option>
                      <option value="backstory">{language === 'fa' ? 'پیشینه شخصیت‌ها' : 'Character Backstory'}</option>
                      <option value="present_story">{language === 'fa' ? 'جریان رمان جاری' : 'Active Plot Event'}</option>
                    </select>

                    <button
                      onClick={() => handleDeleteTimeline(event.id)}
                      className="text-muted-foreground hover:text-destructive p-1 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={event.title}
                  onChange={e => handleUpdateTimeline(event.id, 'title', e.target.value)}
                  placeholder="Event Title..."
                  className="font-serif font-bold text-base text-foreground bg-transparent border-b border-border/60 focus:border-primary focus:outline-none w-full pb-0.5"
                />

                <textarea
                  value={event.description}
                  onChange={e => handleUpdateTimeline(event.id, 'description', e.target.value)}
                  placeholder="What happened during this event?"
                  rows={2}
                  className="w-full text-xs bg-background border border-input rounded p-2 text-foreground leading-relaxed"
                />

                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-0.5">
                    {language === 'fa' ? 'پیامد رویداد بر داستان رمان:' : 'Direct Impact on Story Arc:'}
                  </label>
                  <input
                    type="text"
                    value={event.impactOnStory}
                    onChange={e => handleUpdateTimeline(event.id, 'impactOnStory', e.target.value)}
                    placeholder="How does this event influence the characters’ current choices?"
                    className="w-full text-xs bg-background border border-input rounded px-2.5 py-1 text-foreground"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: LORE & WORLD MECHANICS */}
      {activeSection === 'lore' && (
        <div className="flex-1 overflow-y-auto p-6 md:p-8 max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-serif font-bold text-foreground">
                {language === 'fa' ? 'افسانه‌شناسی، گروه‌ها و قوانین جهان' : 'Lore, Mythos, Factions & Artifacts'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {language === 'fa'
                  ? 'ثبت قوانین جهان‌سازی، اسرار پنهان، جادو یا تکنولوژی و فرقه‌های مخفی'
                  : 'Document factions, magical treatises, sacred artifacts, and hidden plot twists.'}
              </p>
            </div>
            <button
              onClick={handleAddLore}
              className="px-3 py-1.5 bg-primary text-primary-foreground text-xs rounded hover:opacity-90 transition cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'افزودن مدخل لور' : 'Add Lore Entry'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(novel.lore || []).map(entry => (
              <div key={entry.id} className="bg-card border border-border p-5 rounded shadow-xs space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <select
                      value={entry.category}
                      onChange={e => handleUpdateLore(entry.id, 'category', e.target.value)}
                      className="text-[11px] bg-background border border-input rounded px-2 py-0.5 text-primary font-medium"
                    >
                      <option value="mythology">{language === 'fa' ? 'اساطیر و باورها' : 'Mythology & Lore'}</option>
                      <option value="magic_system">{language === 'fa' ? 'نظام جادو / دانش کهن' : 'Magic & Ancient Science'}</option>
                      <option value="factions">{language === 'fa' ? 'فرقه‌ها و خاندان‌ها' : 'Factions & Orders'}</option>
                      <option value="customs_culture">{language === 'fa' ? 'آداب و رسوم' : 'Customs & Culture'}</option>
                      <option value="artifacts">{language === 'fa' ? 'اشیا و دست‌سازها' : 'Relics & Artifacts'}</option>
                    </select>

                    <button
                      onClick={() => handleDeleteLore(entry.id)}
                      className="text-muted-foreground hover:text-destructive p-1 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={entry.title}
                    onChange={e => handleUpdateLore(entry.id, 'title', e.target.value)}
                    placeholder="Lore Entry Title..."
                    className="font-serif font-bold text-base text-foreground bg-transparent border-b border-border/60 focus:border-primary focus:outline-none w-full pb-1"
                  />

                  <textarea
                    value={entry.content}
                    onChange={e => handleUpdateLore(entry.id, 'content', e.target.value)}
                    placeholder="Document the lore, mythology, principles, or traditions..."
                    rows={5}
                    className="w-full text-xs bg-background border border-input rounded p-2 text-foreground leading-relaxed resize-none"
                  />
                </div>

                <div className="pt-2 border-t border-border/60">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-primary block mb-0.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {language === 'fa' ? 'پیچش داستانی یا حقیقت پنهان (Secret Reveal):' : 'Secret Reveal / Twist:'}
                  </label>
                  <input
                    type="text"
                    value={entry.secretReveal || ''}
                    onChange={e => handleUpdateLore(entry.id, 'secretReveal', e.target.value)}
                    placeholder="The twist revealed later in the book..."
                    className="w-full text-xs bg-background border border-input rounded px-2.5 py-1 text-foreground"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
