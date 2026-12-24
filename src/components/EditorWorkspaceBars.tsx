import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowRight,
  BarChart3,
  Bell,
  Bold,
  BookOpen,
  Check,
  ChevronDown,
  Cloud,
  CloudOff,
  Download,
  Eye,
  FileJson,
  FilePlus2,
  Home,
  ImagePlus,
  Layers,
  LayoutTemplate,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Menu,
  Move,
  Pencil,
  Redo2,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Type,
  Undo2,
  Unlock,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type {
  BoxStyleVariant,
  ChartKind,
  InlineTextStyle,
  SlideData,
  SlideLayout,
} from '../types/presentation';
import type { CollaboratorPresenceRecord, UserRole } from '../firebase/rbac';
import type { AuthUserProfile, CloudSyncState } from '../firebase/useCollaborativeDeck';
import {
  compressImageFileToDataUrl,
  LAYOUT_PRESETS,
} from '../utils/editorHelpers';
import { analyzeSlideComposition } from '../utils/smartSlideEngine';
import { sanitizeSlideText } from '../utils/textSanitizer';
import { BOX_STYLE_OPTIONS } from './BoxStyleHelpers';
import { FptLogo } from './FptLogo';

interface EditorWorkspaceBarsProps {
  slide: SlideData;
  slides: SlideData[];
  slideIndex: number;
  totalSlides: number;
  role: UserRole;
  canEdit: boolean;
  isAdmin: boolean;
  userProfile: AuthUserProfile | null;
  isSigningIn: boolean;
  authError: string | null;
  syncState: CloudSyncState;
  syncErrorDetail?: string | null;
  isRealtimeConnected?: boolean;
  onRetrySync?: () => void;
  isLocalDemoMode: boolean;
  demoRole: UserRole;
  presenceList: CollaboratorPresenceRecord[];
  otherPeers: CollaboratorPresenceRecord[];
  isEditMode: boolean;
  isEditorDrawerOpen: boolean;
  hasCustomLogo: boolean;
  customLogoUrl: string | null;
  activeStyleKey: string | null;
  statusMessage: string | null;
  onSetEditMode: (edit: boolean) => void;
  onToggleEditorDrawer: () => void;
  onToggleExport: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenShareModal: () => void;
  onChangeDemoRole: (role: UserRole) => void;
  onJumpToSlideId: (slideId: number) => void;
  onGoHome?: () => void;
  onSelectSlideIndex?: (index: number) => void;
  onUploadLogo: (dataUrl: string) => void;
  onResetLogo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onAddBlankSlide: () => void;
  onInsertBlock: (kind: 'text' | 'image' | 'chart') => void;
  onInsertTable: (preset: 'group-roster' | 'blank') => void;
  onInsertChartPreset: (kind: ChartKind) => void;
  onRestoreHiddenElements: () => void;
  onOpenIconGifPicker: () => void;
  onSwitchLayout: (
    layout: SlideLayout,
    imagePosition?: 'left' | 'right',
    hideMediaStrip?: boolean
  ) => void;
  onAutoBalanceSlide: () => void;
  onUpdateSlide: (updated: SlideData) => void;
  onExportProjectJson: () => void;
  onImportProjectJson: (rawJson: string) => void;
  onResetAllProject: () => void;
  onSanitizeAllSlides?: () => void;
}

const FPT_TEXT_COLORS = [
  { label: 'Đen Chuẩn KIDO', hex: '#241D1E' },
  { label: 'Đỏ Đậm KIDO', hex: '#8F1026' },
  { label: 'Đỏ KIDO', hex: '#C8102E' },
  { label: 'Vàng Ánh Kim', hex: '#D9A441' },
  { label: 'Xanh Đạt Chuẩn', hex: '#15803D' },
] as const;

function normalizeVietnameseSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export const EditorWorkspaceBars: React.FC<EditorWorkspaceBarsProps> = ({
  slide,
  slides,
  slideIndex,
  totalSlides,
  role,
  canEdit,
  isAdmin,
  userProfile,
  isSigningIn,
  authError,
  syncState,
  syncErrorDetail,
  isRealtimeConnected = false,
  onRetrySync,
  isLocalDemoMode,
  demoRole,
  presenceList,
  otherPeers,
  isEditMode,
  isEditorDrawerOpen,
  hasCustomLogo,
  customLogoUrl,
  activeStyleKey,
  statusMessage,
  onSetEditMode,
  onToggleEditorDrawer,
  onToggleExport,
  onSignIn,
  onSignOut,
  onOpenShareModal,
  onChangeDemoRole,
  onJumpToSlideId,
  onGoHome,
  onSelectSlideIndex,
  onUploadLogo,
  onResetLogo,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onAddBlankSlide,
  onInsertBlock,
  onInsertTable,
  onInsertChartPreset,
  onRestoreHiddenElements,
  onOpenIconGifPicker,
  onSwitchLayout,
  onAutoBalanceSlide,
  onUpdateSlide,
  onExportProjectJson,
  onImportProjectJson,
  onResetAllProject,
  onSanitizeAllSlides,
}) => {
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false);
  const [boxStyleMenuOpen, setBoxStyleMenuOpen] = useState(false);
  const [tableMenuOpen, setTableMenuOpen] = useState(false);
  const [chartMenuOpen, setChartMenuOpen] = useState(false);
  const [presenceMenuOpen, setPresenceMenuOpen] = useState(false);
  const [chapterMenuOpen, setChapterMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const layoutMenuRef = useRef<HTMLDivElement>(null);
  const boxStyleMenuRef = useRef<HTMLDivElement>(null);
  const tableMenuRef = useRef<HTMLDivElement>(null);
  const chartMenuRef = useRef<HTMLDivElement>(null);
  const presenceMenuRef = useRef<HTMLDivElement>(null);
  const chapterMenuRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const composition = useMemo(() => analyzeSlideComposition(slide), [slide]);

  // Dynamic chapter index derived directly from live slides array
  const chapterGroups = useMemo(() => {
    const groups: Array<{
      chapterNumber: number;
      chapterTitle: string;
      firstIndex: number;
      lastIndex: number;
      count: number;
    }> = [];
    slides.forEach((s, idx) => {
      const existing = groups.find((g) => g.chapterNumber === s.chapterNumber);
      if (existing) {
        existing.lastIndex = idx;
        existing.count += 1;
      } else {
        groups.push({
          chapterNumber: s.chapterNumber,
          chapterTitle: sanitizeSlideText(s.chapterTitle).text,
          firstIndex: idx,
          lastIndex: idx,
          count: 1,
        });
      }
    });
    return groups;
  }, [slides]);

  // Real-time search across slide titles, kickers, chapters, subtitles, and slide numbers
  const searchResults = useMemo(() => {
    const q = normalizeVietnameseSearch(searchQuery);
    if (!q) return [];
    const results: Array<{ index: number; slide: SlideData; cleanTitle: string; cleanChapter: string }> = [];
    for (let i = 0; i < slides.length; i += 1) {
      const s = slides[i];
      const cleanTitle = sanitizeSlideText(s.title).text;
      const cleanChapter = sanitizeSlideText(s.chapterTitle).text;
      const haystack = normalizeVietnameseSearch(
        `slide ${i + 1} chuong ${s.chapterNumber} ${cleanTitle} ${s.subtitle ?? ''} ${s.kicker ?? ''} ${cleanChapter}`
      );
      if (haystack.includes(q)) {
        results.push({ index: i, slide: s, cleanTitle, cleanChapter });
        if (results.length >= 8) break;
      }
    }
    return results;
  }, [slides, searchQuery]);

  const jumpToIndex = (idx: number) => {
    if (onSelectSlideIndex) {
      onSelectSlideIndex(idx);
    } else if (slides[idx]) {
      onJumpToSlideId(slides[idx].id);
    }
  };

  const handleGoHomeClick = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      jumpToIndex(0);
    }
    setChapterMenuOpen(false);
    setMobileNavOpen(false);
  };

  useEffect(() => {
    if (!layoutMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (layoutMenuRef.current && !layoutMenuRef.current.contains(e.target as Node)) {
        setLayoutMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [layoutMenuOpen]);

  useEffect(() => {
    if (!boxStyleMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (boxStyleMenuRef.current && !boxStyleMenuRef.current.contains(e.target as Node)) {
        setBoxStyleMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [boxStyleMenuOpen]);

  useEffect(() => {
    if (!tableMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (tableMenuRef.current && !tableMenuRef.current.contains(e.target as Node)) {
        setTableMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [tableMenuOpen]);

  useEffect(() => {
    if (!chartMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (chartMenuRef.current && !chartMenuRef.current.contains(e.target as Node)) {
        setChartMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [chartMenuOpen]);

  useEffect(() => {
    if (!presenceMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (presenceMenuRef.current && !presenceMenuRef.current.contains(e.target as Node)) {
        setPresenceMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [presenceMenuOpen]);

  useEffect(() => {
    if (!chapterMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (chapterMenuRef.current && !chapterMenuRef.current.contains(e.target as Node)) {
        setChapterMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [chapterMenuOpen]);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [accountMenuOpen]);

  useEffect(() => {
    if (!searchFocused) return;
    const onOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [searchFocused]);

  useEffect(() => {
    setConfirmReset(false);
    setBoxStyleMenuOpen(false);
    setTableMenuOpen(false);
    setChartMenuOpen(false);
    setChapterMenuOpen(false);
    setMobileNavOpen(false);
  }, [slide.id, isEditMode]);

  const targetStyleKey = activeStyleKey || 'title';
  const currentStyle: InlineTextStyle = slide.textStyles?.[targetStyleKey] ?? {};
  const isPositionsLocked = Boolean(slide.positionsLocked);
  const hiddenElementsCount = slide.hiddenElements?.length ?? 0;
  const hasBlockTransforms = Boolean(
    slide.blockTransforms && Object.keys(slide.blockTransforms).length > 0
  );

  const patchTextStyle = (patch: Partial<InlineTextStyle>) => {
    onUpdateSlide({
      ...slide,
      textStyles: {
        ...(slide.textStyles ?? {}),
        [targetStyleKey]: {
          ...currentStyle,
          ...patch,
        },
      },
    });
  };

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 640, 0.85, 220_000);
      onUploadLogo(dataUrl);
    } catch {
      // ignore invalid file
    }
    e.target.value = '';
  };

  const handleJsonFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportProjectJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const currentLayoutLabel =
    LAYOUT_PRESETS.find(
      (p) =>
        p.layout === slide.layout &&
        (!p.imagePosition || p.imagePosition === (slide.splitMedia?.imagePosition ?? 'right'))
    )?.label ?? 'Đổi bố cục (11 mẫu)';

  const roleBadgeLabel =
    role === 'admin' ? 'Admin' : role === 'editor' ? 'Cộng tác viên' : 'Chỉ xem';

  const shortUserName = userProfile
    ? (userProfile.displayName || userProfile.email.split('@')[0]).trim().split(/\s+/).slice(-2).join(' ')
    : '';

  const activityBadgeCount =
    (syncState === 'error' ? 1 : 0) +
    (canEdit ? otherPeers.length : 0) +
    (statusMessage ? 1 : 0);

  return (
    <div className="shrink-0 z-30 bg-white text-[#241D1E] border-b-2 border-[#C8102E] shadow-[0_1px_12px_rgba(36,29,30,0.04)]">
      {/* Local Demo Mode Banner — only visible if Firebase config is missing/placeholder */}
      {isLocalDemoMode && (
        <div
          data-testid="local-demo-banner"
          className="px-4 lg:px-6 py-1.5 bg-[#FCE8EC]/70 border-b border-[#E9E2E3] flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <span className="font-medium text-[#241D1E]">
            Chế độ Demo Nội bộ (chưa cấu hình Firebase Cloud) — Chuyển nhanh vai trò để xem thử:
          </span>
          <div className="flex items-center gap-1">
            {(['viewer', 'editor', 'admin'] as UserRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onChangeDemoRole(r)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                  demoRole === r
                    ? 'bg-[#C8102E] text-white'
                    : 'bg-white border border-[#E9E2E3] text-[#71676A] hover:text-[#241D1E]'
                }`}
              >
                {r === 'viewer' ? 'Khách xem' : r === 'editor' ? 'Editor' : 'Admin'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Primary Single-Row KIDO Corporate Modern Red Header */}
      <div className="h-14 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: KIDO Brand + Trang chủ + Khóa đào tạo (Real Chapter Menu) */}
        <div className="flex items-center gap-2 lg:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={handleGoHomeClick}
            title="Về trang bìa bài thuyết trình KIDO GROUP"
            className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] rounded-full cursor-pointer"
          >
            <FptLogo customLogoUrl={customLogoUrl} size="sm" onDark={false} />
          </button>

          {/* Desktop Primary Nav: Trang chủ & Khóa đào tạo */}
          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-1.5 ml-1">
            <button
              type="button"
              data-testid="nav-home-btn"
              onClick={handleGoHomeClick}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                slideIndex === 0
                  ? 'bg-[#FCE8EC] text-[#C8102E]'
                  : 'bg-[#F8F7F7] text-[#241D1E] hover:bg-[#FCE8EC]/70 hover:text-[#C8102E]'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Trang chủ</span>
            </button>

            <span className="h-4 w-px bg-[#E9E2E3] mx-0.5" aria-hidden="true" />

            {/* Real Chapter Selector Dropdown */}
            <div ref={chapterMenuRef} className="relative">
              <button
                type="button"
                data-testid="nav-chapters-btn"
                onClick={() => {
                  setPresenceMenuOpen(false);
                  setAccountMenuOpen(false);
                  setChapterMenuOpen((o) => !o);
                }}
                aria-expanded={chapterMenuOpen}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  chapterMenuOpen
                    ? 'bg-[#C8102E] text-white'
                    : 'bg-[#F8F7F7] text-[#241D1E] hover:bg-[#FCE8EC]/70 hover:text-[#C8102E]'
                }`}
              >
                <span>Khóa đào tạo</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${chapterMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {chapterMenuOpen && (
                <div
                  data-testid="chapter-nav-menu"
                  className="fixed left-4 sm:left-52 top-[60px] z-50 w-[330px] rounded-2xl bg-white border border-[#E9E2E3] shadow-[0_18px_40px_-14px_rgba(36,29,30,0.2)] p-2.5 space-y-1"
                >
                  <div className="px-2.5 py-1.5 border-b border-[#E9E2E3] flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#C8102E]">
                      Mục lục chuyên đề KIDO
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#71676A] tabular-nums">
                      {totalSlides} slides
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-1 pt-1">
                    {chapterGroups.map((ch) => {
                      const isCurrentChapter = slide.chapterNumber === ch.chapterNumber;
                      const numBadge =
                        ch.chapterNumber > 0
                          ? String(ch.chapterNumber).padStart(2, '0')
                          : '00';
                      return (
                        <button
                          key={ch.chapterNumber}
                          type="button"
                          data-testid={`chapter-jump-${ch.chapterNumber}`}
                          onClick={() => {
                            jumpToIndex(ch.firstIndex);
                            setChapterMenuOpen(false);
                          }}
                          className={`w-full text-left flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl transition-colors cursor-pointer ${
                            isCurrentChapter
                              ? 'bg-[#FCE8EC] text-[#C8102E]'
                              : 'hover:bg-[#F8F7F7] text-[#241D1E]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                                isCurrentChapter
                                  ? 'bg-[#C8102E] text-white'
                                  : 'bg-[#FCE8EC] text-[#C8102E]'
                              }`}
                            >
                              {numBadge}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">
                                {ch.chapterNumber > 0
                                  ? `Chương ${ch.chapterNumber}: ${ch.chapterTitle}`
                                  : ch.chapterTitle}
                              </p>
                              <p className="text-[10.5px] text-[#71676A] font-mono tabular-nums">
                                {ch.lastIndex - ch.firstIndex + 1 === ch.count
                                  ? `Slide ${ch.firstIndex + 1}${ch.lastIndex > ch.firstIndex ? `–${ch.lastIndex + 1}` : ''} (${ch.count})`
                                  : `${ch.count} slides (Mở đầu & Tổng kết)`}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Center: Live Slide Search Bar (Desktop/Tablet) + Present/Edit Mode Toggle when canEdit */}
        <div className="flex-1 flex items-center justify-center gap-2.5 min-w-0 max-w-[540px]">
          <div ref={searchBoxRef} className="hidden md:block relative flex-1 min-w-[180px] max-w-[340px]">
            <div
              className={`flex items-center gap-2 h-9 px-3.5 rounded-full border transition-colors ${
                searchFocused
                  ? 'bg-white border-[#C8102E] ring-2 ring-[#C8102E]/15'
                  : 'bg-[#F8F7F7] border-[#E9E2E3] hover:border-[#C8102E]/40'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-[#71676A] shrink-0" />
              <input
                type="text"
                data-testid="header-slide-search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchFocused(false);
                    (e.target as HTMLInputElement).blur();
                  } else if (e.key === 'Enter' && searchResults.length > 0) {
                    e.preventDefault();
                    jumpToIndex(searchResults[0].index);
                    setSearchQuery('');
                    setSearchFocused(false);
                    (e.target as HTMLInputElement).blur();
                  }
                }}
                placeholder="Tìm kiếm slide, chủ đề..."
                aria-label="Tìm kiếm slide, chủ đề"
                className="w-full bg-transparent text-xs text-[#241D1E] placeholder:text-[#71676A] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="text-[#71676A] hover:text-[#241D1E] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div
                data-testid="header-search-results"
                className="absolute left-0 right-0 top-[42px] z-50 rounded-2xl bg-white border border-[#E9E2E3] shadow-[0_18px_40px_-14px_rgba(36,29,30,0.2)] p-2 space-y-1 max-h-80 overflow-y-auto"
              >
                {searchResults.length === 0 ? (
                  <p className="px-3 py-3 text-xs text-[#71676A] text-center">
                    Không tìm thấy slide phù hợp với “{searchQuery}”
                  </p>
                ) : (
                  searchResults.map((item) => (
                    <button
                      key={item.slide.id}
                      type="button"
                      data-testid={`search-result-${item.index}`}
                      onClick={() => {
                        jumpToIndex(item.index);
                        setSearchQuery('');
                        setSearchFocused(false);
                      }}
                      className="w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-xl hover:bg-[#FCE8EC]/70 transition-colors cursor-pointer"
                    >
                      <span className="mt-0.5 px-2 py-0.5 rounded-md bg-[#FCE8EC] text-[#C8102E] font-mono text-[10.5px] font-bold tabular-nums shrink-0">
                        {String(item.index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#241D1E] line-clamp-1">
                          {item.cleanTitle}
                        </p>
                        <p className="text-[10.5px] text-[#71676A] truncate mt-0.5">
                          {item.slide.chapterNumber > 0
                            ? `Chương ${item.slide.chapterNumber} · ${item.cleanChapter}`
                            : item.cleanChapter}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Present vs Edit Mode Toggle — STRICTLY HIDDEN FOR VIEWERS/GUESTS */}
          {canEdit && (
            <div
              role="group"
              aria-label="Chế độ làm việc"
              className="flex items-center p-0.5 rounded-full bg-[#F8F7F7] border border-[#E9E2E3] shrink-0"
            >
              <button
                type="button"
                data-testid="mode-present-btn"
                onClick={() => onSetEditMode(false)}
                aria-pressed={!isEditMode}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !isEditMode
                    ? 'bg-[#241D1E] text-white shadow-xs'
                    : 'text-[#71676A] hover:text-[#241D1E]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Trình chiếu</span>
              </button>
              <button
                type="button"
                data-testid="mode-edit-btn"
                onClick={() => onSetEditMode(true)}
                aria-pressed={isEditMode}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isEditMode
                    ? 'bg-[#C8102E] text-white shadow-xs'
                    : 'text-[#71676A] hover:text-[#241D1E]'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Chỉnh sửa</span>
              </button>
            </div>
          )}
        </div>

        {/* Right: Realtime Status / Notification Bell + Admin Share + Editor Export + Account / Login */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Compact Status Badge (Desktop xl) */}
          {statusMessage ? (
            <span
              data-testid="workspace-status"
              className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-[#15803D] whitespace-nowrap"
            >
              <Check className="w-3 h-3" />
              {statusMessage}
            </span>
          ) : canEdit && !isLocalDemoMode && syncState === 'syncing' ? (
            <span className="hidden xl:inline-flex items-center gap-1 text-[11px] font-medium text-[#C8102E] whitespace-nowrap">
              <Loader2 className="w-3 h-3 animate-spin" />
              Đang đồng bộ...
            </span>
          ) : canEdit && syncState === 'error' ? (
            <span
              data-testid="sync-error-indicator"
              title={syncErrorDetail || 'Không thể đồng bộ lên Cloud'}
              className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#C8102E] whitespace-nowrap"
            >
              <CloudOff className="w-3.5 h-3.5 shrink-0" />
              <span>Lỗi đồng bộ</span>
              {onRetrySync && (
                <button
                  type="button"
                  data-testid="retry-sync-btn"
                  onClick={onRetrySync}
                  className="px-2 py-0.5 rounded-full bg-[#FCE8EC] hover:bg-[#C8102E] hover:text-white text-[#C8102E] text-[10px] font-bold transition-colors cursor-pointer"
                >
                  Thử lại
                </button>
              )}
            </span>
          ) : null}

          {/* Admin-only Share & Permissions Button */}
          {isAdmin && (
            <button
              type="button"
              data-testid="open-share-modal-btn"
              onClick={onOpenShareModal}
              title="Chia sẻ & Phân quyền"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D9A441] hover:bg-[#C28F32] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Phân quyền</span>
            </button>
          )}

          {/* PowerPoint / PDF Download — STRICTLY HIDDEN FOR VIEWERS */}
          {canEdit && (
            <button
              type="button"
              data-testid="top-export-btn"
              onClick={onToggleExport}
              title="Tải xuống PowerPoint (.pptx) hoặc PDF"
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#C8102E] hover:bg-[#8F1026] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải PPTX / PDF</span>
            </button>
          )}

          {/* Real Notification / Live Sync & Collaborator Presence Bell */}
          <div ref={presenceMenuRef} className="relative">
            <button
              type="button"
              data-testid={canEdit && presenceList.length > 0 ? 'presence-avatars' : 'header-activity-btn'}
              onClick={() => {
                setChapterMenuOpen(false);
                setAccountMenuOpen(false);
                setPresenceMenuOpen((o) => !o);
              }}
              aria-expanded={presenceMenuOpen}
              aria-label="Thông báo đồng bộ và cộng tác trực tuyến"
              title="Trạng thái đồng bộ Cloud và cộng tác viên trực tuyến"
              className={`relative w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                presenceMenuOpen
                  ? 'border-[#C8102E] bg-[#FCE8EC] text-[#C8102E]'
                  : 'border-[#E9E2E3] bg-white text-[#241D1E] hover:border-[#C8102E]/45 hover:bg-[#F8F7F7]'
              }`}
            >
              <Bell className="w-4 h-4" />
              {activityBadgeCount > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C8102E] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
                  {activityBadgeCount}
                </span>
              ) : !canEdit && !isLocalDemoMode && isRealtimeConnected ? (
                <span
                  data-testid="viewer-live-sync-indicator"
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#15803D] ring-2 ring-white"
                  title="Đang đồng bộ trực tiếp"
                />
              ) : null}
            </button>

            {presenceMenuOpen && (
              <div
                data-testid="presence-popover"
                className="fixed right-3 sm:right-6 top-[60px] z-50 w-[330px] max-w-[calc(100vw-24px)] rounded-2xl bg-white border border-[#E9E2E3] shadow-[0_18px_40px_-14px_rgba(36,29,30,0.22)] p-3.5"
              >
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#E9E2E3]">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#C8102E]" />
                    <p className="text-xs font-bold text-[#241D1E]">
                      {canEdit
                        ? `Cộng tác trực tuyến (${presenceList.length})`
                        : 'Trạng thái bài trình chiếu'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-bold text-[#15803D]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] animate-pulse" />
                    {isLocalDemoMode ? 'Demo' : isRealtimeConnected || syncState === 'saved' ? 'Realtime' : 'Online'}
                  </span>
                </div>

                {/* Live Sync Status Summary */}
                <div className="mb-2.5 p-2.5 rounded-xl bg-[#F8F7F7] border border-[#E9E2E3] text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#71676A] font-medium">Vị trí hiện tại</span>
                    <span className="font-mono font-bold text-[#241D1E] tabular-nums">
                      Slide {slideIndex + 1} / {totalSlides}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#71676A] font-medium">Đồng bộ Cloud</span>
                    {syncState === 'error' ? (
                      <span className="text-[#C8102E] font-bold">Cần thử lại</span>
                    ) : syncState === 'syncing' ? (
                      <span className="text-[#C8102E] font-semibold">Đang cập nhật...</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#15803D] font-semibold">
                        <Cloud className="w-3.5 h-3.5" />
                        {canEdit ? 'Đã đồng bộ' : 'Cập nhật trực tiếp'}
                      </span>
                    )}
                  </div>
                  {statusMessage && (
                    <p className="pt-1 border-t border-[#E9E2E3] text-[11px] font-semibold text-[#15803D]">
                      {statusMessage}
                    </p>
                  )}
                  {canEdit && syncState === 'error' && onRetrySync && (
                    <button
                      type="button"
                      onClick={onRetrySync}
                      className="mt-1 w-full py-1.5 rounded-lg bg-[#C8102E] text-white text-[11px] font-bold hover:bg-[#8F1026] cursor-pointer"
                    >
                      Thử đồng bộ lại ngay
                    </button>
                  )}
                </div>

                {/* Collaborators List (Editors/Admin) */}
                {canEdit ? (
                  otherPeers.length === 0 ? (
                    <p className="text-xs text-[#71676A] leading-relaxed py-1">
                      Chưa có cộng tác viên nào khác đang mở bài trình chiếu. Khi có người vào chỉnh sửa, vị trí slide và con trỏ của họ sẽ hiển thị trực tiếp tại đây.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                      {otherPeers.map((peer) => {
                        const peerSlidePos = slides.findIndex((s) => s.id === peer.currentSlideId);
                        const slideDisplayNum =
                          peerSlidePos >= 0 ? peerSlidePos + 1 : peer.currentSlideId;
                        const activity =
                          peer.activeLabel ||
                          (peer.isEditing ? 'Đang chỉnh sửa slide' : 'Đang xem slide');
                        const initials = (peer.displayName || peer.email || 'U')
                          .trim()
                          .slice(0, 2)
                          .toUpperCase();

                        return (
                          <div
                            key={peer.uid}
                            className="flex items-center justify-between gap-2 p-2 rounded-xl border border-[#E9E2E3] hover:border-[#C8102E]/40 bg-white"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                style={{ backgroundColor: peer.accentColor }}
                                className="w-7 h-7 rounded-full text-white text-[10px] font-bold flex items-center justify-center overflow-hidden shrink-0"
                              >
                                {peer.photoURL ? (
                                  <img
                                    src={peer.photoURL}
                                    alt={peer.displayName}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span>{initials}</span>
                                )}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-[#241D1E] truncate">
                                    {peer.displayName}
                                  </span>
                                  <span className="text-[10px] font-semibold text-[#71676A] shrink-0">
                                    {peer.role === 'admin' ? 'Admin' : 'Editor'}
                                  </span>
                                </div>
                                <p
                                  style={{ color: peer.accentColor }}
                                  className="text-[11px] font-medium truncate"
                                >
                                  Slide {slideDisplayNum} · {activity}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              data-testid={`jump-to-peer-${peer.uid}`}
                              onClick={() => {
                                onJumpToSlideId(peer.currentSlideId);
                                setPresenceMenuOpen(false);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C8102E] hover:bg-[#8F1026] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>Đi tới</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )
                ) : (
                  <p className="text-xs text-[#71676A] leading-relaxed">
                    Mọi cập nhật nội dung từ quản trị viên và nhóm biên soạn sẽ tự động đồng bộ trực tiếp lên màn hình của bạn.
                  </p>
                )}

                {userProfile && (
                  <div className="mt-2.5 pt-2 border-t border-[#E9E2E3] flex items-center justify-between text-[11px] text-[#71676A]">
                    <span className="truncate">
                      Bạn ({userProfile.displayName}) · {roleBadgeLabel}
                    </span>
                    <span className="font-semibold text-[#C8102E] shrink-0">
                      {isEditMode ? 'Đang sửa' : 'Đang xem'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Account Pill ("Xin chào, <Name> ▾") or Clean Corporate Login Pill */}
          {userProfile ? (
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                data-testid="account-menu-btn"
                onClick={() => {
                  setChapterMenuOpen(false);
                  setPresenceMenuOpen(false);
                  setAccountMenuOpen((o) => !o);
                }}
                aria-expanded={accountMenuOpen}
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-[#F8F7F7] hover:bg-[#FCE8EC]/70 border border-[#E9E2E3] transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-[#C8102E] text-white text-[11px] font-bold flex items-center justify-center shrink-0 overflow-hidden">
                  {userProfile.photoURL ? (
                    <img
                      src={userProfile.photoURL}
                      alt={userProfile.displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (userProfile.displayName || userProfile.email).slice(0, 1).toUpperCase()
                  )}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-[#241D1E] max-w-[130px] truncate">
                  Xin chào, {shortUserName}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#71676A] transition-transform ${
                    accountMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {accountMenuOpen && (
                <div
                  data-testid="account-dropdown-menu"
                  className="fixed right-3 sm:right-6 top-[60px] z-50 w-[264px] rounded-2xl bg-white border border-[#E9E2E3] shadow-[0_18px_40px_-14px_rgba(36,29,30,0.22)] p-2.5 space-y-1"
                >
                  <div className="px-2.5 py-2 border-b border-[#E9E2E3]">
                    <p className="text-xs font-bold text-[#241D1E] truncate">
                      {userProfile.displayName}
                    </p>
                    <p className="text-[11px] text-[#71676A] truncate">{userProfile.email}</p>
                    <span className="inline-flex mt-1.5 px-2 py-0.5 rounded-full bg-[#FCE8EC] text-[#C8102E] text-[10px] font-bold">
                      {roleBadgeLabel}
                    </span>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenShareModal();
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#241D1E] hover:bg-[#F8F7F7] cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#D9A441]" />
                      <span>Chia sẻ & Phân quyền</span>
                    </button>
                  )}

                  {canEdit && (
                    <>
                      <button
                        type="button"
                        data-testid="top-logo-upload-btn"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          logoInputRef.current?.click();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#241D1E] hover:bg-[#F8F7F7] cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#C8102E]" />
                        <span>Thay Logo KIDO</span>
                      </button>

                      {hasCustomLogo && (
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onResetLogo();
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#71676A] hover:bg-[#F8F7F7] cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Khôi phục Logo KIDO chuẩn</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onToggleExport();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#241D1E] hover:bg-[#F8F7F7] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-[#C8102E]" />
                        <span>Tải PPTX / PDF</span>
                      </button>
                    </>
                  )}

                  <div className="pt-1 border-t border-[#E9E2E3]">
                    <button
                      type="button"
                      data-testid="signout-btn"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#C8102E] hover:bg-[#FCE8EC]/70 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Đăng xuất tài khoản</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              data-testid="email-signin-btn"
              disabled={isSigningIn}
              onClick={onSignIn}
              title="Đăng nhập bằng Email & Mật khẩu (Admin / Cộng tác viên)"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E9E2E3] bg-[#F8F7F7] hover:bg-[#FCE8EC] hover:border-[#C8102E]/40 text-xs font-semibold text-[#241D1E] hover:text-[#C8102E] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {isSigningIn ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C8102E]" />
              ) : (
                <LogIn className="w-3.5 h-3.5 text-[#C8102E]" />
              )}
              <span>Đăng nhập</span>
            </button>
          )}

          {/* Mobile Compact Menu Button (<md) */}
          <button
            type="button"
            data-testid="mobile-nav-toggle"
            onClick={() => setMobileNavOpen((o) => !o)}
            aria-label="Mở tìm kiếm và mục lục chương"
            aria-expanded={mobileNavOpen}
            className="md:hidden w-9 h-9 rounded-full border border-[#E9E2E3] bg-white flex items-center justify-center text-[#241D1E] hover:bg-[#F8F7F7] cursor-pointer"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <input
            ref={logoInputRef}
            type="file"
            accept="image/png,image/svg+xml,image/jpeg,image/webp"
            onChange={handleLogoFileChange}
            className="hidden"
            aria-hidden="true"
          />
          <input
            ref={jsonInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleJsonFileChange}
            className="hidden"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Mobile Collapsible Search & Chapters Drawer (<md) */}
      {mobileNavOpen && (
        <div
          data-testid="mobile-nav-drawer"
          className="md:hidden px-3 pb-3 pt-2 bg-white border-t border-[#E9E2E3] space-y-2.5"
        >
          <div className="flex items-center gap-2 h-9 px-3 rounded-full bg-[#F8F7F7] border border-[#E9E2E3] focus-within:border-[#C8102E]">
            <Search className="w-3.5 h-3.5 text-[#71676A] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm slide, chủ đề..."
              className="w-full bg-transparent text-xs text-[#241D1E] placeholder:text-[#71676A] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#71676A]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchQuery.trim().length > 0 ? (
            <div className="max-h-48 overflow-y-auto space-y-1">
              {searchResults.length === 0 ? (
                <p className="text-xs text-[#71676A] py-2 text-center">Không tìm thấy kết quả</p>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.slide.id}
                    type="button"
                    onClick={() => {
                      jumpToIndex(item.index);
                      setSearchQuery('');
                      setMobileNavOpen(false);
                    }}
                    className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#F8F7F7] text-xs"
                  >
                    <span className="font-mono font-bold text-[#C8102E] shrink-0">
                      {String(item.index + 1).padStart(2, '0')}
                    </span>
                    <span className="font-semibold text-[#241D1E] truncate">{item.cleanTitle}</span>
                  </button>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-1">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#71676A]">
                  Mục lục chương
                </span>
                <button
                  type="button"
                  onClick={handleGoHomeClick}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8102E]"
                >
                  <Home className="w-3 h-3" />
                  Trang chủ
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1 max-h-48 overflow-y-auto">
                {chapterGroups.map((ch) => (
                  <button
                    key={ch.chapterNumber}
                    type="button"
                    onClick={() => {
                      jumpToIndex(ch.firstIndex);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold ${
                      slide.chapterNumber === ch.chapterNumber
                        ? 'bg-[#FCE8EC] text-[#C8102E]'
                        : 'bg-[#F8F7F7] text-[#241D1E]'
                    }`}
                  >
                    <span className="truncate flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#C8102E]" />
                      {ch.chapterNumber > 0
                        ? `Chương ${ch.chapterNumber}: ${ch.chapterTitle}`
                        : ch.chapterTitle}
                    </span>
                    <span className="font-mono text-[10.5px] text-[#71676A] shrink-0">
                      {ch.lastIndex - ch.firstIndex + 1 === ch.count
                        ? `${ch.firstIndex + 1}–${ch.lastIndex + 1}`
                        : `${ch.count} slides`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Inline Auth Error */}
      {authError && (
        <div
          role="alert"
          className="px-4 lg:px-6 py-1.5 bg-[#FCE8EC] border-t border-[#C8102E]/25 text-xs font-medium text-[#C8102E]"
        >
          {authError}
        </div>
      )}

      {/* Contextual Visual Editor Toolbar — STRICTLY EDITORS & ADMIN IN EDIT MODE */}
      {canEdit && isEditMode && (
        <div
          data-testid="edit-mode-toolbar"
          className="px-4 lg:px-6 h-10 bg-[#F8F7F7] border-t border-[#E9E2E3] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar"
        >
          {/* Group 1: Undo/Redo + Blank Slide + Insert Freeform Blocks + Icon/GIF + Layout + Box Styles */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="inline-flex items-center rounded-lg border border-[#E9E2E3] bg-white overflow-hidden shrink-0">
              <button
                type="button"
                data-testid="undo-btn"
                disabled={!canUndo}
                onClick={onUndo}
                title="Hoàn tác chỉnh sửa trước đó (Ctrl + Z)"
                aria-label="Hoàn tác (Ctrl+Z)"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#1E293B] hover:bg-[#F8F7F7] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5 text-[#C8102E]" />
                <span className="hidden xl:inline">Hoàn tác</span>
              </button>
              <span className="h-4 w-px bg-[#E9E2E3]" aria-hidden="true" />
              <button
                type="button"
                data-testid="redo-btn"
                disabled={!canRedo}
                onClick={onRedo}
                title="Làm lại chỉnh sửa vừa hoàn tác (Ctrl + Y)"
                aria-label="Làm lại (Ctrl+Y)"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#1E293B] hover:bg-[#F8F7F7] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Redo2 className="w-3.5 h-3.5 text-[#C8102E]" />
              </button>
            </div>

            <button
              type="button"
              data-testid="toolbar-add-blank-slide-btn"
              onClick={onAddBlankSlide}
              title="Tạo ngay 1 slide trắng mới sau slide hiện tại"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#C8102E]/40 hover:bg-[#C8102E] hover:text-white text-[11px] font-semibold text-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-[#C8102E]" />
              <span>+ Slide trắng</span>
            </button>

            <span className="h-4 w-px bg-[#E9E2E3] mx-0.5" aria-hidden="true" />

            <button
              type="button"
              data-testid="insert-text-btn"
              onClick={() => onInsertBlock('text')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#E9E2E3] hover:border-[#C8102E] text-[11px] font-semibold text-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Type className="w-3.5 h-3.5 text-[#C8102E]" />
              <span>+ Văn bản</span>
            </button>

            {/* + Bảng Dropdown (Danh sách Nhóm / Bảng trống) */}
            <div ref={tableMenuRef} className="relative">
              <button
                type="button"
                data-testid="insert-table-btn"
                onClick={() => {
                  setChartMenuOpen(false);
                  setLayoutMenuOpen(false);
                  setBoxStyleMenuOpen(false);
                  setTableMenuOpen((o) => !o);
                }}
                aria-expanded={tableMenuOpen}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tableMenuOpen
                    ? 'bg-[#C8102E] text-white border-[#C8102E]'
                    : 'bg-white border-[#E9E2E3] hover:border-[#C8102E] text-[#1E293B]'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>+ Bảng</span>
              </button>

              {tableMenuOpen && (
                <div
                  data-testid="insert-table-menu"
                  className="fixed left-4 sm:left-72 top-[92px] z-50 w-[264px] rounded-2xl bg-white border border-[#E9E2E3] shadow-xl p-2 space-y-1"
                >
                  <button
                    type="button"
                    data-testid="insert-table-group-roster"
                    onClick={() => {
                      onInsertTable('group-roster');
                      setTableMenuOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-[#C8102E]/6 border border-transparent hover:border-[#C8102E]/30 cursor-pointer"
                  >
                    <p className="text-xs font-bold text-[#1E293B]">Bảng Danh sách Nhóm</p>
                    <p className="text-[10.5px] text-[#475569] mt-0.5">
                      Khung danh sách thành viên & phân công, chỉnh sửa trực tiếp trên slide
                    </p>
                  </button>
                  <button
                    type="button"
                    data-testid="insert-table-blank"
                    onClick={() => {
                      onInsertTable('blank');
                      setTableMenuOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-[#F8F7F7] border border-transparent hover:border-[#E9E2E3] cursor-pointer"
                  >
                    <p className="text-xs font-bold text-[#1E293B]">Bảng trống tùy chỉnh</p>
                    <p className="text-[10.5px] text-[#475569] mt-0.5">
                      4 cột × 3 hàng, thêm/xóa hàng & cột ngay trên slide
                    </p>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              data-testid="insert-image-btn"
              onClick={() => onInsertBlock('image')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#E9E2E3] hover:border-[#D9A441] text-[11px] font-semibold text-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[#D9A441]" />
              <span>+ Ảnh</span>
            </button>

            {/* + Biểu đồ Dropdown (5 chart types) */}
            <div ref={chartMenuRef} className="relative">
              <button
                type="button"
                data-testid="insert-chart-btn"
                onClick={() => {
                  setTableMenuOpen(false);
                  setLayoutMenuOpen(false);
                  setBoxStyleMenuOpen(false);
                  setChartMenuOpen((o) => !o);
                }}
                aria-expanded={chartMenuOpen}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartMenuOpen
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-white border-[#E9E2E3] hover:border-[#15803D] text-[#1E293B]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>+ Biểu đồ</span>
              </button>

              {chartMenuOpen && (
                <div
                  data-testid="insert-chart-menu"
                  className="fixed left-4 sm:left-96 top-[92px] z-50 w-[240px] rounded-2xl bg-white border border-[#E9E2E3] shadow-xl p-2 space-y-1"
                >
                  {(
                    [
                      { kind: 'grouped-bar', label: 'Biểu đồ Cột nhóm', desc: 'So sánh nhiều chỉ số theo giai đoạn' },
                      { kind: 'line', label: 'Biểu đồ Đường xu hướng', desc: 'Theo dõi tỷ lệ đạt chuẩn, KPI chất lượng' },
                      { kind: 'donut', label: 'Biểu đồ Donut tỷ trọng', desc: 'Cơ cấu phần trăm nhóm nguyên nhân/sản phẩm' },
                      { kind: 'horizontal-bar', label: 'Biểu đồ Cột ngang', desc: 'Xếp hạng nhóm chỉ tiêu hoặc điểm kiểm soát' },
                      { kind: 'waterfall', label: 'Biểu đồ Thác nước', desc: 'Cầu nối biến động chi phí hoặc tỷ lệ lỗi' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      data-testid={`insert-chart-${item.kind}`}
                      onClick={() => {
                        onInsertChartPreset(item.kind);
                        setChartMenuOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-emerald-50/70 border border-transparent hover:border-[#15803D]/30 cursor-pointer"
                    >
                      <p className="text-xs font-bold text-[#1E293B]">{item.label}</p>
                      <p className="text-[10px] text-[#475569]">{item.desc}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              data-testid="insert-icon-gif-btn"
              onClick={onOpenIconGifPicker}
              title="Chèn Icon động SVG KIDO hoặc ảnh động GIF / WebP"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#D9A441]/50 hover:bg-[#D9A441] hover:text-white text-[11px] font-semibold text-[#9A6708] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>+ Icon / GIF</span>
            </button>

            <span className="h-4 w-px bg-[#E9E2E3] mx-0.5" aria-hidden="true" />

            {/* 1-Click 11-Layout Switcher Popover */}
            <div ref={layoutMenuRef} className="relative">
              <button
                type="button"
                data-testid="layout-switcher-btn"
                onClick={() => {
                  setBoxStyleMenuOpen(false);
                  setLayoutMenuOpen((o) => !o);
                }}
                aria-expanded={layoutMenuOpen}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  layoutMenuOpen
                    ? 'bg-[#C8102E] text-white border-[#C8102E]'
                    : 'bg-white text-[#1E293B] border-[#E9E2E3] hover:border-[#C8102E]'
                }`}
              >
                <LayoutTemplate className="w-3.5 h-3.5" />
                <span>{currentLayoutLabel}</span>
              </button>

              {layoutMenuOpen && (
                <div
                  data-testid="layout-switcher-menu"
                  className="fixed left-4 sm:left-64 top-[92px] z-50 w-[370px] sm:w-[460px] max-h-[78vh] overflow-y-auto rounded-2xl bg-white border border-[#E9E2E3] shadow-xl p-3 space-y-3"
                >
                  {/* Smart Composition-Based Recommendations */}
                  <div className="rounded-xl bg-[#F8F7F7] border border-[#C8102E]/20 p-2.5">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C8102E]">
                        <Sparkles className="w-3.5 h-3.5 text-[#D9A441]" />
                        Đề xuất bố cục cân đối
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-[#E9E2E3] text-[10px] font-semibold text-[#1E293B]">
                        {composition.profileLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {composition.recommendations.map((rec) => {
                        const isRecActive =
                          rec.layout === slide.layout &&
                          (!rec.imagePosition ||
                            rec.imagePosition === (slide.splitMedia?.imagePosition ?? 'right')) &&
                          (rec.hideMediaStrip === undefined ||
                            Boolean(slide.hideMediaStrip) === rec.hideMediaStrip);
                        return (
                          <button
                            key={rec.id}
                            type="button"
                            data-testid={`smart-layout-${rec.id}`}
                            onClick={() => {
                              onSwitchLayout(rec.layout, rec.imagePosition, rec.hideMediaStrip);
                              setLayoutMenuOpen(false);
                            }}
                            className={`text-left p-2 rounded-lg border transition-colors cursor-pointer ${
                              isRecActive
                                ? 'border-[#C8102E] bg-[#C8102E]/8'
                                : 'border-[#E9E2E3] bg-white hover:border-[#C8102E]/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-bold text-[#1E293B] truncate">
                                {rec.label}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-[#D9A441]/15 text-[#9A6708] text-[9px] font-bold shrink-0">
                                {rec.badge}
                              </span>
                            </div>
                            <p className="text-[10px] text-[#475569] line-clamp-2 mt-0.5 leading-snug">
                              {rec.reason}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Full 11 Corporate Clean Presets */}
                  <div>
                    <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#E9E2E3]/60">
                      <p className="text-xs font-bold text-[#1E293B]">
                        Tất cả 11 mẫu bố cục chuẩn KIDO
                      </p>
                      <span className="text-[11px] text-[#475569]">Giữ nguyên nội dung</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {LAYOUT_PRESETS.map((preset) => {
                        const isActive =
                          preset.layout === slide.layout &&
                          (!preset.imagePosition ||
                            preset.imagePosition === (slide.splitMedia?.imagePosition ?? 'right'));
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            data-testid={`layout-preset-${preset.id}`}
                            onClick={() => {
                              onSwitchLayout(preset.layout, preset.imagePosition);
                              setLayoutMenuOpen(false);
                            }}
                            className={`text-left p-2 rounded-xl border transition-colors cursor-pointer ${
                              isActive
                                ? 'border-[#C8102E] bg-[#C8102E]/5'
                                : 'border-[#E9E2E3] hover:border-[#C8102E]/50 hover:bg-[#F8F7F7]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-bold text-[#1E293B] truncate">
                                {preset.label}
                              </span>
                              {isActive && <Check className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />}
                            </div>
                            <p className="text-[11px] text-[#475569] line-clamp-1 mt-0.5">
                              {preset.shortDesc}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5 Corporate Box Styles Popover */}
            <div ref={boxStyleMenuRef} className="relative">
              <button
                type="button"
                data-testid="box-style-btn"
                onClick={() => {
                  setLayoutMenuOpen(false);
                  setBoxStyleMenuOpen((o) => !o);
                }}
                aria-expanded={boxStyleMenuOpen}
                title="Đổi 1 trong 5 kiểu Box nội dung chuẩn doanh nghiệp KIDO"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  boxStyleMenuOpen || slide.boxStyle
                    ? 'bg-[#8F1026] text-white border-[#8F1026]'
                    : 'bg-white text-[#1E293B] border-[#E9E2E3] hover:border-[#C8102E]'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-[#F3C669]" />
                <span>
                  {slide.boxStyle
                    ? BOX_STYLE_OPTIONS.find((b) => b.id === slide.boxStyle)?.label.split(' ')[0] ??
                      'Kiểu Box'
                    : 'Kiểu Box (5)'}
                </span>
              </button>

              {boxStyleMenuOpen && (
                <div
                  data-testid="box-style-menu"
                  className="fixed left-6 sm:left-96 top-[92px] z-50 w-[330px] rounded-2xl bg-white border border-[#E9E2E3] shadow-xl p-3 space-y-2"
                >
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#E9E2E3]/60">
                    <p className="text-xs font-bold text-[#1E293B]">
                      5 kiểu Box nội dung doanh nghiệp
                    </p>
                    {slide.boxStyle && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSlide({ ...slide, boxStyle: undefined });
                          setBoxStyleMenuOpen(false);
                        }}
                        className="text-[10px] font-semibold text-[#C8102E] hover:underline cursor-pointer"
                      >
                        Mặc định
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {BOX_STYLE_OPTIONS.map((opt) => {
                      const active = slide.boxStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`box-style-opt-${opt.id}`}
                          onClick={() => {
                            onUpdateSlide({
                              ...slide,
                              boxStyle: opt.id as BoxStyleVariant,
                            });
                            setBoxStyleMenuOpen(false);
                          }}
                          className={`w-full text-left p-2 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#C8102E] bg-[#C8102E]/6'
                              : 'border-[#E9E2E3] hover:border-[#C8102E]/50 hover:bg-[#F8F7F7]/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E293B]">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: opt.previewAccent }}
                              />
                              {opt.label}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />}
                          </div>
                          <p className="text-[10.5px] text-[#475569] mt-0.5 leading-snug">
                            {opt.shortDesc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 1-Click Auto-Balance Layout Button */}
            <button
              type="button"
              data-testid="auto-balance-btn"
              onClick={onAutoBalanceSlide}
              title="Tự động căn đều kích thước các ô, chuẩn hóa tỷ lệ ảnh không méo và đồng bộ cỡ chữ"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#15803D]/10 border border-[#15803D]/40 hover:bg-[#15803D] hover:text-white text-[11px] font-semibold text-[#15803D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cân bằng bố cục</span>
            </button>
          </div>

          {/* Group 2: Quick Inline Text Formatting (Size, Bold, KIDO Color, Align) */}
          <div
            aria-label="Định dạng chữ nhanh"
            className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-[#E9E2E3] shrink-0"
          >
            <div className="flex items-center gap-0.5">
              {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => patchTextStyle({ fontSize: sz })}
                  title={`Cỡ chữ ${sz.toUpperCase()}`}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer ${
                    currentStyle.fontSize === sz
                      ? 'bg-[#C8102E] text-white'
                      : 'text-[#475569] hover:bg-[#F8F7F7]'
                  }`}
                >
                  {sz === 'sm' ? 'S' : sz === 'md' ? 'M' : sz === 'lg' ? 'L' : 'XL'}
                </button>
              ))}
            </div>

            <span className="h-3.5 w-px bg-[#E9E2E3]" aria-hidden="true" />

            <button
              type="button"
              onClick={() => patchTextStyle({ bold: !currentStyle.bold })}
              aria-pressed={Boolean(currentStyle.bold)}
              title="In đậm"
              className={`p-1 rounded cursor-pointer ${
                currentStyle.bold
                  ? 'bg-[#8F1026] text-white'
                  : 'text-[#475569] hover:bg-[#F8F7F7]'
              }`}
            >
              <Bold className="w-3 h-3" />
            </button>

            <span className="h-3.5 w-px bg-[#E9E2E3]" aria-hidden="true" />

            <div className="flex items-center gap-1">
              {FPT_TEXT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.label}
                  aria-label={`Đổi màu chữ sang ${c.label}`}
                  onClick={() => patchTextStyle({ color: c.hex })}
                  className={`w-3.5 h-3.5 rounded-full cursor-pointer transition-transform ${
                    currentStyle.color === c.hex
                      ? 'ring-2 ring-offset-1 ring-[#D9A441] scale-110'
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>

            <span className="h-3.5 w-px bg-[#E9E2E3]" aria-hidden="true" />

            <div className="flex items-center gap-0.5">
              {(
                [
                  { align: 'left', icon: AlignLeft, label: 'Căn trái' },
                  { align: 'center', icon: AlignCenter, label: 'Căn giữa' },
                  { align: 'right', icon: AlignRight, label: 'Căn phải' },
                ] as const
              ).map(({ align, icon: Icon, label }) => (
                <button
                  key={align}
                  type="button"
                  title={label}
                  aria-label={label}
                  onClick={() => patchTextStyle({ align })}
                  className={`p-1 rounded cursor-pointer ${
                    currentStyle.align === align
                      ? 'bg-[#C8102E] text-white'
                      : 'text-[#475569] hover:bg-[#F8F7F7]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>

          {/* Group 3: Position Lock / Reset + Deep Form Editor + JSON Project Save/Load */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onUpdateSlide({ ...slide, positionsLocked: !isPositionsLocked })
              }
              aria-pressed={isPositionsLocked}
              title={isPositionsLocked ? 'Mở khóa kéo thả vị trí' : 'Khóa vị trí các khối'}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isPositionsLocked
                  ? 'bg-[#8F1026] text-white border-[#8F1026]'
                  : 'bg-white text-[#1E293B] border-[#E9E2E3] hover:bg-[#F8F7F7]'
              }`}
            >
              {isPositionsLocked ? (
                <Lock className="w-3 h-3 text-[#F3C669]" />
              ) : (
                <Unlock className="w-3 h-3 text-slate-500" />
              )}
              <span>{isPositionsLocked ? 'Đã khóa' : 'Khóa'}</span>
            </button>

            {hiddenElementsCount > 0 && (
              <button
                type="button"
                data-testid="restore-hidden-elements-btn"
                onClick={onRestoreHiddenElements}
                title="Khôi phục tất cả phần tử đã xóa trên slide này"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#D9A441]/10 border border-[#D9A441]/45 hover:bg-[#D9A441] hover:text-white text-[11px] font-semibold text-[#9A6708] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Hiện lại ({hiddenElementsCount})</span>
              </button>
            )}

            {hasBlockTransforms && (
              <button
                type="button"
                onClick={() => onUpdateSlide({ ...slide, blockTransforms: {} })}
                title="Đưa tất cả các khối về vị trí lưới chuẩn"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#E9E2E3] hover:border-[#C8102E] text-[11px] font-semibold text-[#1E293B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Move className="w-3 h-3 text-[#C8102E]" />
                <span>Đặt lại</span>
              </button>
            )}

            <button
              type="button"
              data-testid="open-detail-drawer-btn"
              onClick={onToggleEditorDrawer}
              aria-pressed={isEditorDrawerOpen}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isEditorDrawerOpen
                  ? 'bg-[#C8102E] text-white border-[#C8102E]'
                  : 'bg-white text-[#1E293B] border-[#E9E2E3] hover:border-[#C8102E]'
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>Số liệu & Ghi chú</span>
            </button>

            <button
              type="button"
              data-testid="export-json-btn"
              onClick={onExportProjectJson}
              title="Xuất toàn bộ dự án (slides, bố cục, ảnh, vị trí) ra file JSON"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#E9E2E3] hover:border-[#15803D] text-[11px] font-semibold text-[#1E293B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileJson className="w-3 h-3 text-[#15803D]" />
              <span>Xuất JSON</span>
            </button>

            <button
              type="button"
              data-testid="import-json-btn"
              onClick={() => jsonInputRef.current?.click()}
              title="Nhập lại file dự án JSON đã lưu"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#E9E2E3] hover:border-[#C8102E] text-[11px] font-semibold text-[#1E293B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3 h-3 text-[#C8102E]" />
              <span>Nhập</span>
            </button>

            {isAdmin && onSanitizeAllSlides && (
              <button
                type="button"
                data-testid="admin-sanitize-slides-btn"
                onClick={onSanitizeAllSlides}
                title="Quét và lược bỏ toàn bộ ký hiệu tài liệu thừa (TR. PDF, Bảng X.Y, Hình X.Y...) trên tất cả slide và đồng bộ Cloud"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#D9A441]/12 border border-[#D9A441]/45 hover:bg-[#D9A441] hover:text-white text-[11px] font-semibold text-[#8B621F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Dọn ký hiệu thừa</span>
              </button>
            )}

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                title="Khôi phục toàn bộ slide về mẫu khởi tạo KIDO"
                className="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg border border-transparent hover:border-[#E9E2E3] text-[11px] font-medium text-[#71676A] hover:text-[#241D1E] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Gốc</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1 bg-white border border-[#C8102E] rounded-lg px-2 py-0.5">
                <span className="text-[11px] font-semibold text-[#C8102E]">Gốc?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAllProject();
                    setConfirmReset(false);
                  }}
                  className="px-1.5 py-0.5 rounded bg-[#C8102E] text-white text-[10px] font-bold cursor-pointer"
                >
                  OK
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
