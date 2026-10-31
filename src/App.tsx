import React, { useState, useEffect } from 'react';
import { auth, googleProvider, db } from './lib/firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { NovelProject, LookupDefinition, CustomFont, NovelChapter } from './types/novel';
import { INITIAL_NOVEL, BUILT_IN_FONTS } from './lib/initialData';
import { exportToDocx, exportToPdf, exportToEpub, exportToKindle, downloadBlob } from './lib/exportUtils';
import { uploadToGoogleDrive } from './lib/driveService';
import { lookupWordDefinition } from './lib/dictionaryService';

// Components
import { NovelEditor } from './components/NovelEditor';
import { ChapterOrganizationSidebar } from './components/ChapterOrganizationSidebar';
import { OutliningSystem } from './components/OutliningSystem';
import { CharacterProfilesPanel as CharacterWorldHub } from './components/CharacterProfilesPanel';
import { ResearchNotesPanel } from './components/ResearchNotesPanel';
import { BookLayoutPreviewModal } from './components/BookLayoutPreviewModal';
import { BookFormatSettingsModal } from './components/BookFormatSettingsModal';
import { FontManagerModal } from './components/FontManagerModal';
import { QuickBrowserModal } from './components/QuickBrowserModal';
import { DefinitionPopup } from './components/DefinitionPopup';
import { CharacterSynopsisPopup } from './components/CharacterSynopsisPopup';

import { PapyrusLogo, LogoMotion } from './components/PapyrusLogo';

// Icons
import {
  Feather,
  BookOpen,
  Users,
  Layers,
  Sparkles,
  Download,
  UploadCloud,
  Eye,
  Settings,
  Globe,
  LogIn,
  LogOut,
  Moon,
  Sun,
  Target,
  CheckCircle2,
  FileCheck,
  AlertCircle,
  Type,
  Compass
} from 'lucide-react';

export default function App() {
  // Authentication & Google Drive token state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<string>('Draft saved');
  const [syncMotion, setSyncMotion] = useState<LogoMotion>('none');
  const [isHeaderLogoHovered, setIsHeaderLogoHovered] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);

  // Novel Data State (local storage + Firestore sync)
  const [novel, setNovel] = useState<NovelProject>(() => {
    const saved = localStorage.getItem('khabar_qalam_novel_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure new worldbuilding structures are present
        if (!parsed.locations) parsed.locations = INITIAL_NOVEL.locations;
        if (!parsed.timeline) parsed.timeline = INITIAL_NOVEL.timeline;
        if (!parsed.lore) parsed.lore = INITIAL_NOVEL.lore;
        if (!parsed.outlineHierarchy) parsed.outlineHierarchy = INITIAL_NOVEL.outlineHierarchy;
        if (!parsed.dailyGoal) parsed.dailyGoal = 1000;
        return parsed;
      } catch (e) {
        console.error('Failed to parse local storage novel:', e);
      }
    }
    return INITIAL_NOVEL;
  });

  // Active views & navigation
  const [activeTab, setActiveTab] = useState<'editor' | 'outline' | 'hub' | 'research'>('editor');
  const [activeChapterId, setActiveChapterId] = useState<string>(novel.chapters[0]?.id || 'chap-1');

  // Modals & Popups
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFontManagerOpen, setIsFontManagerOpen] = useState(false);
  const [isQuickBrowserOpen, setIsQuickBrowserOpen] = useState(false);
  const [browserInitialQuery, setBrowserInitialQuery] = useState('');

  // Floating word definition state
  const [lookupDef, setLookupDef] = useState<LookupDefinition | null>(null);
  const [lookupPosition, setLookupPosition] = useState<{ top: number; left: number } | null>(null);

  // Character synopsis toggle state
  const [isSynopsisPopupOpen, setIsSynopsisPopupOpen] = useState(false);

  // Dark mode
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('novel_theme') === 'dark';
  });

  // Notification toast
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'info' | 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'info' | 'success' | 'error' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Toggle Dark Mode
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('novel_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('novel_theme', 'light');
    }
  }, [isDarkMode]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async user => {
      setCurrentUser(user);
      if (user) {
        try {
          const docRef = doc(db, 'novels', user.uid);
          const snap = await getDoc(docRef);
          if (snap.exists()) {
            const data = snap.data() as NovelProject;
            setNovel(data);
            if (data.chapters[0]) {
              setActiveChapterId(data.chapters[0].id);
            }
            setSyncStatus('Synced with Cloud');
          }
        } catch (err) {
          console.error('Firestore load error:', err);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Save to LocalStorage whenever novel changes
  useEffect(() => {
    localStorage.setItem('papyrus_novel_v3', JSON.stringify(novel));
    setSyncStatus('Draft saved');
    setSyncMotion('saved');
    const saveResetTimer = setTimeout(() => {
      setSyncMotion('none');
    }, 1800);

    // Inject any custom base64 fonts
    (novel.customFonts || []).forEach(f => {
      if (f.fileData) {
        const familyName = f.fontFamily.replace(/['",]/g, '').trim().split(' ')[0];
        const styleId = `font-face-${familyName}`;
        if (!document.getElementById(styleId)) {
          const styleTag = document.createElement('style');
          styleTag.id = styleId;
          styleTag.innerHTML = `
            @font-face {
              font-family: '${familyName}';
              src: url('${f.fileData}') format('${f.format || 'truetype'}');
              font-weight: normal;
              font-style: normal;
              font-display: swap;
            }
          `;
          document.head.appendChild(styleTag);
        }

        if ('FontFace' in window) {
          try {
            const fontFace = new FontFace(familyName, `url(${f.fileData})`);
            fontFace.load().then(loaded => document.fonts.add(loaded)).catch(() => {});
          } catch {
            // style tag fallback already appended
          }
        }
      }
    });

    if (currentUser) {
      setSyncMotion('loading');
      setSyncStatus('Syncing to Cloud...');
      const timer = setTimeout(async () => {
        try {
          const docRef = doc(db, 'novels', currentUser.uid);
          await setDoc(docRef, { ...novel, userId: currentUser.uid, updatedAt: new Date().toISOString() });
          setSyncStatus('Cloud Synced');
          setSyncMotion('saved');
          setTimeout(() => setSyncMotion('none'), 2500);
        } catch (err) {
          console.error('Firestore save error:', err);
          setSyncStatus('Local only (Cloud error)');
          setSyncMotion('error');
          setTimeout(() => setSyncMotion('none'), 3000);
        }
      }, 1500);

      return () => {
        clearTimeout(timer);
        clearTimeout(saveResetTimer);
      };
    }

    return () => clearTimeout(saveResetTimer);
  }, [novel, currentUser]);

  // Sign In with Google
  const handleSignIn = async () => {
    try {
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setGoogleAccessToken(credential.accessToken);
      }
      showToast(novel.language === 'fa' ? 'با موفقیت وارد شدید' : 'Signed in successfully', 'success');
    } catch (error: any) {
      if (error?.code === 'auth/popup-closed-by-user' || error?.code === 'auth/cancelled-popup-request') {
        setSyncStatus('Local storage active');
        return;
      }
      if (error?.code === 'auth/popup-blocked') {
        showToast(
          novel.language === 'fa'
            ? 'پنجره پاپ‌آپ ورود توسط مرورگر مسدود شد.'
            : 'Pop-up blocked by browser. Please allow popups for this site.',
          'error'
        );
        return;
      }
      showToast(error.message || 'Authentication error', 'error');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setGoogleAccessToken(null);
    showToast(novel.language === 'fa' ? 'از حساب کاربری خارج شدید' : 'Signed out', 'info');
  };

  // Upload to Google Drive
  const handleUploadDrive = async () => {
    if (!googleAccessToken) {
      await handleSignIn();
      return;
    }

    try {
      setSyncStatus('Uploading to Google Drive...');
      const docxBlob = await exportToDocx(novel);
      const safeName = `${novel.title.replace(/[^a-zA-Z0-9_\u0600-\u06FF-]/g, '_')}_Manuscript.docx`;
      const result = await uploadToGoogleDrive(
        googleAccessToken,
        safeName,
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        docxBlob
      );

      if (result.success) {
        setSyncStatus('Uploaded to Google Drive!');
        setNovel(prev => ({
          ...prev,
          lastSyncedToDrive: new Date().toISOString(),
          driveFileId: result.fileId
        }));
        showToast(
          novel.language === 'fa'
            ? `دست‌نویس با موفقیت در گوگل درایو ذخیره شد (${safeName})`
            : `Manuscript saved to Google Drive (${safeName})`,
          'success'
        );
      } else {
        throw new Error(result.error);
      }
    } catch (err: any) {
      console.error('Drive upload failed:', err);
      showToast(err.message || 'Google Drive Upload Error', 'error');
      setSyncStatus('Drive upload failed');
    }
  };

  // Export handlers
  const handleExportDocx = async () => {
    try {
      showToast(novel.language === 'fa' ? 'در حال آماده‌سازی فایل Word (.docx)...' : 'Compiling Word (.docx) manuscript...', 'info');
      const blob = await exportToDocx(novel);
      const safeTitle = (novel.title || 'Novel').replace(/[^a-zA-Z0-9_\u0600-\u06FF-]/g, '_');
      downloadBlob(blob, `${safeTitle}.docx`);
      showToast(novel.language === 'fa' ? 'فایل Word (.docx) با موفقیت دانلود شد' : 'Word (.docx) downloaded successfully', 'success');
    } catch (e: any) {
      showToast(e.message || 'Error exporting to Word', 'error');
    }
  };

  const handleExportPdf = async () => {
    try {
      showToast(novel.language === 'fa' ? 'در حال صفحه‌بندی کتاب و تولید PDF...' : 'Typesetting book layout & generating PDF...', 'info');
      const blob = await exportToPdf(novel);
      const safeTitle = (novel.title || 'Novel').replace(/[^a-zA-Z0-9_\u0600-\u06FF-]/g, '_');
      downloadBlob(blob, `${safeTitle}.pdf`);
      showToast(novel.language === 'fa' ? 'کتاب PDF با موفقیت دانلود شد' : 'Book PDF downloaded successfully', 'success');
    } catch (e: any) {
      showToast(e.message || 'Error exporting to PDF', 'error');
    }
  };

  const handleExportEpub = async () => {
    try {
      showToast(novel.language === 'fa' ? 'در حال ساخت فایل استاندارد EPUB 3 با فونت‌ها و ساختار فصل‌ها...' : 'Compiling EPUB 3 e-book with embedded fonts & TOC...', 'info');
      const blob = await exportToEpub(novel);
      const safeTitle = (novel.title || 'Novel').replace(/[^a-zA-Z0-9_\u0600-\u06FF-]/g, '_');
      downloadBlob(blob, `${safeTitle}.epub`);
      showToast(novel.language === 'fa' ? 'کتاب الکترونیک EPUB با موفقیت تولید و دانلود شد' : 'EPUB e-book downloaded successfully', 'success');
    } catch (e: any) {
      showToast(e.message || 'Error exporting to EPUB', 'error');
    }
  };

  const handleExportKindle = async () => {
    try {
      showToast(novel.language === 'fa' ? 'در حال ایجاد فایل بهینه‌شده برای آمازون کیندل (KDP)...' : 'Generating Amazon Kindle (KDP) ready e-book package...', 'info');
      const blob = await exportToKindle(novel);
      const safeTitle = (novel.title || 'Novel').replace(/[^a-zA-Z0-9_\u0600-\u06FF-]/g, '_');
      downloadBlob(blob, `${safeTitle}_Kindle_KDP.epub`);
      showToast(novel.language === 'fa' ? 'بسته انتشار کیندل (KDP) با موفقیت دانلود شد' : 'Kindle KDP package downloaded successfully', 'success');
    } catch (e: any) {
      showToast(e.message || 'Error exporting to Kindle', 'error');
    }
  };

  // Word selection lookup trigger
  const handleWordLookup = async (word: string, position: { top: number; left: number }) => {
    const def = await lookupWordDefinition(word, novel.language);
    if (def) {
      setLookupDef(def);
      setLookupPosition(position);
    }
  };

  const handleAddDefinitionToResearch = (def: LookupDefinition) => {
    const newNote = {
      id: `res-def-${Date.now()}`,
      title: def.word,
      category: 'reference' as const,
      tags: ['Definition', def.language === 'fa' ? 'واژه' : 'Vocabulary'],
      content: def.meanings.map(m => `[${m.partOfSpeech}] ${m.definition} ${m.example ? `("${m.example}")` : ''}`).join('\n\n'),
      createdAt: new Date().toISOString()
    };

    setNovel(prev => ({
      ...prev,
      researchNotes: [newNote, ...prev.researchNotes]
    }));
    setLookupDef(null);
  };

  const handleAddCustomFont = (font: CustomFont) => {
    setNovel(prev => ({
      ...prev,
      customFonts: [...(prev.customFonts || []).filter(f => f.fontFamily !== font.fontFamily), font],
      activeFont: font.fontFamily
    }));
  };

  const allFonts: CustomFont[] = [...BUILT_IN_FONTS, ...(novel.customFonts || [])];
  const activeChapter = novel.chapters.find(c => c.id === activeChapterId) || novel.chapters[0];

  // Persistent Chapter Word Count and Goal Progress
  const currentChapterWordCount = activeChapter?.wordCount || 0;
  const currentChapterGoal = activeChapter?.targetWordCount || novel.dailyGoal || 1500;
  const currentChapterProgress = Math.min(100, Math.round((currentChapterWordCount / currentChapterGoal) * 100));

  return (
    <div
      dir={novel.language === 'fa' ? 'rtl' : 'ltr'}
      className="flex flex-col h-screen w-screen bg-background text-foreground overflow-hidden font-sans"
    >
      {/* Primary Top Header Bar with Persistent Progress & Word Tracker */}
      <header className="h-14 border-b border-border bg-card flex items-center justify-between px-3 sm:px-6 shrink-0 shadow-xs z-30">
        {/* Left Brand & Novel Selector with Papyrus Logo */}
        <div className="flex items-center gap-3">
          <div
            className="group cursor-pointer flex items-center gap-2"
            onMouseEnter={() => setIsHeaderLogoHovered(true)}
            onMouseLeave={() => setIsHeaderLogoHovered(false)}
            onClick={() => setActiveTab('editor')}
            title="Papyrus — Novelist Studio"
          >
            <PapyrusLogo
              size="sm"
              variant="adaptive"
              motion={isHeaderLogoHovered ? 'hover' : 'none'}
            />
            <div className="hidden sm:flex flex-col">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-serif font-bold text-sm tracking-wide text-foreground">
                  Papyrus
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-primary/15 text-primary border border-primary/20">
                  {novel.language === 'fa' ? 'رمان' : 'Studio'}
                </span>
              </div>
              <span className="text-[10px] text-muted-foreground font-serif italic">
                {novel.language === 'fa' ? 'استودیو نگارش' : 'Novelist Suite'}
              </span>
            </div>
          </div>

          <div className="border-l border-border pl-3">
            <div className="flex items-center gap-2">
              <h1 className="font-serif font-bold text-sm tracking-tight text-foreground truncate max-w-[120px] sm:max-w-xs">
                {novel.title}
              </h1>
            </div>
            <div className="text-[11px] text-muted-foreground flex items-center gap-2">
              <span className="truncate max-w-[85px]">{novel.author}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px]">
                {syncMotion !== 'none' && (
                  <PapyrusLogo size="xs" variant="transparent" motion={syncMotion} className="w-3.5 h-3.5 shrink-0" />
                )}
                {syncStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Persistent Word Count & Progress Indicator for Current Chapter */}
        <div className="flex items-center gap-2 bg-muted/60 border border-border px-3 py-1 rounded-md shadow-2xs">
          <Target className="w-3.5 h-3.5 text-primary" />
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-3 text-[11px] font-mono leading-tight">
              <span className="font-semibold text-foreground">
                {currentChapterWordCount.toLocaleString()}
                <span className="font-normal text-muted-foreground"> / {currentChapterGoal.toLocaleString()} {novel.language === 'fa' ? 'کلمه' : 'words'}</span>
              </span>
              <span className="text-primary font-bold">{currentChapterProgress}%</span>
            </div>
            <div className="w-28 sm:w-36 h-1.5 bg-background rounded-full overflow-hidden mt-0.5 border border-border/50">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${currentChapterProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center Tabs: Editor, Outlining, Character & World Hub, Research */}
        <nav className="hidden lg:flex items-center gap-1 bg-muted/60 p-1 rounded-md border border-border/80">
          <button
            onClick={() => setActiveTab('editor')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'editor'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{novel.language === 'fa' ? 'نگارش' : 'Writing Desk'}</span>
          </button>

          <button
            onClick={() => setActiveTab('outline')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'outline'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{novel.language === 'fa' ? 'طرح درختی پیرنگ' : 'Outline & Beats'}</span>
          </button>

          <button
            onClick={() => setActiveTab('hub')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'hub'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{novel.language === 'fa' ? 'شخصیت‌ها و جهان‌سازی' : 'Cast & World Hub'}</span>
          </button>

          <button
            onClick={() => setActiveTab('research')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'research'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{novel.language === 'fa' ? 'برگه‌های پژوهش' : 'Research Cards'}</span>
          </button>
        </nav>

        {/* Right Tools: Preview, Drive, Export, Auth, Theme */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Quick Layout Preview */}
          <button
            onClick={() => setIsPreviewOpen(true)}
            className="px-2.5 py-1.5 rounded bg-muted hover:bg-muted/80 text-foreground border border-border text-xs flex items-center gap-1.5 transition cursor-pointer font-medium"
            title="Preview Book Layout Before Export"
          >
            <Eye className="w-3.5 h-3.5 text-primary" />
            <span className="hidden sm:inline">{novel.language === 'fa' ? 'پیش‌نمایش کتاب' : 'Book Preview'}</span>
          </button>

          {/* Google Drive Upload */}
          <button
            onClick={handleUploadDrive}
            className="px-2.5 py-1.5 rounded bg-primary text-primary-foreground text-xs flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer font-medium shadow-xs"
            title="Sync & Upload Manuscript to Google Drive"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Drive</span>
          </button>

          {/* Multi-Format Export Dropdown (PDF, Word, EPUB, Kindle) */}
          <div className="relative">
            <button
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="px-2.5 py-1.5 rounded bg-muted hover:bg-muted/80 text-foreground border border-border text-xs flex items-center gap-1.5 transition cursor-pointer font-medium"
              title="Export Novel Formats"
            >
              <Download className="w-3.5 h-3.5 text-primary" />
              <span className="hidden sm:inline">{novel.language === 'fa' ? 'خروجی' : 'Export'}</span>
            </button>

            {isExportMenuOpen && (
              <div
                dir={novel.language === 'fa' ? 'rtl' : 'ltr'}
                className="absolute top-full right-0 mt-1 z-50 bg-card border border-border shadow-xl rounded-lg p-1.5 w-52 text-xs animate-in fade-in space-y-1"
              >
                <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground border-b border-border/60">
                  {novel.language === 'fa' ? 'فرمت‌های خروجی کتاب' : 'E-Book & Print Exports'}
                </div>

                <button
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    handleExportPdf();
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-muted transition flex items-center gap-2 cursor-pointer"
                >
                  <span className="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center font-bold text-[10px]">
                    PDF
                  </span>
                  <div>
                    <span className="font-medium text-foreground block">
                      {novel.language === 'fa' ? 'کتاب چاپی (PDF)' : 'PDF Book Layout'}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">
                      {novel.language === 'fa' ? 'صفحه‌بندی وزیری با سرصفحه' : 'Formatted with running headers'}
                    </span>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    handleExportDocx();
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-muted transition flex items-center gap-2 cursor-pointer"
                >
                  <span className="w-6 h-6 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-[10px]">
                    DOC
                  </span>
                  <div>
                    <span className="font-medium text-foreground block">
                      {novel.language === 'fa' ? 'مایکروسافت ورد (.docx)' : 'Word (.docx)'}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">
                      {novel.language === 'fa' ? 'دست‌نویس استاندارد ویراستاری' : 'Full manuscript with formatting'}
                    </span>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    handleExportEpub();
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-muted transition flex items-center gap-2 cursor-pointer"
                >
                  <span className="w-6 h-6 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px]">
                    EPUB
                  </span>
                  <div>
                    <span className="font-medium text-foreground block">
                      {novel.language === 'fa' ? 'کتاب الکترونیک (EPUB 3)' : 'EPUB 3 E-Book'}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">
                      {novel.language === 'fa' ? 'فهرست تعاملی و فونت‌های تعبیه‌شده' : 'Embedded fonts & interactive TOC'}
                    </span>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    handleExportKindle();
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-muted transition flex items-center gap-2 cursor-pointer"
                >
                  <span className="w-6 h-6 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-[10px]">
                    KDP
                  </span>
                  <div>
                    <span className="font-medium text-foreground block">
                      {novel.language === 'fa' ? 'بسته آمازون کیندل (Kindle)' : 'Amazon Kindle (KDP)'}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">
                      {novel.language === 'fa' ? 'بهینه‌شده برای دستگاه‌های کیندل' : 'Kindle-optimized typography'}
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Book Format Settings */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
            title="Book Cover & Layout Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Dark Mode */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
            title="Toggle Day / Night Writing Atmosphere"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Sign In / User Profile */}
          {currentUser ? (
            <div className="flex items-center gap-2 pl-1 border-l border-border">
              <span className="text-xs text-foreground font-medium hidden md:inline truncate max-w-[90px]">
                {currentUser.displayName || currentUser.email?.split('@')[0]}
              </span>
              <button
                onClick={handleSignOut}
                className="p-1.5 text-muted-foreground hover:text-destructive transition cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleSignIn}
              className="px-2.5 py-1 text-xs border border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded transition cursor-pointer font-medium flex items-center gap-1"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{novel.language === 'fa' ? 'ورود' : 'Sign In'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Mobile Tab Bar */}
      <div className="flex lg:hidden border-b border-border bg-card px-2 py-1 justify-around text-xs">
        <button
          onClick={() => setActiveTab('editor')}
          className={`px-3 py-1 rounded ${activeTab === 'editor' ? 'bg-primary text-primary-foreground font-medium' : 'text-muted-foreground'}`}
        >
          {novel.language === 'fa' ? 'نوشتن' : 'Editor'}
        </button>
        <button
          onClick={() => setActiveTab('outline')}
          className={`px-3 py-1 rounded ${activeTab === 'outline' ? 'bg-primary text-primary-foreground font-medium' : 'text-muted-foreground'}`}
        >
          {novel.language === 'fa' ? 'پیرنگ' : 'Outline'}
        </button>
        <button
          onClick={() => setActiveTab('hub')}
          className={`px-3 py-1 rounded ${activeTab === 'hub' ? 'bg-primary text-primary-foreground font-medium' : 'text-muted-foreground'}`}
        >
          {novel.language === 'fa' ? 'جهان‌سازی' : 'World Hub'}
        </button>
        <button
          onClick={() => setActiveTab('research')}
          className={`px-3 py-1 rounded ${activeTab === 'research' ? 'bg-primary text-primary-foreground font-medium' : 'text-muted-foreground'}`}
        >
          {novel.language === 'fa' ? 'پژوهش' : 'Research'}
        </button>
      </div>

      {/* Main Workspace Body */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Tab 1: Editor View with Chapter Sidebar */}
        {activeTab === 'editor' && (
          <div className="flex-1 flex overflow-hidden w-full">
            <ChapterOrganizationSidebar
              novel={novel}
              activeChapterId={activeChapterId}
              onSelectChapter={setActiveChapterId}
              onUpdateNovel={setNovel}
              onOpenSettings={() => setIsSettingsOpen(true)}
              language={novel.language}
            />

            <NovelEditor
              novel={novel}
              activeChapter={activeChapter}
              onUpdateChapter={(chapId, updates) => {
                setNovel(prev => ({
                  ...prev,
                  chapters: prev.chapters.map(c => (c.id === chapId ? { ...c, ...updates } : c)),
                  updatedAt: new Date().toISOString()
                }));
              }}
              onUpdateNovel={setNovel}
              onWordLookup={handleWordLookup}
              onOpenQuickBrowser={q => {
                if (q) setBrowserInitialQuery(q);
                setIsQuickBrowserOpen(true);
              }}
              onOpenFontManager={() => setIsFontManagerOpen(true)}
              language={novel.language}
            />
          </div>
        )}

        {/* Tab 2: Outlining System */}
        {activeTab === 'outline' && (
          <OutliningSystem
            novel={novel}
            onUpdateNovel={setNovel}
            onSelectChapter={chapId => {
              setActiveChapterId(chapId);
              setActiveTab('editor');
            }}
            language={novel.language}
          />
        )}

        {/* Tab 3: Character Profiles & World-Building Hub */}
        {activeTab === 'hub' && (
          <CharacterWorldHub
            novel={novel}
            onUpdateNovel={setNovel}
            language={novel.language}
          />
        )}

        {/* Tab 4: Research Note Cards */}
        {activeTab === 'research' && (
          <ResearchNotesPanel
            novel={novel}
            onUpdateNovel={setNovel}
            onOpenQuickBrowser={q => {
              if (q) setBrowserInitialQuery(q);
              setIsQuickBrowserOpen(true);
            }}
            language={novel.language}
          />
        )}
      </main>

      {/* Interactive Definition Pop-up on Word Selection */}
      <DefinitionPopup
        definition={lookupDef}
        position={lookupPosition}
        onClose={() => setLookupDef(null)}
        onAddAsResearchNote={handleAddDefinitionToResearch}
        onOpenQuickBrowser={w => {
          setBrowserInitialQuery(w);
          setIsQuickBrowserOpen(true);
          setLookupDef(null);
        }}
        language={novel.language}
      />

      {/* Floating Character & Synopsis Reference Drawer */}
      <CharacterSynopsisPopup
        characters={novel.characters}
        isOpen={isSynopsisPopupOpen}
        onToggle={() => setIsSynopsisPopupOpen(!isSynopsisPopupOpen)}
        language={novel.language}
      />

      {/* Book Layout & Final Print/Export Preview Modal (Precise typeset pagination) */}
      <BookLayoutPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        novel={novel}
        onExportPdf={handleExportPdf}
        onExportDocx={handleExportDocx}
        onExportEpub={handleExportEpub}
        onExportKindle={handleExportKindle}
        language={novel.language}
      />

      {/* Book Format, Cover Art & Page Numbering Settings Modal */}
      <BookFormatSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        novel={novel}
        onUpdateNovel={setNovel}
        language={novel.language}
      />

      {/* Custom Font Manager Modal with direct .ttf/.otf file upload */}
      <FontManagerModal
        isOpen={isFontManagerOpen}
        onClose={() => setIsFontManagerOpen(false)}
        availableFonts={allFonts}
        activeFont={novel.activeFont}
        onSelectFont={family =>
          setNovel(prev => ({
            ...prev,
            activeFont: family,
            updatedAt: new Date().toISOString()
          }))
        }
        onAddCustomFont={handleAddCustomFont}
        onRemoveCustomFont={family =>
          setNovel(prev => ({
            ...prev,
            customFonts: (prev.customFonts || []).filter(f => f.fontFamily !== family)
          }))
        }
        onRenameCustomFont={(family, newName) =>
          setNovel(prev => ({
            ...prev,
            customFonts: (prev.customFonts || []).map(f =>
              f.fontFamily === family ? { ...f, name: newName } : f
            )
          }))
        }
        language={novel.language}
      />

      {/* Quick Internet Research Browser Modal */}
      <QuickBrowserModal
        isOpen={isQuickBrowserOpen}
        onClose={() => setIsQuickBrowserOpen(false)}
        initialQuery={browserInitialQuery}
        language={novel.language}
      />

      {/* Floating Toast Notification with Papyrus Logo Motions */}
      {toastMessage && (
        <div
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg shadow-2xl text-xs font-medium flex items-center gap-2.5 border animate-in fade-in slide-in-from-bottom-2 ${
            toastMessage.type === 'success'
              ? 'bg-card text-foreground border-primary/60 shadow-primary/10'
              : toastMessage.type === 'error'
              ? 'bg-destructive text-destructive-foreground border-destructive/50'
              : 'bg-card text-foreground border-border'
          }`}
        >
          <PapyrusLogo
            size="xs"
            variant={toastMessage.type === 'error' ? 'transparent' : 'adaptive'}
            motion={toastMessage.type === 'error' ? 'error' : 'notification'}
            className="shrink-0"
          />
          <span>{toastMessage.text}</span>
        </div>
      )}
    </div>
  );
}
