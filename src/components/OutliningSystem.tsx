import React, { useState } from 'react';
import {
  NovelProject,
  OutlineChapterItem,
  OutlineScene,
  OutlinePlotPoint,
  ElementStatus
} from '../types/novel';
import {
  Layers,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Clock,
  Circle,
  FileText,
  User,
  MapPin,
  Sparkles,
  ArrowRight,
  Filter,
  Check
} from 'lucide-react';

interface OutliningSystemProps {
  novel: NovelProject;
  onUpdateNovel: (updater: (prev: NovelProject) => NovelProject) => void;
  onSelectChapter: (chapterId: string) => void;
  language: 'en' | 'fa';
}

export const OutliningSystem: React.FC<OutliningSystemProps> = ({
  novel,
  onUpdateNovel,
  onSelectChapter,
  language
}) => {
  const [collapsedChapters, setCollapsedChapters] = useState<Record<string, boolean>>({});
  const [collapsedScenes, setCollapsedScenes] = useState<Record<string, boolean>>({});
  const [statusFilter, setStatusFilter] = useState<ElementStatus | 'all'>('all');

  const hierarchy = novel.outlineHierarchy || [];

  const toggleChapterCollapse = (id: string) => {
    setCollapsedChapters(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSceneCollapse = (id: string) => {
    setCollapsedScenes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Status Badge Helper
  const renderStatusBadge = (
    currentStatus: ElementStatus,
    onChange: (next: ElementStatus) => void
  ) => {
    const statusConfig = {
      'to-do': {
        label: language === 'fa' ? 'در انتظار' : 'To-Do',
        color: 'text-muted-foreground bg-muted border-border',
        icon: Circle
      },
      'in progress': {
        label: language === 'fa' ? 'در دست نگارش' : 'In Progress',
        color: 'text-amber-800 bg-amber-100/80 border-amber-300 dark:text-amber-200 dark:bg-amber-950/60',
        icon: Clock
      },
      'complete': {
        label: language === 'fa' ? 'تکمیل‌شده' : 'Complete',
        color: 'text-emerald-800 bg-emerald-100/80 border-emerald-300 dark:text-emerald-200 dark:bg-emerald-950/60',
        icon: CheckCircle2
      }
    };

    const cfg = statusConfig[currentStatus] || statusConfig['to-do'];
    const Icon = cfg.icon;

    return (
      <div className="relative inline-flex items-center">
        <select
          value={currentStatus}
          onChange={e => onChange(e.target.value as ElementStatus)}
          className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border appearance-none cursor-pointer pr-5 font-semibold ${cfg.color}`}
        >
          <option value="to-do">{language === 'fa' ? 'در انتظار (To-Do)' : 'To-Do'}</option>
          <option value="in progress">{language === 'fa' ? 'در حال نوشتن (In Progress)' : 'In Progress'}</option>
          <option value="complete">{language === 'fa' ? 'تکمیل‌شده (Complete)' : 'Complete'}</option>
        </select>
        <Icon className="w-3 h-3 absolute right-1.5 pointer-events-none opacity-70" />
      </div>
    );
  };

  // Add Chapter to Hierarchy
  const handleAddChapterItem = () => {
    const nextOrder = hierarchy.length + 1;
    const newChapItem: OutlineChapterItem = {
      id: `out-chap-${Date.now()}`,
      title: language === 'fa' ? `فصل ${nextOrder}: عنوان جدید` : `Chapter ${nextOrder}: Untitled`,
      synopsis: '',
      status: 'to-do',
      targetWordCount: 2000,
      order: nextOrder,
      scenes: []
    };

    onUpdateNovel(prev => ({
      ...prev,
      outlineHierarchy: [...(prev.outlineHierarchy || []), newChapItem],
      updatedAt: new Date().toISOString()
    }));
  };

  // Add Scene to Chapter
  const handleAddScene = (chapterId: string) => {
    const targetChapter = hierarchy.find(c => c.id === chapterId);
    if (!targetChapter) return;

    const nextOrder = (targetChapter.scenes?.length || 0) + 1;
    const newScene: OutlineScene = {
      id: `scene-${Date.now()}`,
      title: language === 'fa' ? `صحنه ${nextOrder}: برخورد جدید` : `Scene ${nextOrder}: Beat`,
      summary: '',
      status: 'to-do',
      order: nextOrder,
      plotPoints: []
    };

    onUpdateNovel(prev => ({
      ...prev,
      outlineHierarchy: (prev.outlineHierarchy || []).map(c =>
        c.id === chapterId ? { ...c, scenes: [...(c.scenes || []), newScene] } : c
      ),
      updatedAt: new Date().toISOString()
    }));
  };

  // Add Plot Point to Scene
  const handleAddPlotPoint = (chapterId: string, sceneId: string) => {
    const newPt: OutlinePlotPoint = {
      id: `pt-${Date.now()}`,
      title: language === 'fa' ? 'نقطه عطف / کنش' : 'Beat Action / Climax',
      description: '',
      status: 'to-do',
      order: 1
    };

    onUpdateNovel(prev => ({
      ...prev,
      outlineHierarchy: (prev.outlineHierarchy || []).map(c => {
        if (c.id !== chapterId) return c;
        return {
          ...c,
          scenes: (c.scenes || []).map(s => {
            if (s.id !== sceneId) return s;
            return {
              ...s,
              plotPoints: [...(s.plotPoints || []), newPt]
            };
          })
        };
      }),
      updatedAt: new Date().toISOString()
    }));
  };

  // Update Chapter in Hierarchy
  const handleUpdateChapterItem = (chapterId: string, updates: Partial<OutlineChapterItem>) => {
    onUpdateNovel(prev => ({
      ...prev,
      outlineHierarchy: (prev.outlineHierarchy || []).map(c =>
        c.id === chapterId ? { ...c, ...updates } : c
      ),
      updatedAt: new Date().toISOString()
    }));
  };

  // Delete Chapter from Hierarchy
  const handleDeleteChapterItem = (chapterId: string) => {
    onUpdateNovel(prev => ({
      ...prev,
      outlineHierarchy: (prev.outlineHierarchy || []).filter(c => c.id !== chapterId),
      updatedAt: new Date().toISOString()
    }));
  };

  // Update Scene
  const handleUpdateScene = (
    chapterId: string,
    sceneId: string,
    updates: Partial<OutlineScene>
  ) => {
    onUpdateNovel(prev => ({
      ...prev,
      outlineHierarchy: (prev.outlineHierarchy || []).map(c => {
        if (c.id !== chapterId) return c;
        return {
          ...c,
          scenes: (c.scenes || []).map(s => (s.id === sceneId ? { ...s, ...updates } : s))
        };
      }),
      updatedAt: new Date().toISOString()
    }));
  };

  // Delete Scene
  const handleDeleteScene = (chapterId: string, sceneId: string) => {
    onUpdateNovel(prev => ({
      ...prev,
      outlineHierarchy: (prev.outlineHierarchy || []).map(c => {
        if (c.id !== chapterId) return c;
        return {
          ...c,
          scenes: (c.scenes || []).filter(s => s.id !== sceneId)
        };
      }),
      updatedAt: new Date().toISOString()
    }));
  };

  // Update Plot Point
  const handleUpdatePlotPoint = (
    chapterId: string,
    sceneId: string,
    ptId: string,
    updates: Partial<OutlinePlotPoint>
  ) => {
    onUpdateNovel(prev => ({
      ...prev,
      outlineHierarchy: (prev.outlineHierarchy || []).map(c => {
        if (c.id !== chapterId) return c;
        return {
          ...c,
          scenes: (c.scenes || []).map(s => {
            if (s.id !== sceneId) return s;
            return {
              ...s,
              plotPoints: (s.plotPoints || []).map(p => (p.id === ptId ? { ...p, ...updates } : p))
            };
          })
        };
      }),
      updatedAt: new Date().toISOString()
    }));
  };

  // Delete Plot Point
  const handleDeletePlotPoint = (chapterId: string, sceneId: string, ptId: string) => {
    onUpdateNovel(prev => ({
      ...prev,
      outlineHierarchy: (prev.outlineHierarchy || []).map(c => {
        if (c.id !== chapterId) return c;
        return {
          ...c,
          scenes: (c.scenes || []).map(s => {
            if (s.id !== sceneId) return s;
            return {
              ...s,
              plotPoints: (s.plotPoints || []).filter(p => p.id !== ptId)
            };
          })
        };
      }),
      updatedAt: new Date().toISOString()
    }));
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Outlining Header Bar */}
      <div className="px-6 py-3 bg-card border-b border-border flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-primary/10 text-primary flex items-center justify-center font-bold">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif font-bold text-sm text-foreground flex items-center gap-2">
              {language === 'fa' ? 'طرح درختی رمان: فصل‌ها، صحنه‌ها و نقاط عطف' : 'Hierarchical Outlining: Chapters, Scenes & Plot Points'}
              <span className="text-[10px] px-2 py-0.5 rounded bg-primary/15 text-primary font-mono font-medium">
                {hierarchy.length} {language === 'fa' ? 'فصل طرح‌شده' : 'Outlined Chapters'}
              </span>
            </h2>
            <p className="text-xs text-muted-foreground">
              {language === 'fa'
                ? 'ساختار سلسله‌مراتبی رمان با مدیریت وضعیت (در انتظار، در دست نگارش، تکمیل‌شده)'
                : 'Structure scenes and beats with notes and status tracking (To-Do, In Progress, Complete)'}
            </p>
          </div>
        </div>

        {/* Filter and Add Chapter */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mr-2">
            <Filter className="w-3.5 h-3.5" />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
              className="bg-background border border-input rounded px-2 py-1 text-xs text-foreground focus:outline-none"
            >
              <option value="all">{language === 'fa' ? 'همه وضعیت‌ها' : 'All Statuses'}</option>
              <option value="to-do">{language === 'fa' ? 'فقط در انتظار' : 'To-Do'}</option>
              <option value="in progress">{language === 'fa' ? 'فقط در دست نگارش' : 'In Progress'}</option>
              <option value="complete">{language === 'fa' ? 'فقط تکمیل‌شده' : 'Complete'}</option>
            </select>
          </div>

          <button
            onClick={handleAddChapterItem}
            className="px-3.5 py-1.5 bg-primary text-primary-foreground text-xs font-semibold rounded hover:opacity-90 transition cursor-pointer flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'fa' ? 'افزودن فصل به ساختار' : 'Add Chapter'}</span>
          </button>
        </div>
      </div>

      {/* Main Hierarchy Tree Body */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-5xl mx-auto w-full">
        {hierarchy.length === 0 ? (
          <div className="text-center p-12 bg-card border border-border rounded">
            <Layers className="w-10 h-10 text-primary mx-auto mb-3 opacity-60" />
            <h3 className="font-serif font-bold text-base text-foreground mb-1">
              {language === 'fa' ? 'هیچ فصلی در طرح کلی ایجاد نشده است' : 'No Outline Structure Created'}
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              {language === 'fa'
                ? 'با کلیک بر روی دکمه افزودن فصل، نقشه راه رمان خود را ترسیم کنید.'
                : 'Start drafting your scenes and plot points with the button above.'}
            </p>
            <button
              onClick={handleAddChapterItem}
              className="px-4 py-2 bg-primary text-primary-foreground rounded text-xs font-medium"
            >
              {language === 'fa' ? 'ایجاد اولین فصل طرح' : 'Create First Chapter'}
            </button>
          </div>
        ) : (
          hierarchy.map((chapItem, cIndex) => {
            const isChapterCollapsed = collapsedChapters[chapItem.id];
            // Filter by status if requested
            if (statusFilter !== 'all' && chapItem.status !== statusFilter) return null;

            return (
              <div
                key={chapItem.id}
                className="bg-card border border-border rounded-lg shadow-xs overflow-hidden transition-all"
              >
                {/* LEVEL 1: CHAPTER HEADER */}
                <div className="p-4 bg-muted/40 border-b border-border/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 flex-1 min-w-[280px]">
                    <button
                      onClick={() => toggleChapterCollapse(chapItem.id)}
                      className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                      title="Toggle Chapter Collapse"
                    >
                      {isChapterCollapsed ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    <div className="flex-1">
                      <input
                        type="text"
                        value={chapItem.title}
                        onChange={e => handleUpdateChapterItem(chapItem.id, { title: e.target.value })}
                        className="font-serif font-bold text-base text-foreground bg-transparent border-none focus:outline-none w-full"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Status Dropdown */}
                    {renderStatusBadge(chapItem.status, nextStatus =>
                      handleUpdateChapterItem(chapItem.id, { status: nextStatus })
                    )}

                    {/* Word Target */}
                    <div className="flex items-center gap-1 text-[11px] font-mono text-muted-foreground bg-background px-2 py-0.5 rounded border border-border">
                      <span>Target:</span>
                      <input
                        type="number"
                        value={chapItem.targetWordCount || 2000}
                        onChange={e =>
                          handleUpdateChapterItem(chapItem.id, {
                            targetWordCount: parseInt(e.target.value) || 0
                          })
                        }
                        className="w-14 bg-transparent text-foreground focus:outline-none text-right font-mono"
                      />
                      <span>words</span>
                    </div>

                    {/* Add Scene to this Chapter */}
                    <button
                      onClick={() => handleAddScene(chapItem.id)}
                      className="px-2.5 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 border border-primary/30 text-xs flex items-center gap-1 cursor-pointer font-medium"
                      title="Add Scene"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{language === 'fa' ? 'صحنه' : 'Scene'}</span>
                    </button>

                    {/* Delete Chapter Item */}
                    <button
                      onClick={() => handleDeleteChapterItem(chapItem.id)}
                      className="text-muted-foreground hover:text-destructive p-1 rounded cursor-pointer"
                      title="Delete Chapter"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {!isChapterCollapsed && (
                  <div className="p-4 space-y-4">
                    {/* Chapter Synopsis & Writer Notes */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                          {language === 'fa' ? 'خلاصه پیرنگ فصل' : 'Chapter Synopsis'}
                        </label>
                        <textarea
                          value={chapItem.synopsis || ''}
                          onChange={e => handleUpdateChapterItem(chapItem.id, { synopsis: e.target.value })}
                          placeholder="What happens in this chapter..."
                          rows={2}
                          className="w-full bg-background border border-input rounded p-2 text-foreground focus:outline-none resize-none leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                          {language === 'fa' ? 'یادداشت‌های ساختاری نویسنده' : 'Structural Writer Notes'}
                        </label>
                        <textarea
                          value={chapItem.notes || ''}
                          onChange={e => handleUpdateChapterItem(chapItem.id, { notes: e.target.value })}
                          placeholder="Tone, pacing, pacing checks, foreshadowing..."
                          rows={2}
                          className="w-full bg-background border border-input rounded p-2 text-foreground focus:outline-none resize-none leading-relaxed"
                        />
                      </div>
                    </div>

                    {/* LEVEL 2: SCENES LIST */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase font-mono tracking-wider">
                        <span>{language === 'fa' ? 'صحنه‌های این فصل' : 'Chapter Scenes'}</span>
                        <span className="text-[11px] font-normal lowercase font-sans">
                          {(chapItem.scenes || []).length} {language === 'fa' ? 'صحنه' : 'scenes'}
                        </span>
                      </div>

                      {(chapItem.scenes || []).length === 0 ? (
                        <div className="p-3 rounded border border-dashed border-border text-center text-xs text-muted-foreground">
                          {language === 'fa' ? 'هنوز صحنه‌ای اضافه نشده است.' : 'No scenes yet. Click "+ Scene" above.'}
                        </div>
                      ) : (
                        chapItem.scenes.map((scene, sIndex) => {
                          const isSceneCollapsed = collapsedScenes[scene.id];
                          return (
                            <div
                              key={scene.id}
                              className="rounded border border-border/80 bg-background/60 p-3.5 space-y-3 pl-4 border-l-4 border-l-primary/60"
                            >
                              {/* Scene Header */}
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                                  <button
                                    onClick={() => toggleSceneCollapse(scene.id)}
                                    className="p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                                  >
                                    {isSceneCollapsed ? (
                                      <ChevronRight className="w-3.5 h-3.5" />
                                    ) : (
                                      <ChevronDown className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                  <input
                                    type="text"
                                    value={scene.title}
                                    onChange={e =>
                                      handleUpdateScene(chapItem.id, scene.id, { title: e.target.value })
                                    }
                                    className="font-serif font-bold text-sm text-foreground bg-transparent border-none focus:outline-none flex-1"
                                  />
                                </div>

                                <div className="flex items-center gap-2">
                                  {renderStatusBadge(scene.status, nextStatus =>
                                    handleUpdateScene(chapItem.id, scene.id, { status: nextStatus })
                                  )}

                                  {/* POV Character Selector */}
                                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                    <User className="w-3 h-3 text-primary" />
                                    <select
                                      value={scene.povCharacterId || ''}
                                      onChange={e =>
                                        handleUpdateScene(chapItem.id, scene.id, {
                                          povCharacterId: e.target.value
                                        })
                                      }
                                      className="bg-card border border-input rounded px-2 py-0.5 text-[11px] text-foreground"
                                    >
                                      <option value="">{language === 'fa' ? 'زاویه دید (POV)' : 'POV Character'}</option>
                                      {novel.characters.map(c => (
                                        <option key={c.id} value={c.id}>
                                          {c.name}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  {/* Location Selector */}
                                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                    <MapPin className="w-3 h-3 text-primary" />
                                    <select
                                      value={scene.locationId || ''}
                                      onChange={e =>
                                        handleUpdateScene(chapItem.id, scene.id, {
                                          locationId: e.target.value
                                        })
                                      }
                                      className="bg-card border border-input rounded px-2 py-0.5 text-[11px] text-foreground"
                                    >
                                      <option value="">{language === 'fa' ? 'مکان رویداد' : 'Location'}</option>
                                      {(novel.locations || []).map(l => (
                                        <option key={l.id} value={l.id}>
                                          {l.name}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  {/* Add Plot Point */}
                                  <button
                                    onClick={() => handleAddPlotPoint(chapItem.id, scene.id)}
                                    className="px-2 py-0.5 rounded bg-muted hover:bg-muted/80 text-foreground border border-border text-[11px] flex items-center gap-1 cursor-pointer"
                                    title="Add Plot Point Beat"
                                  >
                                    <Sparkles className="w-3 h-3 text-primary" />
                                    <span>{language === 'fa' ? 'نقطه عطف' : 'Plot Point'}</span>
                                  </button>

                                  <button
                                    onClick={() => handleDeleteScene(chapItem.id, scene.id)}
                                    className="text-muted-foreground hover:text-destructive p-1 rounded cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              {!isSceneCollapsed && (
                                <div className="space-y-3 pl-4 border-l border-border/50">
                                  {/* Scene Summary */}
                                  <input
                                    type="text"
                                    value={scene.summary}
                                    onChange={e =>
                                      handleUpdateScene(chapItem.id, scene.id, { summary: e.target.value })
                                    }
                                    placeholder={
                                      language === 'fa'
                                        ? 'خلاصه رویداد صحنه، شروع، تنش میانی و بحران پایان صحنه...'
                                        : 'Scene conflict, opening atmosphere, turning point, and resolution...'
                                    }
                                    className="w-full bg-card border border-input rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                                  />

                                  {/* LEVEL 3: PLOT POINTS / BEATS */}
                                  {(scene.plotPoints || []).length > 0 && (
                                    <div className="space-y-2 pt-1">
                                      <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block">
                                        {language === 'fa' ? 'نقاط عطف و کنش‌ها (Plot Points)' : 'Scene Beats & Key Actions:'}
                                      </span>
                                      {scene.plotPoints.map((pt, pIdx) => (
                                        <div
                                          key={pt.id}
                                          className="p-2 rounded bg-card border border-border flex items-center justify-between gap-2 text-xs"
                                        >
                                          <div className="flex items-center gap-2 flex-1">
                                            <span className="text-muted-foreground font-mono text-[10px]">
                                              #{pIdx + 1}
                                            </span>
                                            <input
                                              type="text"
                                              value={pt.title}
                                              onChange={e =>
                                                handleUpdatePlotPoint(chapItem.id, scene.id, pt.id, {
                                                  title: e.target.value
                                                })
                                              }
                                              className="font-medium text-foreground bg-transparent border-none focus:outline-none flex-1"
                                            />
                                            <input
                                              type="text"
                                              value={pt.description}
                                              onChange={e =>
                                                handleUpdatePlotPoint(chapItem.id, scene.id, pt.id, {
                                                  description: e.target.value
                                                })
                                              }
                                              placeholder="Description of the action or discovery..."
                                              className="text-muted-foreground bg-transparent border-none focus:outline-none flex-1 text-[11px]"
                                            />
                                          </div>

                                          <div className="flex items-center gap-2 shrink-0">
                                            {renderStatusBadge(pt.status, nextStatus =>
                                              handleUpdatePlotPoint(chapItem.id, scene.id, pt.id, {
                                                status: nextStatus
                                              })
                                            )}
                                            <button
                                              onClick={() =>
                                                handleDeletePlotPoint(chapItem.id, scene.id, pt.id)
                                              }
                                              className="text-muted-foreground hover:text-destructive p-0.5 rounded cursor-pointer"
                                            >
                                              <Trash2 className="w-3 h-3" />
                                            </button>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
