import React, { useRef, useState } from 'react';
import type { ChartKind, ImageAssetKey, SlideData, TransitionMode } from '../types/presentation';
import type { CollaboratorPresenceRecord } from '../firebase/rbac';
import { CanvasEditorContext } from './CanvasEditorContext';
import { FptLogo } from './FptLogo';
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
  const articleRef = useRef<HTMLElement>(null);

  const effectiveEditMode = canEdit && isEditMode;
  const isDark = slide.theme === 'dark';
  const isCover = slide.layout === 'cover';
  const displayNumber = slideIndex !== undefined ? slideIndex + 1 : slide.id;

  const bgClass =
    slide.theme === 'dark'
      ? 'bg-[#2A1810] text-white'
      : slide.theme === 'muted'
        ? 'bg-[#FFFDF9] text-[#1E293B]'
        : 'bg-white text-[#1E293B]';

  const animClass = effectiveEditMode
    ? ''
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

  const renderPeerStatusBadges = () => {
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
                backgroundColor: isDark ? 'rgba(255,255,255,0.12)' : `${peer.accentColor}12`,
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                isDark ? 'text-white' : 'text-[#1E293B]'
              }`}
            >
              <span
                style={{ backgroundColor: peer.accentColor }}
                className="w-2 h-2 rounded-full shrink-0 animate-pulse"
              />
              <span className="max-w-[110px] truncate">{peer.displayName}</span>
              <span className={isDark ? 'text-white/75' : 'text-slate-600'}>
                · {activityText}
              </span>
            </div>
          );
        })}
        {activeSlidePeers.length > 3 && (
          <span
            className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
              isDark ? 'bg-white/15 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            +{activeSlidePeers.length - 3}
          </span>
        )}
      </div>
    );
  };

  const renderBody = () => {
    switch (slide.layout) {
      case 'cover':
        return (
          <CoverLayout
            slide={slide}
            customLogoUrl={customLogoUrl}
            customImages={customImages}
          />
        );
      case 'section-divider':
        return (
          <SectionDividerLayout
            slide={slide}
            customLogoUrl={customLogoUrl}
            customImages={customImages}
          />
        );
      case 'big-kpi':
        return (
          <BigKpiLayout
            slide={slide}
            customImages={customImages}
            onReplaceImage={onReplaceImage}
            onResetImage={onResetImage}
          />
        );
      case 'split-image':
        return (
          <SplitImageLayout
            slide={slide}
            customImages={customImages}
            onReplaceImage={onReplaceImage}
            onResetImage={onResetImage}
          />
        );
      case 'interactive-tabs':
        return (
          <InteractiveTabsLayout
            slide={slide}
            customImages={customImages}
            onReplaceImage={onReplaceImage}
            onResetImage={onResetImage}
          />
        );
      case 'process-timeline':
        return (
          <ProcessTimelineLayout
            slide={slide}
            customImages={customImages}
            onReplaceImage={onReplaceImage}
            onResetImage={onResetImage}
          />
        );
      case 'data-chart':
        return (
          <DataChartLayout
            slide={slide}
            customImages={customImages}
            onReplaceImage={onReplaceImage}
            onResetImage={onResetImage}
          />
        );
      case 'comparison-grid':
        return (
          <ComparisonGridLayout
            slide={slide}
            customImages={customImages}
            onReplaceImage={onReplaceImage}
            onResetImage={onResetImage}
          />
        );
      case 'ecosystem-matrix':
        return (
          <EcosystemMatrixLayout
            slide={slide}
            customImages={customImages}
            onReplaceImage={onReplaceImage}
            onResetImage={onResetImage}
          />
        );
      case 'audience-quiz':
        return <AudienceQuizLayout slide={slide} />;
      case 'quote':
        return (
          <QuoteLayout
            slide={slide}
            customImages={customImages}
            onReplaceImage={onReplaceImage}
            onResetImage={onResetImage}
          />
        );
      case 'bento-gallery':
        return (
          <BentoGalleryLayout
            slide={slide}
            customImages={customImages}
            onReplaceImage={onReplaceImage}
            onResetImage={onResetImage}
          />
        );
      case 'photo-showcase':
        return (
          <PhotoShowcaseLayout
            slide={slide}
            customImages={customImages}
            onReplaceImage={onReplaceImage}
            onResetImage={onResetImage}
          />
        );
      case 'diagram-showcase':
        return <DiagramShowcaseLayout slide={slide} />;
      case 'ishikawa-fishbone':
        return <IshikawaFishboneLayout slide={slide} />;
      case 'closing-qa':
        return (
          <ClosingQaLayout
            slide={slide}
            customLogoUrl={customLogoUrl}
            customImages={customImages}
          />
        );
      case 'blank':
        return (
          <BlankCanvasLayout
            slide={slide}
            onInsertBlock={onInsertBlock}
            onInsertTable={onInsertTable}
            onInsertChartPreset={onInsertChartPreset}
            onOpenIconGifPicker={onOpenIconGifPicker}
          />
        );
    }
  };

  const peersWithCursors = canEdit
    ? activeSlidePeers.filter((p) => p.cursorX >= 0 && p.cursorY >= 0)
    : [];

  return (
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
        key={slide.id}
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
        className={`relative w-full h-full flex flex-col overflow-hidden ${bgClass} ${
          !isCover ? (isDark ? 'slide-dot-grid-dark' : 'slide-dot-grid-light') : ''
        } ${animClass} ${effectiveEditMode && isDraggingBlock ? 'edit-snap-grid' : ''} ${
          !canEdit ? 'viewer-protected-canvas select-none' : ''
        }`}
      >
        {/* Cover Slide Live Collaborator Presence Strip (Editors & Admin only) */}
        {isCover && canEdit && activeSlidePeers.length > 0 && (
          <div className="absolute top-4 right-6 z-30">{renderPeerStatusBadges()}</div>
        )}

        {/* Persistent Corporate Clean KIDO Brand Header on all inner slides */}
        {!isCover && (
          <header
            className={`relative z-10 flex items-center justify-between gap-3 sm:gap-4 px-4 sm:px-8 lg:px-10 pt-3 pb-2.5 shrink-0 ${
              isDark ? 'bg-[#2A1810]/85 backdrop-blur-xs' : 'bg-[#FFFDF9]/95 backdrop-blur-xs'
            }`}
          >
            <FptLogo customLogoUrl={customLogoUrl} size="sm" onDark={isDark} />

            <div className="hidden sm:flex items-center gap-2 min-w-0">
              {slide.chapterNumber > 0 ? (
                <>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold tracking-wide shrink-0 ${
                      isDark
                        ? 'bg-[#D99B26]/20 text-[#FDE68A] border border-[#D99B26]/35'
                        : 'bg-[#C8102E]/10 text-[#C8102E] border border-[#C8102E]/20'
                    }`}
                  >
                    Chương {slide.chapterNumber}
                  </span>
                  <span
                    className={`text-xs font-semibold truncate ${
                      isDark ? 'text-white/85' : 'text-[#475569]'
                    }`}
                  >
                    {slide.chapterTitle}
                  </span>
                </>
              ) : (
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold truncate ${
                    isDark
                      ? 'bg-white/10 text-white/85 border border-white/15'
                      : 'bg-[#FAF6F0] text-[#5C3A21] border border-[#E8E1D9]'
                  }`}
                >
                  {slide.chapterTitle}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden md:flex">{renderPeerStatusBadges()}</div>

              <div
                className={`px-2.5 py-0.5 rounded-md font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                  isDark
                    ? 'bg-white/10 text-white/90 border border-white/15'
                    : 'bg-[#FAF6F0] text-[#5C3A21] border border-[#E8E1D9]'
                }`}
              >
                {String(displayNumber).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
              </div>
            </div>

            {/* Thin 2px Corporate KIDO Crimson -> Golden Crust Accent Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px]"
              style={{
                background: isDark
                  ? 'linear-gradient(90deg, rgba(200,16,46,0.9) 0%, rgba(217,155,38,0.92) 60%, rgba(92,58,33,0.75) 100%)'
                  : 'linear-gradient(90deg, #C8102E 0%, #D99B26 65%, #5C3A21 100%)',
                opacity: isDark ? 0.9 : 0.8,
              }}
            />
          </header>
        )}

        {/* Main Slide Content Canvas + User Freeform Draggable/Resizable Blocks */}
        <div
          className={`relative flex-1 min-h-0 overflow-y-auto ${
            isCover ? '' : 'px-4 sm:px-8 lg:px-10 py-3 lg:py-4'
          }`}
        >
          <div className="relative min-h-full lg:h-full max-w-[1340px] mx-auto">
            {renderBody()}
            <FreeformBlocksLayer
              slide={slide}
              isEditMode={effectiveEditMode}
              isLocked={!canEdit || isLocked || Boolean(slide.positionsLocked)}
              canEdit={canEdit}
              activeSlidePeers={activeSlidePeers}
              customImages={customImages}
              onUpdateSlide={onUpdateSlide}
              onReplaceImage={onReplaceImage}
              onResetImage={onResetImage}
              onDraggingChange={setIsDraggingBlock}
              onReportActivity={onReportActivity}
            />
          </div>
        </div>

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
  );
};
