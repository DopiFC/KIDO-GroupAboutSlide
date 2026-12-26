import React, { useEffect, useRef, useState } from 'react';
import type { ChartKind, ImageAssetKey, SlideData, TransitionMode } from '../types/presentation';
import type { CollaboratorPresenceRecord } from '../firebase/rbac';
import { CanvasEditorContext } from './CanvasEditorContext';
import { FreeformBlocksLayer } from './FreeformBlocksLayer';
import {
  BlankCanvasLayout,
  ClosingQaLayout,
  CoverLayout,
  SectionDividerLayout,
} from './layouts/CoverAndSectionLayouts';
import {
  BigKpiLayout,
  ProcessTimelineLayout,
  QuoteLayout,
  SplitImageLayout,
} from './layouts/NarrativeLayouts';
import {
  AudienceQuizLayout,
  ComparisonGridLayout,
  DataChartLayout,
  EcosystemMatrixLayout,
  InteractiveTabsLayout,
} from './layouts/InteractiveLayouts';
import { BentoGalleryLayout, PhotoShowcaseLayout } from './layouts/VisualGalleryLayouts';
import { DiagramShowcaseLayout, IshikawaFishboneLayout } from './layouts/DiagramAndFishboneLayouts';

interface SlideRendererProps {
  slide: SlideData;
  slideIndex?: number;
  totalSlides: number;
  direction: 'next' | 'prev';
  transitionMode: TransitionMode;
  customLogoUrl?: string | null;
  customImages: Partial<Record<ImageAssetKey, string>>;
  onReplaceImage: (key: ImageAssetKey, dataUrl: string) => void;
  onResetImage: (key: ImageAssetKey) => void;
  canEdit?: boolean;
  isEditMode?: boolean;
  isLocked?: boolean;
  activeStyleKey?: string | null;
  activeSlidePeers?: CollaboratorPresenceRecord[];
  onSelectStyleKey?: (key: string | null) => void;
  onUpdateSlide?: (updated: SlideData) => void;
  onInsertBlock?: (kind: 'text' | 'image' | 'chart') => void;
  onInsertTable?: (preset: 'group-roster' | 'blank') => void;
  onInsertChartPreset?: (kind: ChartKind) => void;
  onOpenIconGifPicker?: () => void;
  onReportActivity?: (fieldKey: string | null, customLabel?: string) => void;
  onReportPointer?: (xPct: number, yPct: number) => void;
}

interface MagazineFlipState {
  fromSlide: SlideData;
  fromDisplayNumber: number;
  direction: 'next' | 'prev';
  key: number;
}

const FLIP_DURATION_MS = 650;

export const SlideRenderer: React.FC<SlideRendererProps> = ({
  slide,
  slideIndex,
  totalSlides,
  direction,
  transitionMode,
  customLogoUrl,
  customImages,
  onReplaceImage,
  onResetImage,
  canEdit = false,
  isEditMode = false,
  isLocked = false,
  activeStyleKey = null,
  activeSlidePeers = [],
  onSelectStyleKey,
  onUpdateSlide,
  onInsertBlock,
  onInsertTable,
  onInsertChartPreset,
  onOpenIconGifPicker,
  onReportActivity,
  onReportPointer,
}) => {
  const [isDraggingBlock, setIsDraggingBlock] = useState(false);
  const [flipState, setFlipState] = useState<MagazineFlipState | null>(null);

  const articleRef = useRef<HTMLElement>(null);
  const flipTimerRef = useRef<number | null>(null);
  const flipKeyRef = useRef(0);
  const displayNumber = slideIndex !== undefined ? slideIndex + 1 : slide.id;
  const prevSlideRef = useRef<{ slide: SlideData; displayNumber: number }>({
    slide,
    displayNumber,
  });

  const effectiveEditMode = canEdit && isEditMode;
  const isFlipMode = transitionMode === 'flip' && !effectiveEditMode;

  // Trigger 3D Magazine Page Flip only when slide changes in Present Mode with 'flip' selected
  useEffect(() => {
    const previous = prevSlideRef.current;

    if (previous.slide.id !== slide.id) {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
        flipTimerRef.current = null;
      }

      if (isFlipMode) {
        flipKeyRef.current += 1;
        setFlipState({
          fromSlide: previous.slide,
          fromDisplayNumber: previous.displayNumber,
          direction,
          key: flipKeyRef.current,
        });
        flipTimerRef.current = window.setTimeout(() => {
          setFlipState(null);
          flipTimerRef.current = null;
        }, FLIP_DURATION_MS);
      } else {
        setFlipState(null);
      }
    }

    prevSlideRef.current = { slide, displayNumber };
  }, [slide, displayNumber, direction, isFlipMode]);

  // Immediately clear any in-flight 3D flip when entering Edit Mode or switching transition mode
  useEffect(() => {
    if (!isFlipMode) {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
        flipTimerRef.current = null;
      }
      setFlipState(null);
    }
  }, [isFlipMode]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  const isDark = slide.theme === 'dark';
  const isCover = slide.layout === 'cover';

  const getSlideBgClass = (target: SlideData) => {
    if (target.theme === 'dark') return 'bg-[#8F1026] text-white';
    if (target.theme === 'muted') return 'bg-[#F8F7F7] text-[#241D1E]';
    return 'bg-white text-[#241D1E]';
  };

  const animClass = effectiveEditMode
    ? ''
    : transitionMode === 'flip'
      ? flipState
        ? flipState.direction === 'next'
          ? 'magazine-underlay-reveal'
          : 'magazine-flip-prev'
        : ''
      : transitionMode === 'fade'
        ? 'anim-fade'
        : transitionMode === 'zoom'
          ? 'anim-zoom'
          : direction === 'next'
            ? 'anim-slide-next'
            : 'anim-slide-prev';

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!canEdit || !onReportPointer) return;
    const rect = articleRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    onReportPointer(xPct, yPct);
  };

  const handlePointerLeave = () => {
    if (!canEdit || !onReportPointer) return;
    onReportPointer(-1, -1);
  };

  const renderPeerStatusBadges = (darkSurface: boolean) => {
    if (!canEdit || activeSlidePeers.length === 0) return null;
    return (
      <div
        data-testid="slide-presence-indicator"
        className="flex flex-wrap items-center gap-1.5"
      >
        {activeSlidePeers.slice(0, 3).map((peer) => {
          const activityText =
            peer.activeLabel ||
            (peer.isEditing ? 'Đang chỉnh sửa slide này' : 'Đang xem slide này');
          return (
            <div
              key={peer.uid}
              style={{
                borderColor: `${peer.accentColor}55`,
                backgroundColor: darkSurface ? 'rgba(255,255,255,0.12)' : `${peer.accentColor}12`,
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                darkSurface ? 'text-white' : 'text-[#231917]'
              }`}
            >
              <span
                style={{ backgroundColor: peer.accentColor }}
                className="w-2 h-2 rounded-full shrink-0 animate-pulse"
              />
              <span className="max-w-[110px] truncate">{peer.displayName}</span>
              <span className={darkSurface ? 'text-white/75' : 'text-[#5C4D47]'}>
                · {activityText}
              </span>
            </div>
          );
        })}
        {activeSlidePeers.length > 3 && (
          <span
            className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
              darkSurface ? 'bg-white/15 text-white' : 'bg-[#EADFD5] text-[#231917]'
            }`}
          >
            +{activeSlidePeers.length - 3}
          </span>
        )}
      </div>
    );
  };

  const renderBodyForSlide = (
    targetSlide: SlideData,
    targetDisplayNumber: number,
    isGhost: boolean
  ) => {
    const noopReplace = () => {};
    const noopReset = () => {};
    const replaceFn = isGhost ? noopReplace : onReplaceImage;
    const resetFn = isGhost ? noopReset : onResetImage;

    switch (targetSlide.layout) {
      case 'cover':
        return (
          <CoverLayout
            slide={targetSlide}
            customLogoUrl={customLogoUrl}
            customImages={customImages}
          />
        );
      case 'section-divider':
        return (
          <SectionDividerLayout
            slide={targetSlide}
            customLogoUrl={customLogoUrl}
            customImages={customImages}
            slideNumber={targetDisplayNumber}
            totalSlides={totalSlides}
          />
        );
      case 'big-kpi':
        return (
          <BigKpiLayout
            slide={targetSlide}
            customImages={customImages}
            onReplaceImage={replaceFn}
            onResetImage={resetFn}
          />
        );
      case 'split-image':
        return (
          <SplitImageLayout
            slide={targetSlide}
            customImages={customImages}
            onReplaceImage={replaceFn}
            onResetImage={resetFn}
          />
        );
      case 'interactive-tabs':
        return (
          <InteractiveTabsLayout
            slide={targetSlide}
            customImages={customImages}
            onReplaceImage={replaceFn}
            onResetImage={resetFn}
          />
        );
      case 'process-timeline':
        return (
          <ProcessTimelineLayout
            slide={targetSlide}
            customImages={customImages}
            onReplaceImage={replaceFn}
            onResetImage={resetFn}
          />
        );
      case 'data-chart':
        return (
          <DataChartLayout
            slide={targetSlide}
            customImages={customImages}
            onReplaceImage={replaceFn}
            onResetImage={resetFn}
          />
        );
      case 'comparison-grid':
        return (
          <ComparisonGridLayout
            slide={targetSlide}
            customImages={customImages}
            onReplaceImage={replaceFn}
            onResetImage={resetFn}
          />
        );
      case 'ecosystem-matrix':
        return (
          <EcosystemMatrixLayout
            slide={targetSlide}
            customImages={customImages}
            onReplaceImage={replaceFn}
            onResetImage={resetFn}
          />
        );
      case 'audience-quiz':
        return <AudienceQuizLayout slide={targetSlide} />;
      case 'quote':
        return (
          <QuoteLayout
            slide={targetSlide}
            customImages={customImages}
            onReplaceImage={replaceFn}
            onResetImage={resetFn}
          />
        );
      case 'bento-gallery':
        return (
          <BentoGalleryLayout
            slide={targetSlide}
            customImages={customImages}
            onReplaceImage={replaceFn}
            onResetImage={resetFn}
          />
        );
      case 'photo-showcase':
        return (
          <PhotoShowcaseLayout
            slide={targetSlide}
            customImages={customImages}
            onReplaceImage={replaceFn}
            onResetImage={resetFn}
          />
        );
      case 'diagram-showcase':
        return <DiagramShowcaseLayout slide={targetSlide} />;
      case 'ishikawa-fishbone':
        return <IshikawaFishboneLayout slide={targetSlide} />;
      case 'closing-qa':
        return (
          <ClosingQaLayout
            slide={targetSlide}
            customLogoUrl={customLogoUrl}
            customImages={customImages}
          />
        );
      case 'blank':
        return (
          <BlankCanvasLayout
            slide={targetSlide}
            onInsertBlock={isGhost ? undefined : onInsertBlock}
            onInsertTable={isGhost ? undefined : onInsertTable}
            onInsertChartPreset={isGhost ? undefined : onInsertChartPreset}
            onOpenIconGifPicker={isGhost ? undefined : onOpenIconGifPicker}
          />
        );
    }
  };

  const renderSlideInterior = (
    targetSlide: SlideData,
    targetDisplayNumber: number,
    isGhost: boolean
  ) => {
    const targetDark = targetSlide.theme === 'dark';
    const targetCover = targetSlide.layout === 'cover';
    const targetSection = targetSlide.layout === 'section-divider';

    return (
      <>
        {/* Full-Bleed Cover & Section Divider Live Collaborator Presence Strip (Editors & Admin only) */}
        {!isGhost && (targetCover || targetSection) && canEdit && activeSlidePeers.length > 0 && (
          <div className="absolute top-4 right-6 z-30">{renderPeerStatusBadges(targetDark)}</div>
        )}

        {/* Crisp KIDO Corporate Modern Red Masthead Header on content slides */}
        {!targetCover && !targetSection && (
          <header
            className={`relative z-10 flex items-center justify-between gap-3 sm:gap-4 px-4 sm:px-8 lg:px-10 pt-2.5 pb-2 shrink-0 border-b ${
              targetDark
                ? 'bg-[#7A0C20]/92 border-[#D9A441]/35 backdrop-blur-xs'
                : 'bg-white/95 border-[#E9E2E3] backdrop-blur-xs'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {targetSlide.chapterNumber > 0 ? (
                <>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-[0.08em] shrink-0 ${
                      targetDark
                        ? 'bg-[#D9A441]/20 text-[#FCE8EC] border border-[#D9A441]/45'
                        : 'bg-[#FCE8EC] text-[#C8102E]'
                    }`}
                  >
                    Chương {String(targetSlide.chapterNumber).padStart(2, '0')}
                  </span>
                  <span
                    className={`h-3 w-px shrink-0 ${
                      targetDark ? 'bg-[#D9A441]/40' : 'bg-[#E9E2E3]'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-xs font-semibold truncate ${
                      targetDark ? 'text-white/90' : 'text-[#241D1E]'
                    }`}
                  >
                    {targetSlide.chapterTitle}
                  </span>
                </>
              ) : (
                <span
                  className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] truncate ${
                    targetDark ? 'text-[#FCE8EC]' : 'text-[#C8102E]'
                  }`}
                >
                  <span className="h-[2px] w-4 rounded-full bg-[#D9A441] shrink-0" aria-hidden="true" />
                  <span className="truncate">{targetSlide.chapterTitle}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {!isGhost && <div className="hidden md:flex">{renderPeerStatusBadges(targetDark)}</div>}

              <div
                className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                  targetDark
                    ? 'bg-white/10 text-white border border-white/25'
                    : 'bg-[#F8F7F7] text-[#C8102E] border border-[#E9E2E3]'
                }`}
              >
                {String(targetDisplayNumber).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
              </div>
            </div>

            {/* Subtle 1.5px Modern Red -> Gold Hairline Accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 inset-x-0 h-[1.5px]"
              style={{
                background: targetDark
                  ? 'linear-gradient(90deg, rgba(217,164,65,0.85) 0%, rgba(252,232,236,0.35) 55%, transparent 100%)'
                  : 'linear-gradient(90deg, #C8102E 0%, #D9A441 42%, rgba(233,226,227,0.5) 100%)',
              }}
            />
          </header>
        )}

        {/* Main Slide Content Canvas + User Freeform Draggable/Resizable Blocks */}
        <div
          className={`relative flex-1 min-h-0 overflow-y-auto ${
            targetCover || targetSection ? '' : 'px-4 sm:px-8 lg:px-10 py-3 lg:py-4'
          }`}
        >
          <div
            className={`relative min-h-full lg:h-full ${
              targetCover || targetSection ? 'w-full h-full' : 'max-w-[1340px] mx-auto'
            }`}
          >
            {renderBodyForSlide(targetSlide, targetDisplayNumber, isGhost)}
            <FreeformBlocksLayer
              slide={targetSlide}
              isEditMode={isGhost ? false : effectiveEditMode}
              isLocked={isGhost || !canEdit || isLocked || Boolean(targetSlide.positionsLocked)}
              canEdit={isGhost ? false : canEdit}
              activeSlidePeers={isGhost ? [] : activeSlidePeers}
              customImages={customImages}
              onUpdateSlide={isGhost ? undefined : onUpdateSlide}
              onReplaceImage={isGhost ? () => {} : onReplaceImage}
              onResetImage={isGhost ? () => {} : onResetImage}
              onDraggingChange={isGhost ? undefined : setIsDraggingBlock}
              onReportActivity={isGhost ? undefined : onReportActivity}
            />
          </div>
        </div>
      </>
    );
  };

  const peersWithCursors = canEdit
    ? activeSlidePeers.filter((p) => p.cursorX >= 0 && p.cursorY >= 0)
    : [];

  const stageClass = effectiveEditMode
    ? 'relative w-full h-full overflow-hidden edit-mode-flat'
    : isFlipMode
      ? 'relative w-full h-full overflow-hidden magazine-stage'
      : 'relative w-full h-full overflow-hidden';

  const isPrevFlipping = Boolean(flipState && flipState.direction === 'prev' && isFlipMode);

  return (
    <div className={stageClass} data-transition-mode={effectiveEditMode ? 'flat-edit' : transitionMode}>
      {/* Backward Magazine Flip Underlay: static snapshot of outgoing slide while previous page flips back over */}
      {isPrevFlipping && flipState && (
        <CanvasEditorContext.Provider
          value={{
            canEdit: false,
            isEditMode: false,
            isLocked: true,
            slide: flipState.fromSlide,
            activeStyleKey: null,
            activeSlidePeers: [],
            setActiveStyleKey: () => {},
            onUpdateSlide: () => {},
          }}
        >
          <div
            aria-hidden="true"
            data-testid="magazine-flip-underlay"
            className={`pointer-events-none absolute inset-0 z-0 flex flex-col overflow-hidden ${getSlideBgClass(
              flipState.fromSlide
            )}`}
          >
            {renderSlideInterior(flipState.fromSlide, flipState.fromDisplayNumber, true)}
          </div>
        </CanvasEditorContext.Provider>
      )}

      {/* Active Interactive Slide Surface */}
      <CanvasEditorContext.Provider
        value={{
          canEdit,
          isEditMode: effectiveEditMode,
          isLocked: !canEdit || isLocked,
          slide,
          activeStyleKey,
          activeSlidePeers: canEdit ? activeSlidePeers : [],
          setActiveStyleKey: (k) => {
            if (canEdit) onSelectStyleKey?.(k);
          },
          onUpdateSlide: (updated) => {
            if (canEdit) onUpdateSlide?.(updated);
          },
          onDraggingChange: setIsDraggingBlock,
          onReportActivity: canEdit ? onReportActivity : undefined,
        }}
      >
        <article
          ref={articleRef}
          key={transitionMode === 'flip' ? `slide-flip-${slide.id}` : slide.id}
          data-testid="active-slide"
          data-slide-id={slide.id}
          data-layout={slide.layout}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onContextMenu={(e) => {
            if (!canEdit) e.preventDefault();
          }}
          onDragStart={(e) => {
            if (!canEdit) e.preventDefault();
          }}
          className={`relative z-10 w-full h-full flex flex-col overflow-hidden ${getSlideBgClass(
            slide
          )} ${!isCover ? (isDark ? 'slide-editorial-wine' : 'slide-editorial-paper') : ''} ${animClass} ${
            isPrevFlipping ? 'origin-left [backface-visibility:hidden]' : ''
          } ${effectiveEditMode && isDraggingBlock ? 'edit-snap-grid' : ''} ${
            !canEdit ? 'viewer-protected-canvas select-none' : ''
          }`}
        >
          {renderSlideInterior(slide, displayNumber, false)}

          {/* Canva-Style Live Collaborator Cursors Overlay (Strictly Admin & Collaborators) */}
          {peersWithCursors.length > 0 && (
            <div
              data-testid="live-cursors-layer"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
            >
              {peersWithCursors.map((peer) => (
                <div
                  key={peer.uid}
                  data-testid={`live-cursor-${peer.uid}`}
                  style={{
                    left: `${peer.cursorX}%`,
                    top: `${peer.cursorY}%`,
                  }}
                  className="absolute -translate-x-0.5 -translate-y-0.5 transition-all duration-200 ease-out"
                >
                  <svg
                    width="18"
                    height="22"
                    viewBox="0 0 18 22"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="drop-shadow-md"
                  >
                    <path
                      d="M1.5 1.5L16.2 10.2L9.4 12.1L6.6 19.5L1.5 1.5Z"
                      fill={peer.accentColor}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div
                    style={{ backgroundColor: peer.accentColor }}
                    className="ml-3 -mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold text-white shadow-md whitespace-nowrap"
                  >
                    <span>{peer.displayName}</span>
                    {peer.activeLabel && (
                      <span className="opacity-90 font-medium">· {peer.activeLabel}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </CanvasEditorContext.Provider>

      {/* Forward Magazine Page Flip Sheet: outgoing slide turns cleanly left around spine */}
      {isFlipMode && flipState && flipState.direction === 'next' && (
        <CanvasEditorContext.Provider
          value={{
            canEdit: false,
            isEditMode: false,
            isLocked: true,
            slide: flipState.fromSlide,
            activeStyleKey: null,
            activeSlidePeers: [],
            setActiveStyleKey: () => {},
            onUpdateSlide: () => {},
          }}
        >
          <div
            key={`flip-sheet-${flipState.key}`}
            aria-hidden="true"
            data-testid="magazine-flip-overlay"
            className={`magazine-flip-sheet magazine-flip-next flex flex-col ${getSlideBgClass(
              flipState.fromSlide
            )}`}
          >
            {renderSlideInterior(flipState.fromSlide, flipState.fromDisplayNumber, true)}
          </div>
        </CanvasEditorContext.Provider>
      )}
    </div>
  );
};
