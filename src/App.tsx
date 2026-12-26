import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { slidesData } from './data/slidesData';
import type {
  ChartKind,
  FreeformBlock,
  ImageAssetKey,
  SlideData,
  SlideLayout,
  TransitionMode,
} from './types/presentation';
import {
  clampSlideIndex,
  mergeSlidesWithOverrides,
  SLIDES_STORAGE_KEY,
} from './utils/presentation';
import {
  convertSlideToLayout,
  createBlankSlideAfter,
  createChartFreeformBlock,
  createFreeformBlock,
  createInitialHistory,
  createNewSlideAfter,
  createTableFreeformBlock,
  deleteSlideAt,
  duplicateSlideAt,
  type HistorySnapshot,
  type HistoryState,
  parseProjectState,
  PROJECT_STORAGE_KEY,
  pushHistorySnapshot,
  redoHistory,
  reorderSlides,
  restoreHiddenElements,
  serializeProjectState,
  undoHistory,
} from './utils/editorHelpers';
import { triggerBlobDownload } from './utils/exportPptx';
import { autoBalanceSlideLayout } from './utils/smartSlideEngine';
import { sanitizeDeck } from './utils/textSanitizer';
import { resolvePreservedSlideIndex } from './firebase/rbac';
import { useCollaborativeDeck } from './firebase/useCollaborativeDeck';
import { SlideRenderer } from './components/SlideRenderer';
import { EditorWorkspaceBars } from './components/EditorWorkspaceBars';
import { SlideSorterSidebar } from './components/SlideSorterSidebar';
import { PresenterToolbar } from './components/PresenterToolbar';
import { GridOverviewModal } from './components/GridOverviewModal';
import { SpeakerNotesDrawer } from './components/SpeakerNotesDrawer';
import { SlideEditorDrawer } from './components/SlideEditorDrawer';
import { ExportModal } from './components/ExportModal';
import { SharePermissionsModal } from './components/SharePermissionsModal';
import { LoginModal } from './components/LoginModal';
import { IconGifPickerModal } from './components/IconGifPickerModal';

interface InitialProject {
  slides: SlideData[];
  customLogoUrl: string | null;
  customImages: Partial<Record<ImageAssetKey, string>>;
}

function loadInitialProject(): InitialProject {
  if (typeof window === 'undefined') {
    return { slides: slidesData, customLogoUrl: null, customImages: {} };
  }
  try {
    const rawV3 = window.localStorage.getItem(PROJECT_STORAGE_KEY);
    if (rawV3) {
      const parsed = parseProjectState(rawV3, slidesData);
      if (parsed) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return { slides: slidesData, customLogoUrl: null, customImages: {} };
}

function getInitialSlideIndex(total: number): number {
  if (typeof window === 'undefined') return 0;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('slide');
  if (!raw) return 0;
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) return 0;
  return clampSlideIndex(parsed - 1, total);
}

export default function App() {
  const initialProject = useMemo(loadInitialProject, []);

  const [slides, setSlides] = useState<SlideData[]>(initialProject.slides);
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(
    initialProject.customLogoUrl
  );
  const [customImages, setCustomImages] = useState<Partial<Record<ImageAssetKey, string>>>(
    initialProject.customImages
  );

  const [currentIndex, setCurrentIndex] = useState<number>(() =>
    getInitialSlideIndex(initialProject.slides.length)
  );
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [transitionMode, setTransitionMode] = useState<TransitionMode>('flip');

  // Visual Edit Mode vs Present Mode + Drawers/Modals
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeStyleKey, setActiveStyleKey] = useState<string | null>(null);
  const [isGridOpen, setIsGridOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isEditorDrawerOpen, setIsEditorDrawerOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isIconGifModalOpen, setIsIconGifModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [history, setHistory] = useState<HistoryState>(createInitialHistory);

  const statusTimerRef = useRef<number | null>(null);
  const isFirstRenderRef = useRef(true);
  const slidesRef = useRef(slides);
  slidesRef.current = slides;
  const logoRef = useRef(customLogoUrl);
  logoRef.current = customLogoUrl;
  const imagesRef = useRef(customImages);
  imagesRef.current = customImages;
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;
  const historyRef = useRef(history);
  historyRef.current = history;

  const recordUndoPoint = useCallback((coalesceKey?: string) => {
    setHistory((prev) =>
      pushHistorySnapshot(prev, {
        slides: slidesRef.current,
        customLogoUrl: logoRef.current,
        customImages: imagesRef.current,
        currentIndex: currentIndexRef.current,
        coalesceKey,
      })
    );
  }, []);

  const flashStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
    }, 3200);
  }, []);

  const currentSlide = slides[currentIndex] ?? slides[0];

  const handleCloudStateApplied = useCallback(
    (payload: {
      slides: SlideData[];
      customLogoUrl: string | null;
      customImages: Partial<Record<ImageAssetKey, string>>;
    }) => {
      const preservedIdx = resolvePreservedSlideIndex(
        slidesRef.current,
        payload.slides,
        currentIndexRef.current
      );
      slidesRef.current = payload.slides;
      logoRef.current = payload.customLogoUrl;
      imagesRef.current = payload.customImages;
      currentIndexRef.current = preservedIdx;
      setSlides(payload.slides);
      setCustomLogoUrl(payload.customLogoUrl);
      setCustomImages(payload.customImages);
      setCurrentIndex(preservedIdx);
    },
    []
  );

  // Firebase Auth + 3-Tier RBAC + Realtime Per-Slide Cloud Sync + Presence UI
  const collab = useCollaborativeDeck({
    defaultSlides: slidesData,
    currentSlideId: currentSlide.id,
    isEditMode,
    onCloudStateApplied: handleCloudStateApplied,
    onStatusFlash: flashStatus,
  });

  const { canEdit, isAdmin } = collab;

  // Khóa cứng Edit Mode, Drawer sửa, Xuất file và Modal phân quyền ngay lập tức nếu là Khách xem
  useEffect(() => {
    if (!canEdit) {
      setIsEditMode(false);
      setIsEditorDrawerOpen(false);
      setIsExportOpen(false);
      setIsIconGifModalOpen(false);
      setActiveStyleKey(null);
    }
    if (!isAdmin) {
      setIsShareModalOpen(false);
    }
  }, [canEdit, isAdmin]);

  // Bảo vệ chống in (@media print) & tải xuống cho chế độ Khách xem (Viewer)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.classList.toggle('viewer-protected', !canEdit);
    return () => {
      document.body.classList.remove('viewer-protected');
    };
  }, [canEdit]);

  // Auto-save local cache (chỉ phục vụ xem offline hoặc chế độ demo; khi Cloud hoạt động, Cloud là nguồn sự thật)
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    try {
      const payload = serializeProjectState({
        slides,
        customLogoUrl,
        customImages,
      });
      window.localStorage.setItem(PROJECT_STORAGE_KEY, payload);
    } catch {
      // Ignore quota / private browsing errors
    }
  }, [slides, customLogoUrl, customImages]);

  // Keep currentIndex valid if slides are deleted or synced
  useEffect(() => {
    setCurrentIndex((prev) => clampSlideIndex(prev, slides.length));
  }, [slides.length]);

  useEffect(() => {
    setActiveStyleKey(null);
  }, [currentIndex]);

  const goToSlide = useCallback(
    (targetIndex: number) => {
      const clamped = clampSlideIndex(targetIndex, slides.length);
      setDirection(clamped >= currentIndex ? 'next' : 'prev');
      setCurrentIndex(clamped);
    },
    [currentIndex, slides.length]
  );

  const handleJumpToSlideId = useCallback(
    (slideId: number) => {
      const targetIdx = slidesRef.current.findIndex((s) => s.id === slideId);
      if (targetIdx >= 0) {
        goToSlide(targetIdx);
      }
    },
    [goToSlide]
  );

  const handleNext = useCallback(() => {
    setDirection('next');
    setCurrentIndex((prev) => clampSlideIndex(prev + 1, slides.length));
  }, [slides.length]);

  const handlePrev = useCallback(() => {
    setDirection('prev');
    setCurrentIndex((prev) => clampSlideIndex(prev - 1, slides.length));
  }, [slides.length]);

  const toggleNotes = useCallback(() => {
    setIsNotesOpen((open) => {
      if (!open) setIsEditorDrawerOpen(false);
      return !open;
    });
  }, []);

  const toggleEditMode = useCallback(() => {
    if (!canEdit) return;
    setIsEditMode((edit) => {
      if (edit) setIsEditorDrawerOpen(false);
      return !edit;
    });
  }, [canEdit]);

  const toggleEditorDrawer = useCallback(() => {
    if (!canEdit) return;
    setIsEditorDrawerOpen((open) => {
      if (!open) setIsNotesOpen(false);
      return !open;
    });
  }, [canEdit]);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts (khóa phím E, D, Ctrl+P, Ctrl+S hoàn toàn khi là Khách xem)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Chặn triệt để phím tắt in (Ctrl/Cmd+P) và lưu trang (Ctrl/Cmd+S) ở chế độ Khách xem
      if (!canEdit && (e.ctrlKey || e.metaKey)) {
        const lowerKey = e.key.toLowerCase();
        if (lowerKey === 'p' || lowerKey === 's') {
          e.preventDefault();
          e.stopPropagation();
          flashStatus('Chế độ chỉ xem: không được phép in hoặc tải xuống tài liệu.');
          return;
        }
      }

      const target = e.target as HTMLElement | null;
      const isFormInput = Boolean(
        target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT')
      );
      const isContentEditableTarget = Boolean(
        target &&
          (target.isContentEditable ||
            (typeof target.closest === 'function' && target.closest('[contenteditable="true"]')))
      );

      // Ctrl/Cmd + Z (Undo) & Ctrl/Cmd + Y / Ctrl/Cmd + Shift + Z (Redo)
      if (
        canEdit &&
        (e.ctrlKey || e.metaKey) &&
        !isFormInput &&
        !isLoginModalOpen &&
        !isShareModalOpen &&
        !isExportOpen &&
        !isIconGifModalOpen
      ) {
        const lower = e.key.toLowerCase();
        if (lower === 'z' && !e.shiftKey) {
          e.preventDefault();
          if (isContentEditableTarget) {
            (document.activeElement as HTMLElement | null)?.blur?.();
          }
          handleUndoRef.current();
          return;
        }
        if (lower === 'y' || (lower === 'z' && e.shiftKey)) {
          e.preventDefault();
          if (isContentEditableTarget) {
            (document.activeElement as HTMLElement | null)?.blur?.();
          }
          handleRedoRef.current();
          return;
        }
      }

      const isTyping = isFormInput || isContentEditableTarget;

      if (isTyping) {
        if (e.key === 'Escape') {
          (document.activeElement as HTMLElement | null)?.blur?.();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (isIconGifModalOpen) setIsIconGifModalOpen(false);
        else if (isLoginModalOpen) setIsLoginModalOpen(false);
        else if (isShareModalOpen) setIsShareModalOpen(false);
        else if (isExportOpen) setIsExportOpen(false);
        else if (isGridOpen) setIsGridOpen(false);
        else if (isEditorDrawerOpen) setIsEditorDrawerOpen(false);
        else if (isNotesOpen) setIsNotesOpen(false);
        return;
      }

      if (isLoginModalOpen || isShareModalOpen || isIconGifModalOpen) return;

      if (e.key === 'd' || e.key === 'D') {
        if (!canEdit) return;
        e.preventDefault();
        setIsExportOpen((open) => !open);
        return;
      }

      if (isExportOpen) return;

      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        setIsGridOpen((open) => !open);
        return;
      }

      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        toggleNotes();
        return;
      }

      if (e.key === 'e' || e.key === 'E') {
        if (!canEdit) return;
        e.preventDefault();
        toggleEditMode();
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (isGridOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        if (e.key === ' ' && target && target.tagName === 'BUTTON') return;
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(slides.length - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    canEdit,
    handleNext,
    handlePrev,
    goToSlide,
    isGridOpen,
    isExportOpen,
    isLoginModalOpen,
    isShareModalOpen,
    isIconGifModalOpen,
    isEditorDrawerOpen,
    isNotesOpen,
    slides.length,
    toggleNotes,
    toggleEditMode,
    toggleFullscreen,
    flashStatus,
  ]);

  // =========================================================================
  // Protected Mutation Handlers (Strictly guarded by canEdit + Undo + Cloud Sync)
  // =========================================================================

  const applyRestoredSnapshot = useCallback(
    (restored: HistorySnapshot, label: string) => {
      const prevSlides = slidesRef.current;
      const prevLogo = logoRef.current;
      const prevImages = imagesRef.current;

      slidesRef.current = restored.slides;
      logoRef.current = restored.customLogoUrl;
      imagesRef.current = restored.customImages;
      const nextIdx = clampSlideIndex(restored.currentIndex, restored.slides.length);
      currentIndexRef.current = nextIdx;

      setSlides(restored.slides);
      setCustomLogoUrl(restored.customLogoUrl);
      setCustomImages(restored.customImages);
      setCurrentIndex(nextIdx);

      const prevById = new Map(prevSlides.map((s) => [s.id, s]));
      const nextIds = new Set(restored.slides.map((s) => s.id));

      const changedOrAddedSlides = restored.slides.filter((s) => {
        const before = prevById.get(s.id);
        return !before || JSON.stringify(before) !== JSON.stringify(s);
      });
      const deletedSlideIds = prevSlides
        .filter((s) => !nextIds.has(s.id))
        .map((s) => s.id);

      const sameOrderAndLength =
        prevSlides.length === restored.slides.length &&
        prevSlides.every((s, idx) => s.id === restored.slides[idx]?.id);
      const sameGlobals =
        prevLogo === restored.customLogoUrl &&
        JSON.stringify(prevImages) === JSON.stringify(restored.customImages);

      if (
        sameOrderAndLength &&
        sameGlobals &&
        deletedSlideIds.length === 0 &&
        changedOrAddedSlides.length === 1
      ) {
        collab.syncSingleSlide(
          changedOrAddedSlides[0],
          restored.slides,
          restored.customLogoUrl,
          restored.customImages
        );
        flashStatus(label);
        return;
      }

      void collab.syncDeckStructure({
        slides: restored.slides,
        logoUrl: restored.customLogoUrl,
        customImages: restored.customImages,
        ...(changedOrAddedSlides.length > 0 ? { updatedSlides: changedOrAddedSlides } : {}),
        ...(deletedSlideIds.length > 0 ? { deletedSlideIds } : {}),
      });
      flashStatus(label);
    },
    [collab, flashStatus]
  );

  const handleUndo = useCallback(() => {
    if (!canEdit) return;
    const { nextHistory, restored } = undoHistory(historyRef.current, {
      slides: slidesRef.current,
      customLogoUrl: logoRef.current,
      customImages: imagesRef.current,
      currentIndex: currentIndexRef.current,
    });
    if (!restored) {
      flashStatus('Không còn thao tác để hoàn tác');
      return;
    }
    setHistory(nextHistory);
    applyRestoredSnapshot(restored, 'Đã hoàn tác (Ctrl+Z)');
  }, [canEdit, applyRestoredSnapshot, flashStatus]);

  const handleRedo = useCallback(() => {
    if (!canEdit) return;
    const { nextHistory, restored } = redoHistory(historyRef.current, {
      slides: slidesRef.current,
      customLogoUrl: logoRef.current,
      customImages: imagesRef.current,
      currentIndex: currentIndexRef.current,
    });
    if (!restored) {
      flashStatus('Không còn thao tác để làm lại');
      return;
    }
    setHistory(nextHistory);
    applyRestoredSnapshot(restored, 'Đã làm lại (Ctrl+Y)');
  }, [canEdit, applyRestoredSnapshot, flashStatus]);

  const handleUndoRef = useRef(handleUndo);
  handleUndoRef.current = handleUndo;
  const handleRedoRef = useRef(handleRedo);
  handleRedoRef.current = handleRedo;

  const handleUploadLogo = useCallback(
    (url: string) => {
      if (!canEdit) return;
      recordUndoPoint();
      logoRef.current = url;
      setCustomLogoUrl(url);
      void collab.syncDeckStructure({
        slides: slidesRef.current,
        logoUrl: url,
        customImages: imagesRef.current,
      });
      flashStatus('Đã cập nhật Logo KIDO');
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleResetLogo = useCallback(() => {
    if (!canEdit) return;
    recordUndoPoint();
    logoRef.current = null;
    setCustomLogoUrl(null);
    void collab.syncDeckStructure({
      slides: slidesRef.current,
      logoUrl: null,
      customImages: imagesRef.current,
    });
    flashStatus('Đã khôi phục Logo KIDO gốc');
  }, [canEdit, recordUndoPoint, collab, flashStatus]);

  const handleReplaceImage = useCallback(
    (key: ImageAssetKey, dataUrl: string) => {
      if (!canEdit) return;
      recordUndoPoint();
      const nextImages = { ...imagesRef.current, [key]: dataUrl };
      imagesRef.current = nextImages;
      setCustomImages(nextImages);
      void collab.syncDeckStructure({
        slides: slidesRef.current,
        logoUrl: logoRef.current,
        customImages: nextImages,
      });
      flashStatus('Đã cập nhật hình ảnh');
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleResetImage = useCallback(
    (key: ImageAssetKey) => {
      if (!canEdit) return;
      recordUndoPoint();
      const nextImages = { ...imagesRef.current };
      delete nextImages[key];
      imagesRef.current = nextImages;
      setCustomImages(nextImages);
      void collab.syncDeckStructure({
        slides: slidesRef.current,
        logoUrl: logoRef.current,
        customImages: nextImages,
      });
      flashStatus('Đã khôi phục ảnh mặc định');
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleUpdateSlide = useCallback(
    (updated: SlideData) => {
      if (!canEdit) return;
      recordUndoPoint(`slide:${updated.id}`);
      const nextSlides = slidesRef.current.map((s) => (s.id === updated.id ? updated : s));
      slidesRef.current = nextSlides;
      setSlides(nextSlides);
      collab.syncSingleSlide(updated, nextSlides, logoRef.current, imagesRef.current);
    },
    [canEdit, recordUndoPoint, collab]
  );

  const handleRestoreHiddenElements = useCallback(() => {
    if (!canEdit) return;
    const target = slidesRef.current[currentIndexRef.current];
    if (!target || !target.hiddenElements?.length) return;
    recordUndoPoint();
    const restored = restoreHiddenElements(target);
    const nextSlides = slidesRef.current.map((s) => (s.id === restored.id ? restored : s));
    slidesRef.current = nextSlides;
    setSlides(nextSlides);
    collab.syncSingleSlide(restored, nextSlides, logoRef.current, imagesRef.current);
    flashStatus('Đã khôi phục tất cả phần tử đã ẩn trên slide');
  }, [canEdit, recordUndoPoint, collab, flashStatus]);

  const handleResetSlide = useCallback(
    (slideId: number) => {
      if (!canEdit) return;
      const original = slidesData.find((s) => s.id === slideId);
      if (!original) return;
      recordUndoPoint();
      const nextSlides = slidesRef.current.map((s) => (s.id === slideId ? original : s));
      slidesRef.current = nextSlides;
      setSlides(nextSlides);
      collab.syncSingleSlide(original, nextSlides, logoRef.current, imagesRef.current);
      flashStatus(`Đã khôi phục Slide ${slideId}`);
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleResetAllSlides = useCallback(() => {
    if (!canEdit) return;
    recordUndoPoint();
    slidesRef.current = slidesData;
    logoRef.current = null;
    imagesRef.current = {};
    currentIndexRef.current = 0;
    setSlides(slidesData);
    setCustomLogoUrl(null);
    setCustomImages({});
    setCurrentIndex(0);
    try {
      window.localStorage.removeItem(PROJECT_STORAGE_KEY);
      window.localStorage.removeItem(SLIDES_STORAGE_KEY);
    } catch {
      // ignore
    }
    if (isAdmin) {
      void collab.seedSlidesToCloud(slidesData, null, {});
    } else {
      flashStatus(`Đã khôi phục ${slidesData.length} slide gốc cục bộ (chỉ Admin được đồng bộ lại toàn bộ Cloud)`);
    }
  }, [canEdit, isAdmin, recordUndoPoint, collab, flashStatus]);

  const handleSanitizeAllSlides = useCallback(() => {
    if (!isAdmin) return;
    const { slides: cleanedSlides, totalRemoved, affectedSlides } = sanitizeDeck(slidesRef.current);
    if (totalRemoved === 0) {
      flashStatus('Tất cả slide đã sạch ký hiệu tài liệu thừa');
      return;
    }
    recordUndoPoint();
    slidesRef.current = cleanedSlides;
    setSlides(cleanedSlides);
    void collab.seedSlidesToCloud(cleanedSlides, logoRef.current, imagesRef.current);
    flashStatus(`Đã dọn ${totalRemoved} ký hiệu thừa trên ${affectedSlides} slide`);
  }, [isAdmin, recordUndoPoint, collab, flashStatus]);

  const handleReorderSlides = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (!canEdit) return;
      recordUndoPoint();
      const nextSlides = reorderSlides(slidesRef.current, fromIndex, toIndex);
      slidesRef.current = nextSlides;
      setSlides(nextSlides);
      setCurrentIndex((curr) => {
        if (curr === fromIndex) return toIndex;
        if (fromIndex < curr && toIndex >= curr) return curr - 1;
        if (fromIndex > curr && toIndex <= curr) return curr + 1;
        return curr;
      });
      void collab.syncDeckStructure({
        slides: nextSlides,
        logoUrl: logoRef.current,
        customImages: imagesRef.current,
      });
      flashStatus('Đã đổi thứ tự slide');
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleAddSlideAfter = useCallback(
    (index: number) => {
      if (!canEdit) return;
      recordUndoPoint();
      const nextSlides = createNewSlideAfter(slidesRef.current, index);
      const created = nextSlides[index + 1];
      slidesRef.current = nextSlides;
      currentIndexRef.current = index + 1;
      setSlides(nextSlides);
      setCurrentIndex(index + 1);
      void collab.syncDeckStructure({
        slides: nextSlides,
        logoUrl: logoRef.current,
        customImages: imagesRef.current,
        createdOrUpdatedSlide: created,
      });
      flashStatus('Đã thêm slide mới');
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleAddBlankSlideAfter = useCallback(
    (index: number) => {
      if (!canEdit) return;
      recordUndoPoint();
      const nextSlides = createBlankSlideAfter(slidesRef.current, index);
      const created = nextSlides[index + 1];
      slidesRef.current = nextSlides;
      currentIndexRef.current = index + 1;
      setSlides(nextSlides);
      setCurrentIndex(index + 1);
      void collab.syncDeckStructure({
        slides: nextSlides,
        logoUrl: logoRef.current,
        customImages: imagesRef.current,
        createdOrUpdatedSlide: created,
      });
      flashStatus('Đã tạo slide trắng mới');
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleDuplicateSlide = useCallback(
    (index: number) => {
      if (!canEdit) return;
      recordUndoPoint();
      const nextSlides = duplicateSlideAt(slidesRef.current, index);
      const duplicated = nextSlides[index + 1];
      slidesRef.current = nextSlides;
      currentIndexRef.current = index + 1;
      setSlides(nextSlides);
      setCurrentIndex(index + 1);
      void collab.syncDeckStructure({
        slides: nextSlides,
        logoUrl: logoRef.current,
        customImages: imagesRef.current,
        createdOrUpdatedSlide: duplicated,
      });
      flashStatus('Đã nhân bản slide');
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleDeleteSlide = useCallback(
    (index: number) => {
      if (!canEdit) return;
      if (slidesRef.current.length <= 1) return;
      recordUndoPoint();
      const removedSlide = slidesRef.current[index];
      const nextSlides = deleteSlideAt(slidesRef.current, index);
      slidesRef.current = nextSlides;
      setSlides(nextSlides);
      setCurrentIndex((curr) => Math.max(0, curr >= index && curr > 0 ? curr - 1 : curr));
      void collab.syncDeckStructure({
        slides: nextSlides,
        logoUrl: logoRef.current,
        customImages: imagesRef.current,
        deletedSlideId: removedSlide?.id,
      });
      flashStatus('Đã xóa slide');
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleInsertBlock = useCallback(
    (kind: 'text' | 'image' | 'chart') => {
      if (!canEdit) return;
      recordUndoPoint();
      const blk = createFreeformBlock(kind);
      const target = slidesRef.current[currentIndexRef.current];
      if (!target) return;
      const updatedSlide: SlideData = {
        ...target,
        freeBlocks: [...(target.freeBlocks ?? []), blk],
      };
      const nextSlides = slidesRef.current.map((s, i) =>
        i === currentIndexRef.current ? updatedSlide : s
      );
      slidesRef.current = nextSlides;
      setSlides(nextSlides);
      collab.syncSingleSlide(updatedSlide, nextSlides, logoRef.current, imagesRef.current);
      flashStatus(
        kind === 'text'
          ? 'Đã chèn ô văn bản mới'
          : kind === 'image'
            ? 'Đã chèn khung ảnh mới'
            : 'Đã chèn biểu đồ mới'
      );
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleInsertTable = useCallback(
    (preset: 'group-roster' | 'blank') => {
      if (!canEdit) return;
      recordUndoPoint();
      const blk = createTableFreeformBlock(preset);
      const target = slidesRef.current[currentIndexRef.current];
      if (!target) return;
      const updatedSlide: SlideData = {
        ...target,
        freeBlocks: [...(target.freeBlocks ?? []), blk],
      };
      const nextSlides = slidesRef.current.map((s, i) =>
        i === currentIndexRef.current ? updatedSlide : s
      );
      slidesRef.current = nextSlides;
      setSlides(nextSlides);
      collab.syncSingleSlide(updatedSlide, nextSlides, logoRef.current, imagesRef.current);
      flashStatus(
        preset === 'group-roster' ? 'Đã chèn bảng Danh sách Nhóm' : 'Đã chèn bảng trống tùy chỉnh'
      );
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleInsertChartPreset = useCallback(
    (kind: ChartKind) => {
      if (!canEdit) return;
      recordUndoPoint();
      const blk = createChartFreeformBlock(kind);
      const target = slidesRef.current[currentIndexRef.current];
      if (!target) return;
      const updatedSlide: SlideData = {
        ...target,
        freeBlocks: [...(target.freeBlocks ?? []), blk],
      };
      const nextSlides = slidesRef.current.map((s, i) =>
        i === currentIndexRef.current ? updatedSlide : s
      );
      slidesRef.current = nextSlides;
      setSlides(nextSlides);
      collab.syncSingleSlide(updatedSlide, nextSlides, logoRef.current, imagesRef.current);
      flashStatus('Đã chèn biểu đồ mới vào slide');
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleInsertCustomBlock = useCallback(
    (block: FreeformBlock) => {
      if (!canEdit) return;
      recordUndoPoint();
      const target = slidesRef.current[currentIndexRef.current];
      if (!target) return;
      const updatedSlide: SlideData = {
        ...target,
        freeBlocks: [...(target.freeBlocks ?? []), block],
      };
      const nextSlides = slidesRef.current.map((s, i) =>
        i === currentIndexRef.current ? updatedSlide : s
      );
      slidesRef.current = nextSlides;
      setSlides(nextSlides);
      collab.syncSingleSlide(updatedSlide, nextSlides, logoRef.current, imagesRef.current);
      flashStatus(
        block.kind === 'icon'
          ? 'Đã chèn Icon vào slide'
          : block.kind === 'gif'
            ? 'Đã chèn ảnh GIF động vào slide'
            : 'Đã chèn khối mới vào slide'
      );
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleSwitchLayout = useCallback(
    (layout: SlideLayout, imagePosition?: 'left' | 'right', hideMediaStrip?: boolean) => {
      if (!canEdit) return;
      recordUndoPoint();
      const target = slidesRef.current[currentIndexRef.current];
      if (!target) return;
      const updatedSlide = convertSlideToLayout(target, layout, imagePosition, hideMediaStrip);
      const nextSlides = slidesRef.current.map((s, i) =>
        i === currentIndexRef.current ? updatedSlide : s
      );
      slidesRef.current = nextSlides;
      setSlides(nextSlides);
      collab.syncSingleSlide(updatedSlide, nextSlides, logoRef.current, imagesRef.current);
      flashStatus('Đã đổi bố cục slide');
    },
    [canEdit, recordUndoPoint, collab, flashStatus]
  );

  const handleAutoBalanceSlide = useCallback(() => {
    if (!canEdit) return;
    recordUndoPoint();
    const target = slidesRef.current[currentIndexRef.current];
    if (!target) return;
    const { balancedSlide, summary } = autoBalanceSlideLayout(target);
    const nextSlides = slidesRef.current.map((s, i) =>
      i === currentIndexRef.current ? balancedSlide : s
    );
    slidesRef.current = nextSlides;
    setSlides(nextSlides);
    collab.syncSingleSlide(balancedSlide, nextSlides, logoRef.current, imagesRef.current);
    flashStatus(summary);
  }, [canEdit, recordUndoPoint, collab, flashStatus]);

  const handleExportProjectJson = useCallback(() => {
    if (!canEdit) return;
    const json = serializeProjectState({
      slides,
      customLogoUrl,
      customImages,
    });
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    triggerBlobDownload(blob, `KIDO-Bakery-QC-Project-${slides.length}slides.json`);
    flashStatus('Đã xuất file dự án JSON');
  }, [canEdit, slides, customLogoUrl, customImages, flashStatus]);

  const handleToggleExport = useCallback(() => {
    if (!canEdit) return;
    setIsExportOpen((open) => !open);
  }, [canEdit]);

  const handleImportProjectJson = useCallback(
    (rawJson: string) => {
      if (!canEdit) return;
      const parsed = parseProjectState(rawJson, slidesData);
      if (!parsed) {
        flashStatus('File JSON không hợp lệ');
        return;
      }
      recordUndoPoint();
      setSlides(parsed.slides);
      setCustomLogoUrl(parsed.customLogoUrl);
      setCustomImages(parsed.customImages);
      setCurrentIndex(0);
      if (isAdmin) {
        void collab.seedSlidesToCloud(parsed.slides, parsed.customLogoUrl, parsed.customImages);
      } else {
        flashStatus(`Đã nhập dự án (${parsed.slides.length} slides)`);
      }
    },
    [canEdit, isAdmin, recordUndoPoint, collab, flashStatus]
  );

  // Compute diff summary for SlideEditorDrawer & ExportModal
  const { overridesMap, editedCount } = useMemo(() => {
    const baseById = new Map(slidesData.map((s) => [s.id, s]));
    const map: Record<number, SlideData> = {};
    let count = 0;
    for (const s of slides) {
      const base = baseById.get(s.id);
      if (!base || JSON.stringify(base) !== JSON.stringify(s)) {
        map[s.id] = s;
        count += 1;
      }
    }
    return { overridesMap: map, editedCount: count };
  }, [slides]);

  const effectiveEditMode = canEdit && isEditMode;

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#F8F7F7]">
      {/* Top Corporate Modern Red Navigation Bar (RBAC-Gated) + Contextual Visual Edit Strip */}
      <EditorWorkspaceBars
        slide={currentSlide}
        slides={slides}
        slideIndex={currentIndex}
        totalSlides={slides.length}
        role={collab.role}
        canEdit={canEdit}
        isAdmin={isAdmin}
        userProfile={collab.userProfile}
        isSigningIn={collab.isSigningIn}
        authError={collab.authError}
        syncState={collab.syncState}
        syncErrorDetail={collab.syncErrorDetail}
        isRealtimeConnected={collab.isRealtimeConnected}
        onRetrySync={collab.retryLastSync}
        isLocalDemoMode={collab.isLocalDemoMode}
        demoRole={collab.demoRole}
        presenceList={collab.presenceList}
        otherPeers={collab.otherPeers}
        isEditMode={effectiveEditMode}
        isEditorDrawerOpen={isEditorDrawerOpen}
        hasCustomLogo={Boolean(customLogoUrl)}
        customLogoUrl={customLogoUrl}
        activeStyleKey={activeStyleKey}
        statusMessage={statusMessage}
        onSetEditMode={(edit) => {
          if (!canEdit) return;
          setIsEditMode(edit);
          if (!edit) setIsEditorDrawerOpen(false);
        }}
        onToggleEditorDrawer={toggleEditorDrawer}
        onToggleExport={handleToggleExport}
        onSignIn={() => setIsLoginModalOpen(true)}
        onSignOut={collab.signOutUser}
        onOpenShareModal={() => {
          if (isAdmin) setIsShareModalOpen(true);
        }}
        onChangeDemoRole={collab.setDemoRole}
        onJumpToSlideId={handleJumpToSlideId}
        onGoHome={() => goToSlide(0)}
        onSelectSlideIndex={goToSlide}
        onUploadLogo={handleUploadLogo}
        onResetLogo={handleResetLogo}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onAddBlankSlide={() => handleAddBlankSlideAfter(currentIndex)}
        onInsertBlock={handleInsertBlock}
        onInsertTable={handleInsertTable}
        onInsertChartPreset={handleInsertChartPreset}
        onRestoreHiddenElements={handleRestoreHiddenElements}
        onOpenIconGifPicker={() => {
          if (canEdit) setIsIconGifModalOpen(true);
        }}
        onSwitchLayout={handleSwitchLayout}
        onAutoBalanceSlide={handleAutoBalanceSlide}
        onUpdateSlide={handleUpdateSlide}
        onExportProjectJson={handleExportProjectJson}
        onImportProjectJson={handleImportProjectJson}
        onResetAllProject={handleResetAllSlides}
        onSanitizeAllSlides={isAdmin ? handleSanitizeAllSlides : undefined}
      />

      {/* Admin-only Cloud Migration Banner when Cloud still serves an older deck length (e.g., 41/42 slides vs 18-slide seed) */}
      {isAdmin && collab.isCloudSeeded && !collab.isLocalDemoMode && slides.length !== slidesData.length && (
        <div className="shrink-0 bg-[#8B1122] text-white px-4 py-1.5 border-b border-[#D9A441]/60 flex flex-wrap items-center justify-between gap-2 text-xs z-30">
          <span className="font-medium text-white/95">
            Firebase Cloud đang giữ bản cũ ({slides.length} slide). Nạp bộ{' '}
            <strong className="text-[#F3D28B]">{slidesData.length} slide tinh gọn</strong> mới để ghi
            đè sạch bản cũ (giữ nguyên xác thực &amp; phân quyền cộng tác viên).
          </span>
          <button
            type="button"
            disabled={collab.isSeedingCloud}
            onClick={async () => {
              const ok = await collab.seedSlidesToCloud(slidesData, null, {});
              if (ok) {
                slidesRef.current = slidesData;
                logoRef.current = null;
                imagesRef.current = {};
                currentIndexRef.current = 0;
                setSlides(slidesData);
                setCustomLogoUrl(null);
                setCustomImages({});
                setCurrentIndex(0);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#D9A441] hover:bg-[#C6923A] disabled:opacity-60 text-[#241D1E] font-bold text-[11px] cursor-pointer shrink-0"
          >
            {collab.isSeedingCloud
              ? 'Đang nạp lên Firebase...'
              : `Nạp ${slidesData.length} slide chuẩn lên Firebase`}
          </button>
        </div>
      )}

      {/* Primary Stage: Optional Left Slide Sorter + Slide Canvas + Optional Right Drawers */}
      <div className="flex-1 min-h-0 relative flex overflow-hidden">
        {/* Left Drag-and-Drop Slide Sorter Sidebar (Editors/Admin in Edit Mode only) */}
        {effectiveEditMode && (
          <SlideSorterSidebar
            slides={slides}
            currentIndex={currentIndex}
            peersBySlideId={canEdit ? collab.peersBySlideId : undefined}
            onSelectSlide={goToSlide}
            onReorderSlides={handleReorderSlides}
            onAddSlideAfter={handleAddSlideAfter}
            onAddBlankSlideAfter={handleAddBlankSlideAfter}
            onDuplicateSlide={handleDuplicateSlide}
            onDeleteSlide={handleDeleteSlide}
          />
        )}

        {/* Main Slide Stage */}
        <main className="flex-1 min-w-0 min-h-0 relative overflow-hidden">
          <SlideRenderer
            slide={currentSlide}
            slideIndex={currentIndex}
            totalSlides={slides.length}
            direction={direction}
            transitionMode={transitionMode}
            customLogoUrl={customLogoUrl}
            customImages={customImages}
            onReplaceImage={handleReplaceImage}
            onResetImage={handleResetImage}
            canEdit={canEdit}
            isEditMode={effectiveEditMode}
            isLocked={Boolean(currentSlide.positionsLocked)}
            activeStyleKey={activeStyleKey}
            activeSlidePeers={collab.activeSlidePeers}
            onSelectStyleKey={setActiveStyleKey}
            onUpdateSlide={canEdit ? handleUpdateSlide : undefined}
            onInsertBlock={canEdit ? handleInsertBlock : undefined}
            onInsertTable={canEdit ? handleInsertTable : undefined}
            onInsertChartPreset={canEdit ? handleInsertChartPreset : undefined}
            onOpenIconGifPicker={canEdit ? () => setIsIconGifModalOpen(true) : undefined}
            onReportActivity={canEdit ? collab.reportEditingActivity : undefined}
            onReportPointer={canEdit ? collab.reportCanvasPointer : undefined}
          />
        </main>

        {/* Speaker Notes Drawer (Key S) */}
        <SpeakerNotesDrawer
          isOpen={isNotesOpen}
          slides={slides}
          currentIndex={currentIndex}
          onClose={() => setIsNotesOpen(false)}
        />

        {/* Deep Numeric & Speaker Notes Form Drawer (Editors & Admin only) */}
        {canEdit && (
          <SlideEditorDrawer
            isOpen={isEditorDrawerOpen}
            canEdit={canEdit}
            slide={currentSlide}
            slideIndex={currentIndex}
            totalSlides={slides.length}
            isCustomized={Boolean(overridesMap[currentSlide.id])}
            editedCount={editedCount}
            allOverrides={overridesMap}
            onUpdateSlide={handleUpdateSlide}
            onResetSlide={handleResetSlide}
            onResetAll={handleResetAllSlides}
            onSwitchLayout={handleSwitchLayout}
            onAutoBalanceSlide={handleAutoBalanceSlide}
            onImportOverrides={(imported) => {
              const merged = mergeSlidesWithOverrides(slidesData, imported);
              setSlides(merged);
              if (isAdmin) {
                void collab.seedSlidesToCloud(merged, logoRef.current, imagesRef.current);
              } else {
                flashStatus('Đã nhập dữ liệu chỉnh sửa');
              }
            }}
            onReportActivity={collab.reportEditingActivity}
            onClose={() => setIsEditorDrawerOpen(false)}
          />
        )}
      </div>

      {/* Bottom Presenter Control Bar + KIDO Progress Bar */}
      <PresenterToolbar
        currentIndex={currentIndex}
        totalSlides={slides.length}
        transitionMode={transitionMode}
        isNotesOpen={isNotesOpen}
        isEditorOpen={effectiveEditMode}
        canEdit={canEdit}
        editedCount={editedCount}
        isGridOpen={isGridOpen}
        isExportOpen={isExportOpen}
        isFullscreen={isFullscreen}
        hasCustomLogo={Boolean(customLogoUrl)}
        onPrev={handlePrev}
        onNext={handleNext}
        onChangeTransition={setTransitionMode}
        onToggleNotes={toggleNotes}
        onToggleEditor={toggleEditMode}
        onToggleGrid={() => setIsGridOpen((o) => !o)}
        onToggleExport={handleToggleExport}
        onToggleFullscreen={toggleFullscreen}
        onUploadLogo={handleUploadLogo}
        onResetLogo={handleResetLogo}
      />

      {/* Slide Grid Overview Modal (Key G) */}
      <GridOverviewModal
        isOpen={isGridOpen}
        slides={slides}
        currentIndex={currentIndex}
        peersBySlideId={canEdit ? collab.peersBySlideId : undefined}
        onSelectSlide={goToSlide}
        onClose={() => setIsGridOpen(false)}
      />

      {/* PowerPoint (.pptx) & PDF (.pdf) Export Modal — STRICTLY ADMIN & EDITORS ONLY */}
      {canEdit && (
        <ExportModal
          isOpen={isExportOpen}
          canEdit={canEdit}
          slides={slides}
          currentIndex={currentIndex}
          editedCount={editedCount}
          customLogoUrl={customLogoUrl}
          customImages={customImages}
          onClose={() => setIsExportOpen(false)}
        />
      )}

      {/* Animated SVG Executive Icons & GIF Picker — STRICTLY ADMIN & EDITORS ONLY */}
      {canEdit && (
        <IconGifPickerModal
          isOpen={isIconGifModalOpen}
          onInsertBlock={handleInsertCustomBlock}
          onClose={() => setIsIconGifModalOpen(false)}
        />
      )}

      {/* Email & Password Login Modal (Firebase Auth — Admin & Collaborators) */}
      <LoginModal
        isOpen={isLoginModalOpen}
        isSigningIn={collab.isSigningIn}
        onLoginWithCredentials={collab.signInWithCredentials}
        onClose={() => setIsLoginModalOpen(false)}
      />

      {/* Admin-only Share & Permissions Modal */}
      {isAdmin && (
        <SharePermissionsModal
          isOpen={isShareModalOpen}
          allowedEditors={collab.allowedEditors}
          isCloudSeeded={collab.isCloudSeeded}
          isSeedingCloud={collab.isSeedingCloud}
          isLocalDemoMode={collab.isLocalDemoMode}
          totalSlides={slides.length}
          seedSlideCount={slidesData.length}
          onProvisionPasswordEditor={collab.provisionPasswordEditor}
          onAddEditor={collab.addAllowedEditor}
          onRemoveEditor={collab.removeAllowedEditor}
          onSeedOriginalSlides={async () => {
            const ok = await collab.seedSlidesToCloud(slidesData, null, {});
            if (ok) {
              slidesRef.current = slidesData;
              logoRef.current = null;
              imagesRef.current = {};
              currentIndexRef.current = 0;
              setSlides(slidesData);
              setCustomLogoUrl(null);
              setCustomImages({});
              setCurrentIndex(0);
            }
            return ok;
          }}
          onClose={() => setIsShareModalOpen(false)}
        />
      )}
    </div>
  );
}
