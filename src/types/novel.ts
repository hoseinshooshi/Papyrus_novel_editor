export type ElementStatus = 'to-do' | 'in progress' | 'complete';

export interface OutlinePlotPoint {
  id: string;
  title: string;
  description: string;
  status: ElementStatus;
  notes?: string;
  order: number;
}

export interface OutlineScene {
  id: string;
  title: string;
  summary: string;
  status: ElementStatus;
  povCharacterId?: string;
  locationId?: string;
  notes?: string;
  plotPoints: OutlinePlotPoint[];
  order: number;
}

export interface OutlineChapterItem {
  id: string;
  chapterId?: string; // links to actual NovelChapter
  title: string;
  synopsis: string;
  status: ElementStatus;
  targetWordCount: number;
  notes?: string;
  scenes: OutlineScene[];
  order: number;
}

export interface NovelChapter {
  id: string;
  title: string;
  order: number;
  content: string; // HTML
  synopsis: string;
  status: 'draft' | 'revised' | 'final';
  wordCount: number;
  targetWordCount?: number;
  updatedAt: string;
}

export interface CharacterRelationship {
  id: string;
  targetCharacterId: string;
  relationshipType: string; // e.g. "Mentor & Student", "Secret Rival", "Estranged Sibling"
  description: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  age?: string;
  role: 'protagonist' | 'antagonist' | 'deuteragonist' | 'supporting' | 'minor';
  archetype?: string;
  summary: string;
  appearance?: string;
  personality?: string;
  backstory?: string;
  motivation?: string;
  conflict?: string;
  notes?: string;
  relationships: CharacterRelationship[];
  tags?: string[];
  avatarUrl?: string;
  avatarFileId?: string;
  customFields?: { label: string; value: string }[];
}

export interface WorldLocation {
  id: string;
  name: string;
  type: string; // e.g. "City", "Palace", "Ruins", "Secret Workshop"
  description: string;
  sensoryDetails?: string;
  historicalSignificance?: string;
  tags?: string[];
}

export interface TimelineEvent {
  id: string;
  dateOrEra: string;
  title: string;
  description: string;
  impactOnStory: string;
  category: 'historical' | 'backstory' | 'present_story';
}

export interface LoreEntry {
  id: string;
  title: string;
  category: 'mythology' | 'magic_system' | 'factions' | 'customs_culture' | 'artifacts';
  content: string;
  secretReveal?: string;
}

export interface OutlineAct {
  id: string;
  title: string;
  summary: string;
  targetWordCount?: number;
  chapters: string[]; // chapter IDs in order
  color?: string;
  status?: ElementStatus;
}

export interface ResearchNote {
  id: string;
  title: string;
  category: 'worldbuilding' | 'history' | 'magic_system' | 'locations' | 'dialogue' | 'reference' | 'general';
  tags: string[];
  content: string;
  sourceUrl?: string;
  imageUrl?: string;
  imageFileId?: string;
  createdAt: string;
}

export interface CustomFont {
  name: string;
  fontFamily: string;
  url?: string; // external webfont URL or base64 data URI
  fileData?: string; // locally cached data URL for uploaded TTF/OTF/WOFF
  storageFileId?: string; // Appwrite Storage file ID
  fileName?: string;
  format?: 'truetype' | 'opentype' | 'woff' | 'woff2';
  isCustom: boolean;
}

export interface NovelProject {
  id: string;
  userId?: string;
  title: string;
  subtitle?: string;
  author: string;
  language: 'en' | 'fa'; // English or Farsi/Persian
  genre: string;
  logline: string;
  dailyGoal: number; // default e.g. 1000 words
  coverImage?: string; // locally cached data URL or external image link
  coverImageFileId?: string; // Appwrite Storage file ID
  customFonts: CustomFont[];
  activeFont: string;
  fontSize: number; // in px or pt (e.g. 18)
  lineSpacing: number; // e.g. 1.85
  paragraphIndent: boolean;
  pageNumbering: boolean;
  pageNumberPosition: 'top-right' | 'top-center' | 'bottom-center' | 'bottom-right';
  chapters: NovelChapter[];
  characters: CharacterProfile[];
  outlineActs: OutlineAct[];
  outlineHierarchy?: OutlineChapterItem[]; // Hierarchical structure: Chapter -> Scenes -> Plot Points
  locations: WorldLocation[];
  timeline: TimelineEvent[];
  lore: LoreEntry[];
  researchNotes: ResearchNote[];
  createdAt: string;
  updatedAt: string;
  lastSyncedToDrive?: string;
  driveFileId?: string;
}

export interface LookupDefinition {
  word: string;
  language: 'en' | 'fa';
  phonetic?: string;
  meanings: {
    partOfSpeech: string;
    definition: string;
    example?: string;
    synonyms?: string[];
  }[];
}
