import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  FileImage,
  GitBranch,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { SlideData } from '../../types/presentation';
import { ACCENT_HEX, getExecutiveBoxChrome } from '../BoxStyleHelpers';
import { DraggableResizableBox, EditableText, useCanvasEditor } from '../CanvasEditorContext';
import { ExecutiveIcon, pickSemanticIconForText } from '../ExecutiveIcons';

interface LightboxItem {
  imageUrl: string;
  caption: string;
  sourcePage: string;
  badge?: string;
}

const ACCENT_TOP_BAR = {
  blue: 'bg-[#C8102E]',
  orange: 'bg-[#D9A441]',
  green: 'bg-[#15803D]',
};

const DiagramLightbox: React.FC<{
  items: LightboxItem[];
  activeIndex: number | null;
  canEdit: boolean;
  onSelectIndex: (idx: number) => void;
  onClose: () => void;
}> = ({ items, activeIndex, canEdit, onSelectIndex, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const pointerDownOutsideRef = useRef(false);
  const [zoomed, setZoomed] = useState(false);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const item = isOpen ? items[activeIndex] : null;
  const hasMultiple = items.length > 1;

  useEffect(() => {
    setZoomed(false);
  }, [activeIndex]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (isOpen) {
      if (!dlg.open) {
        dlg.showModal();
      }
    } else if (dlg.open) {
      dlg.close();
    }
  }, [isOpen]);

  // Capture-phase ArrowLeft/ArrowRight navigation so Lightbox browsing never advances slides behind it
  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && hasMultiple) {
        e.preventDefault();
        e.stopPropagation();
        onSelectIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft' && hasMultiple) {
        e.preventDefault();
        e.stopPropagation();
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === 'Escape') {
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, activeIndex, hasMultiple, items.length, onSelectIndex]);

  const isOutsidePanel = (clientX: number, clientY: number) => {
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-label={item ? `Phóng to sơ đồ: ${item.caption}` : 'Phóng to sơ đồ'}
      onClose={onClose}
      onContextMenu={(e) => {
        if (!canEdit) e.preventDefault();
      }}
      onPointerDown={(e) => {
        if (typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype) {
          return;
        }
        pointerDownOutsideRef.current = e.target === e.currentTarget && isOutsidePanel(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype) {
          return;
        }
        const outside =
          pointerDownOutsideRef.current &&
          e.target === e.currentTarget &&
          isOutsidePanel(e.clientX, e.clientY);
        pointerDownOutsideRef.current = false;
        if (outside) {
          dialogRef.current?.close();
        }
      }}
      className="fixed inset-0 m-auto max-w-[95vw] max-h-[93vh] w-[95vw] h-[93vh] bg-transparent p-0 border-0 overflow-visible"
    >
      {item && activeIndex !== null && (
        <div
          ref={panelRef}
          className="relative w-full h-full flex flex-col rounded-2xl bg-white border border-[#E9E2E3] shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-[#FDFBF8] border-b border-[#E9E2E3] shrink-0">
            <div className="min-w-0 flex items-center gap-2.5">
              {item.badge && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#C8102E] text-white text-[10.5px] font-bold shrink-0">
                  {item.badge}
                </span>
              )}
              <div className="min-w-0">
                <p className="font-display font-bold text-sm sm:text-base text-[#241D1E] truncate">
                  {item.caption}
                </p>
                {item.sourcePage.trim() && (
                  <p className="text-xs text-[#71676A] font-medium mt-0.5">{item.sourcePage}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {hasMultiple && (
                <div className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E9E2E3] px-1.5 py-1">
                  <button
                    type="button"
                    onClick={() => onSelectIndex((activeIndex - 1 + items.length) % items.length)}
                    aria-label="Ảnh trước"
                    className="p-1 rounded-md text-[#241D1E] hover:bg-[#FCE8EC] hover:text-[#C8102E] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-[11px] font-semibold text-[#71676A] px-1 tabular-nums">
                    {activeIndex + 1}/{items.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectIndex((activeIndex + 1) % items.length)}
                    aria-label="Ảnh tiếp theo"
                    className="p-1 rounded-md text-[#241D1E] hover:bg-[#FCE8EC] hover:text-[#C8102E] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Thu gọn vừa khung' : 'Phóng to chi tiết 165%'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E9E2E3] hover:border-[#C8102E] text-[#241D1E] text-xs font-semibold cursor-pointer"
              >
                {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                {zoomed ? 'Vừa khung' : 'Zoom 165%'}
              </button>

              <button
                type="button"
                autoFocus
                onClick={() => dialogRef.current?.close()}
                aria-label="Đóng khung phóng to"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C8102E] hover:bg-[#8B1122] text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
                Đóng
              </button>
            </div>
          </div>

          <div
            onClick={() => setZoomed((z) => !z)}
            className={`flex-1 min-h-0 overflow-auto bg-white p-4 sm:p-6 flex ${
              zoomed ? 'items-start justify-start cursor-zoom-out' : 'items-center justify-center cursor-zoom-in'
            }`}
          >
            <img
              src={item.imageUrl}
              alt={item.caption}
              draggable={false}
              className={
                zoomed
                  ? 'w-[165%] max-w-none h-auto object-contain select-none'
                  : 'max-w-full max-h-[78vh] w-auto h-auto object-contain select-none'
              }
            />
          </div>
        </div>
      )}
    </dialog>
  );
};

export const DiagramShowcaseLayout: React.FC<{ slide: SlideData }> = ({ slide }) => {
  const ctx = useCanvasEditor();
  const canEdit = Boolean(ctx?.canEdit);
  const diagram = slide.diagram;
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);
  const [activeGroup, setActiveGroup] = useState<string>('ALL');

  const groups = useMemo(() => {
    if (!diagram) return [];
    const seen: string[] = [];
    for (const it of diagram.items) {
      if (it.group && !seen.includes(it.group)) {
        seen.push(it.group);
      }
    }
    return seen;
  }, [diagram]);

  useEffect(() => {
    setActiveGroup('ALL');
    setZoomIndex(null);
  }, [slide.id]);

  if (!diagram) return null;

  const mode =
    diagram.layoutMode ??
    (diagram.items.length >= 4
      ? 'gallery-tabs'
      : diagram.items.length === 3
        ? 'triple'
        : diagram.items.length === 2
          ? 'dual'
          : 'wide');

  const visibleItems =
    mode === 'gallery-tabs' && activeGroup !== 'ALL'
      ? diagram.items.filter((it) => it.group === activeGroup)
      : diagram.items;

  const lightboxItems: LightboxItem[] = visibleItems.map((it) => ({
    imageUrl: it.imageUrl,
    caption: it.caption,
    sourcePage: it.sourcePage,
    badge: it.badge,
  }));

  const renderDiagramCard = (
    item: NonNullable<SlideData['diagram']>['items'][number],
    visibleIdx: number,
    originalIdx: number,
    compact = false,
    extraClass = ''
  ) => (
    <DraggableResizableBox
      key={item.id}
      blockId={`diagram-img-${originalIdx}`}
      label={`Sơ đồ ${originalIdx + 1}`}
      className={`h-full min-h-0 flex flex-col ${extraClass}`}
    >
      <figure className="h-full min-h-0 flex flex-col rounded-xl bg-white border border-[#E9E2E3] shadow-[0_3px_14px_rgba(35,25,23,0.05)] overflow-hidden">
        <div
          onClick={() => {
            if (!ctx?.isEditMode) {
              setZoomIndex(visibleIdx);
            }
          }}
          className={`relative flex-1 ${
            compact ? 'min-h-[115px] p-1.5' : 'min-h-[160px] p-2 sm:p-2.5'
          } bg-white flex items-center justify-center overflow-hidden group ${
            !ctx?.isEditMode ? 'cursor-zoom-in' : ''
          }`}
        >
          {item.badge && !compact && (
            <span className="absolute top-2 left-2 z-10 inline-flex items-center px-2 py-0.5 rounded-md bg-[#C8102E] text-white text-[10px] font-semibold tracking-wide shadow-xs">
              {item.badge}
            </span>
          )}
          <img
            src={item.imageUrl}
            alt={item.caption}
            draggable={false}
            className="max-w-full max-h-full w-auto h-auto object-contain select-none"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setZoomIndex(visibleIdx);
            }}
            aria-label={`Phóng to ${item.caption}`}
            className="absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#241D1E]/80 hover:bg-[#C8102E] text-white text-[10.5px] font-semibold shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer print:hidden"
          >
            <Expand className="w-3 h-3" />
            Phóng to
          </button>
        </div>

        <figcaption
          className={`${
            compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2'
          } bg-[#F8F7F7] border-t border-[#E9E2E3] flex items-center justify-between gap-2 shrink-0`}
        >
          <div className="min-w-0 flex items-center gap-1.5">
            {item.badge && compact && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#FCE8EC] text-[#C8102E] text-[9.5px] font-bold tracking-wide shrink-0">
                {item.badge}
              </span>
            )}
            <EditableText
              as="span"
              styleKey={`diag-cap-${originalIdx}`}
              value={item.caption}
              onCommit={(caption) => {
                const items = diagram.items.map((it, i) =>
                  i === originalIdx ? { ...it, caption } : it
                );
                ctx?.onUpdateSlide({ ...slide, diagram: { ...diagram, items } });
              }}
              className={`${
                compact ? 'text-[10.5px] truncate' : 'text-[11.5px] sm:text-xs'
              } font-semibold text-[#241D1E] leading-snug`}
            />
          </div>
          {item.sourcePage.trim() && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white border border-[#E9E2E3] font-mono text-[10px] font-medium text-[#71676A] shrink-0">
              {item.sourcePage}
            </span>
          )}
        </figcaption>
      </figure>
    </DraggableResizableBox>
  );

  const renderHighlights = (orientation: 'row' | 'col', compact = false) => {
    if (!diagram.highlights.length) return null;
    const colsClass =
      orientation === 'col'
        ? 'flex flex-col gap-2 h-full justify-between'
        : diagram.highlights.length >= 4
          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0'
          : diagram.highlights.length === 2
            ? 'grid grid-cols-1 md:grid-cols-2 gap-2.5 shrink-0'
            : 'grid grid-cols-1 md:grid-cols-3 gap-2.5 shrink-0';

    return (
      <div className={`${colsClass} stagger-3`}>
        {diagram.highlights.map((hl, idx) => {
          const chrome = getExecutiveBoxChrome(slide.boxStyle, hl.accent, 'insight-callout');
          const iconKey = pickSemanticIconForText(`${hl.label} ${hl.text}`);
          return (
            <DraggableResizableBox
              key={`${hl.label}-${idx}`}
              blockId={`diag-hl-${idx}`}
              label={`Điểm nhấn sơ đồ ${idx + 1}`}
              className={orientation === 'col' ? 'flex-1 min-h-0' : ''}
            >
              <div
                className={`h-full overflow-hidden flex flex-col justify-center ${chrome.containerClass}`}
              >
                {chrome.showTopBar && (
                  <div className={`h-[2px] w-full shrink-0 ${ACCENT_TOP_BAR[hl.accent]}`} />
                )}
                <div className={compact ? 'px-3 py-2' : 'px-3.5 py-2.5'}>
                  <div className="flex items-center justify-between gap-2">
                    <EditableText
                      as="p"
                      styleKey={`diag-hl-lbl-${idx}`}
                      value={hl.label}
                      onCommit={(label) => {
                        const highlights = diagram.highlights.map((h, i) =>
                          i === idx ? { ...h, label } : h
                        );
                        ctx?.onUpdateSlide({ ...slide, diagram: { ...diagram, highlights } });
                      }}
                      className="text-[10.5px] font-bold uppercase tracking-[0.07em] text-[#C8102E]"
                    />
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${chrome.iconBadgeClass}`}
                    >
                      <ExecutiveIcon iconKey={iconKey} color={ACCENT_HEX[hl.accent]} size={13} />
                    </span>
                  </div>
                  <EditableText
                    as="p"
                    styleKey={`diag-hl-txt-${idx}`}
                    value={hl.text}
                    onCommit={(text) => {
                      const highlights = diagram.highlights.map((h, i) =>
                        i === idx ? { ...h, text } : h
                      );
                      ctx?.onUpdateSlide({ ...slide, diagram: { ...diagram, highlights } });
                    }}
                    className={`mt-1 ${
                      compact ? 'text-[11.5px]' : 'text-[12px] lg:text-[12.5px]'
                    } text-[#71676A] leading-snug tabular-nums`}
                  />
                </div>
              </div>
            </DraggableResizableBox>
          );
        })}
      </div>
    );
  };

  const compactTable = diagram.compactTable;

  return (
    <div className="min-h-full lg:h-full flex flex-col justify-between gap-2.5 min-h-0">
      {/* Header + Optional Gallery Filter Tabs */}
      <div className="stagger-1 shrink-0 pb-2 border-b border-[#E9E2E3] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="w-5 h-[1.5px] bg-[#D9A441]" aria-hidden="true" />
            <EditableText
              as="p"
              styleKey="kicker"
              value={slide.kicker}
              onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
              className="text-[11px] lg:text-xs font-bold uppercase tracking-[0.1em] text-[#C8102E]"
            />
          </div>
          <EditableText
            as="h2"
            styleKey="title"
            value={slide.title}
            onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
            className="font-display font-bold text-xl lg:text-[26px] leading-[1.16] text-[#241D1E]"
          />
          {slide.subtitle && (
            <EditableText
              as="p"
              styleKey="subtitle"
              value={slide.subtitle}
              onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
              className="mt-0.5 text-xs lg:text-[13.5px] text-[#71676A] leading-snug"
            />
          )}
        </div>

        {mode === 'gallery-tabs' && groups.length > 0 && (
          <div
            role="tablist"
            aria-label="Lọc nhóm hình ảnh tư liệu"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#FDFBF8] border border-[#E9E2E3] p-1 shrink-0 print:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeGroup === 'ALL'}
              onClick={() => setActiveGroup('ALL')}
              className={`gallery-tab-btn px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeGroup === 'ALL'
                  ? 'bg-[#8B1122] text-white shadow-xs'
                  : 'text-[#71676A] hover:text-[#241D1E] hover:bg-white'
              }`}
            >
              Tất cả ({diagram.items.length})
            </button>
            {groups.map((grp) => {
              const count = diagram.items.filter((it) => it.group === grp).length;
              const isSelected = activeGroup === grp;
              return (
                <button
                  key={grp}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveGroup(grp)}
                  className={`gallery-tab-btn px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#8B1122] text-white shadow-xs'
                      : 'text-[#71676A] hover:text-[#241D1E] hover:bg-white'
                  }`}
                >
                  {grp} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Visual Area */}
      {mode === 'split' && diagram.items[0] ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch stagger-2">
          <div className={`${compactTable ? 'lg:col-span-7' : 'lg:col-span-8'} min-h-[250px] lg:min-h-0`}>
            {renderDiagramCard(diagram.items[0], 0, 0)}
          </div>
          <div
            className={`${
              compactTable ? 'lg:col-span-5' : 'lg:col-span-4'
            } min-h-0 flex flex-col gap-2.5`}
          >
            {compactTable && (
              <DraggableResizableBox
                blockId="diag-compact-table"
                label="Bảng định biên nhân sự"
                className="shrink-0"
              >
                <div className="rounded-xl bg-white border border-[#E9E2E3] border-t-2 border-t-[#C8102E] shadow-xs overflow-hidden">
                  <div className="px-3.5 py-2 bg-[#FDFBF8] border-b border-[#E9E2E3] flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#8B1122]">
                      {compactTable.title}
                    </span>
                    {compactTable.summary && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FCE8EC] text-[#C8102E] font-mono text-[10.5px] font-bold tabular-nums">
                        {compactTable.summary}
                      </span>
                    )}
                  </div>
                  <div className="divide-y divide-[#E9E2E3]/70">
                    {compactTable.rows.map((row, rIdx) => (
                      <div
                        key={`${row.label}-${rIdx}`}
                        className={`px-3.5 py-2 flex items-center justify-between gap-3 ${
                          row.alert ? 'bg-[#FFF5F5]' : 'bg-white'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[12px] font-bold ${
                                row.alert ? 'text-[#C8102E]' : 'text-[#241D1E]'
                              }`}
                            >
                              {row.label}
                            </span>
                            <span
                              className={`font-mono text-[12px] font-bold tabular-nums ${
                                row.alert ? 'text-[#C8102E]' : 'text-[#15803D]'
                              }`}
                            >
                              {row.value}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-[#71676A] leading-snug mt-0.5">
                            {row.detail}
                          </p>
                          <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#F1EAEB] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                row.alert
                                  ? 'bg-[#C8102E]'
                                  : row.pct >= 100
                                    ? 'bg-[#15803D]'
                                    : 'bg-[#D9A441]'
                              }`}
                              style={{ width: `${Math.max(row.pct, row.alert ? 8 : 0)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </DraggableResizableBox>
            )}
            <div className="flex-1 min-h-0">{renderHighlights('col', Boolean(compactTable))}</div>
          </div>
        </div>
      ) : mode === 'gallery-tabs' ? (
        <>
          <div
            role="tabpanel"
            className={`flex-1 min-h-[240px] lg:min-h-0 grid gap-2.5 stagger-2 ${
              visibleItems.length <= 2
                ? 'grid-cols-1 md:grid-cols-2'
                : visibleItems.length <= 4
                  ? 'grid-cols-2 md:grid-cols-2'
                  : 'grid-cols-2 md:grid-cols-3'
            }`}
          >
            {visibleItems.map((item, vIdx) => {
              const origIdx = diagram.items.findIndex((x) => x.id === item.id);
              return renderDiagramCard(
                item,
                vIdx,
                origIdx >= 0 ? origIdx : vIdx,
                visibleItems.length > 2
              );
            })}
          </div>
          {renderHighlights('row', true)}
        </>
      ) : (
        <>
          <div
            className={`flex-1 min-h-[220px] lg:min-h-0 grid gap-3 stagger-2 ${
              mode === 'triple'
                ? 'grid-cols-1 md:grid-cols-3'
                : mode === 'dual'
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1'
            }`}
          >
            {diagram.items.map((item, idx) => renderDiagramCard(item, idx, idx))}
          </div>
          {renderHighlights('row', diagram.highlights.length >= 4)}
        </>
      )}

      {diagram.footerNote && (
        <div className="rounded-xl bg-[#C8102E] border-t-2 border-t-[#D9A441] text-white px-4 py-2 text-[11.5px] lg:text-[12.5px] leading-snug shrink-0">
          <EditableText
            as="span"
            styleKey="diag-footer"
            value={diagram.footerNote}
            onCommit={(footerNote) =>
              ctx?.onUpdateSlide({ ...slide, diagram: { ...diagram, footerNote } })
            }
          />
        </div>
      )}

      <DiagramLightbox
        items={lightboxItems}
        activeIndex={zoomIndex}
        canEdit={canEdit}
        onSelectIndex={setZoomIndex}
        onClose={() => setZoomIndex(null)}
      />
    </div>
  );
};

const BRANCH_PALETTE = {
  blue: {
    stroke: '#C8102E',
    pillBg: '#C8102E',
    softBg: '#FDF8F8',
    border: '#E9C6CC',
    text: '#C8102E',
  },
  orange: {
    stroke: '#B58026',
    pillBg: '#B58026',
    softBg: '#FDFBF5',
    border: '#E9D9B8',
    text: '#8D6117',
  },
  green: {
    stroke: '#15803D',
    pillBg: '#15803D',
    softBg: '#F6FBF8',
    border: '#C4E5D0',
    text: '#166534',
  },
};

export const IshikawaFishboneLayout: React.FC<{ slide: SlideData }> = ({ slide }) => {
  const ctx = useCanvasEditor();
  const canEdit = Boolean(ctx?.canEdit);
  const data = slide.ishikawa;
  const [viewMode, setViewMode] = useState<'enhanced' | 'original'>('enhanced');
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);

  if (!data) return null;

  const hasSideNotes = Boolean(data.sideNotes && data.sideNotes.length > 0);
  const lightboxItems: LightboxItem[] = data.originalImageUrl
    ? [
        {
          imageUrl: data.originalImageUrl,
          caption: data.caption,
          sourcePage: data.sourcePage,
          badge: 'Biểu đồ Xương cá',
        },
      ]
    : [];

  const ribSpineX = [345, 635, 925];
  const topOriginX = [235, 525, 815];
  const spineY = 205;
  const topY = 58;
  const botY = 352;
  const cardW = 214;

  return (
    <div className="min-h-full lg:h-full flex flex-col justify-between gap-2 min-h-0">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-1.5 border-b border-[#E9E2E3] stagger-1 shrink-0">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="w-5 h-[1.5px] bg-[#D9A441]" aria-hidden="true" />
            <EditableText
              as="p"
              styleKey="kicker"
              value={slide.kicker}
              onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
              className="text-[11px] lg:text-xs font-bold uppercase tracking-[0.1em] text-[#C8102E]"
            />
          </div>
          <EditableText
            as="h2"
            styleKey="title"
            value={slide.title}
            onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
            className="font-display font-bold text-xl lg:text-[25px] leading-[1.15] text-[#241D1E]"
          />
          {slide.subtitle && (
            <EditableText
              as="p"
              styleKey="subtitle"
              value={slide.subtitle}
              onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
              className="mt-0.5 text-xs lg:text-[13px] text-[#71676A] leading-snug"
            />
          )}
        </div>

        {data.originalImageUrl && (
          <div className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E9E2E3] p-1 shrink-0 self-start print:hidden">
            <button
              type="button"
              onClick={() => setViewMode('enhanced')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'enhanced'
                  ? 'bg-[#C8102E] text-white shadow-xs'
                  : 'text-[#71676A] hover:bg-[#F8F7F7]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Sơ đồ xương cá KIDO
            </button>
            <button
              type="button"
              onClick={() => setViewMode('original')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'original'
                  ? 'bg-[#241D1E] text-white shadow-xs'
                  : 'text-[#71676A] hover:bg-[#F8F7F7]'
              }`}
            >
              <FileImage className="w-3.5 h-3.5" />
              Sơ đồ gốc
            </button>
            <button
              type="button"
              onClick={() => setZoomIndex(0)}
              aria-label="Phóng to sơ đồ xương cá"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-[#8B1122] hover:bg-[#FCE8EC] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Expand className="w-3 h-3" />
              Phóng to
            </button>
          </div>
        )}
      </div>

      {/* Main Fishbone Stage */}
      <DraggableResizableBox
        blockId="ishikawa-stage"
        label="Biểu đồ xương cá Ishikawa"
        className="flex-1 min-h-0 flex flex-col stagger-2"
      >
        <div className="flex-1 min-h-0 rounded-xl bg-white border border-[#E9E2E3] shadow-[0_4px_18px_rgba(35,25,23,0.05)] overflow-hidden flex flex-col">
          {viewMode === 'original' && data.originalImageUrl ? (
            <div
              onClick={() => setZoomIndex(0)}
              className="relative flex-1 min-h-[200px] p-3 flex items-center justify-center bg-white cursor-zoom-in group"
            >
              <img
                src={data.originalImageUrl}
                alt={data.caption}
                draggable={false}
                className="max-w-full max-h-full w-auto h-auto object-contain select-none"
              />
              <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#241D1E]/80 text-white text-[11px] font-semibold opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <Expand className="w-3 h-3" />
                Phóng to sơ đồ gốc
              </span>
            </div>
          ) : (
            <div className="flex-1 min-h-0 p-2 sm:p-3 flex flex-col justify-center bg-[#F8F7F7]/55">
              {/* Desktop / Tablet Vector Ishikawa Fishbone SVG */}
              <div className="hidden sm:flex flex-1 min-h-0 items-center justify-center">
                <svg
                  viewBox="0 0 1240 410"
                  className={`w-full h-full ${hasSideNotes ? 'max-h-[275px] lg:max-h-[295px]' : 'max-h-[395px]'}`}
                  role="img"
                  aria-label={`${data.caption}: ${data.effectTitle}`}
                >
                  <defs>
                    <linearGradient
                      id="kidoSpineGrad"
                      gradientUnits="userSpaceOnUse"
                      x1="40"
                      y1={spineY}
                      x2="984"
                      y2={spineY}
                    >
                      <stop offset="0%" stopColor="#D9A441" />
                      <stop offset="50%" stopColor="#C8102E" />
                      <stop offset="100%" stopColor="#C8102E" />
                    </linearGradient>
                    <linearGradient id="kidoHeadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#C8102E" />
                      <stop offset="100%" stopColor="#5E0B17" />
                    </linearGradient>
                  </defs>

                  {/* Tail Fin */}
                  <polygon
                    points="18,184 48,205 18,226 32,205"
                    fill="#D9A441"
                    opacity="0.92"
                  />

                  {/* Central Horizontal Spine */}
                  <line
                    x1="40"
                    y1={spineY}
                    x2="984"
                    y2={spineY}
                    stroke="url(#kidoSpineGrad)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  {/* Spine Arrowhead */}
                  <polygon
                    points={`978,${spineY - 10} 1002,${spineY} 978,${spineY + 10}`}
                    fill="#C8102E"
                  />

                  {/* Top 3 Branches */}
                  {data.topBranches.slice(0, 3).map((branch, idx) => {
                    const pal = BRANCH_PALETTE[branch.accent];
                    const xStart = topOriginX[idx];
                    const xEnd = ribSpineX[idx];
                    const pillW = 192;
                    const pillX = xStart - pillW / 2;

                    return (
                      <g key={branch.category}>
                        <line
                          x1={xStart}
                          y1={topY}
                          x2={xEnd}
                          y2={spineY}
                          stroke={pal.stroke}
                          strokeWidth="2.8"
                          strokeLinecap="round"
                        />
                        <circle
                          cx={xEnd}
                          cy={spineY}
                          r="5"
                          fill="#FFFFFF"
                          stroke={pal.stroke}
                          strokeWidth="2.5"
                        />
                        <rect
                          x={pillX}
                          y={16}
                          width={pillW}
                          height={36}
                          rx="8"
                          fill={pal.pillBg}
                        />
                        <text
                          x={pillX + pillW / 2}
                          y={39}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontFamily="Be Vietnam Pro, sans-serif"
                          fontWeight="700"
                          fontSize="13"
                          letterSpacing="0.6"
                        >
                          {branch.category}
                        </text>

                        {branch.causes.slice(0, 2).map((cause, cIdx) => {
                          const t = cIdx === 0 ? 0.34 : 0.7;
                          const cx = xStart + (xEnd - xStart) * t;
                          const cy = topY + (spineY - topY) * t;
                          const twigLeftX = cx - 20;
                          const cardX = twigLeftX - cardW;
                          return (
                            <g key={`${branch.category}-${cIdx}`}>
                              <line
                                x1={twigLeftX}
                                y1={cy}
                                x2={cx}
                                y2={cy}
                                stroke={pal.stroke}
                                strokeWidth="1.8"
                              />
                              <circle cx={cx} cy={cy} r="3" fill={pal.stroke} />
                              <rect
                                x={cardX}
                                y={cy - 18}
                                width={cardW}
                                height={36}
                                rx="7"
                                fill={pal.softBg}
                                stroke={pal.border}
                                strokeWidth="1.2"
                              />
                              <text
                                x={cardX + 9}
                                y={cy + 4}
                                fill="#241D1E"
                                fontFamily="Be Vietnam Pro, sans-serif"
                                fontWeight="600"
                                fontSize="11.2"
                              >
                                {cause}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}

                  {/* Bottom 3 Branches */}
                  {data.bottomBranches.slice(0, 3).map((branch, idx) => {
                    const pal = BRANCH_PALETTE[branch.accent];
                    const xStart = topOriginX[idx];
                    const xEnd = ribSpineX[idx];
                    const pillW = 192;
                    const pillX = xStart - pillW / 2;

                    return (
                      <g key={branch.category}>
                        <line
                          x1={xStart}
                          y1={botY}
                          x2={xEnd}
                          y2={spineY}
                          stroke={pal.stroke}
                          strokeWidth="2.8"
                          strokeLinecap="round"
                        />
                        <rect
                          x={pillX}
                          y={358}
                          width={pillW}
                          height={36}
                          rx="8"
                          fill={pal.pillBg}
                        />
                        <text
                          x={pillX + pillW / 2}
                          y={381}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontFamily="Be Vietnam Pro, sans-serif"
                          fontWeight="700"
                          fontSize="13"
                          letterSpacing="0.6"
                        >
                          {branch.category}
                        </text>

                        {branch.causes.slice(0, 2).map((cause, cIdx) => {
                          const t = cIdx === 0 ? 0.34 : 0.7;
                          const cx = xEnd - (xEnd - xStart) * t;
                          const cy = spineY + (botY - spineY) * t;
                          const twigLeftX = cx - 20;
                          const cardX = twigLeftX - cardW;
                          return (
                            <g key={`${branch.category}-${cIdx}`}>
                              <line
                                x1={twigLeftX}
                                y1={cy}
                                x2={cx}
                                y2={cy}
                                stroke={pal.stroke}
                                strokeWidth="1.8"
                              />
                              <circle cx={cx} cy={cy} r="3" fill={pal.stroke} />
                              <rect
                                x={cardX}
                                y={cy - 18}
                                width={cardW}
                                height={36}
                                rx="7"
                                fill={pal.softBg}
                                stroke={pal.border}
                                strokeWidth="1.2"
                              />
                              <text
                                x={cardX + 9}
                                y={cy + 4}
                                fill="#241D1E"
                                fontFamily="Be Vietnam Pro, sans-serif"
                                fontWeight="600"
                                fontSize="11.2"
                              >
                                {cause}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}

                  {/* Fish Head: Effect Box */}
                  <rect
                    x="1006"
                    y="128"
                    width="220"
                    height="154"
                    rx="14"
                    fill="url(#kidoHeadGrad)"
                    stroke="#D9A441"
                    strokeWidth="2"
                  />
                  <rect x="1006" y="128" width="220" height="6" rx="3" fill="#D9A441" />
                  <text
                    x="1116"
                    y="164"
                    textAnchor="middle"
                    fill="#E8C680"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    fontSize="10.5"
                    letterSpacing="0.8"
                  >
                    VẤN ĐỀ PHÂN TÍCH
                  </text>
                  <text
                    x="1116"
                    y="198"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="Playfair Display, Georgia, serif"
                    fontWeight="700"
                    fontSize="21"
                  >
                    Sai lệch
                  </text>
                  <text
                    x="1116"
                    y="226"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="Playfair Display, Georgia, serif"
                    fontWeight="700"
                    fontSize="21"
                  >
                    khối lượng bánh
                  </text>
                  <text
                    x="1116"
                    y="258"
                    textAnchor="middle"
                    fill="#F3DFB4"
                    fontFamily="Be Vietnam Pro, sans-serif"
                    fontWeight="500"
                    fontSize="11.5"
                  >
                    {data.effectSubtitle ?? '6 nhóm giả thuyết (5M1E)'}
                  </text>
                </svg>
              </div>

              {/* Mobile Readable 6-Branch Ishikawa Cards */}
              <div className="sm:hidden flex flex-col gap-2.5">
                <div className="rounded-xl bg-[#C8102E] border border-[#D9A441] px-4 py-3 text-center text-white">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#E8C680]">
                    Vấn đề phân tích · Biểu đồ xương cá
                  </p>
                  <p className="font-display font-bold text-base mt-0.5">{data.effectTitle}</p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {[...data.topBranches, ...data.bottomBranches].map((branch) => {
                    const pal = BRANCH_PALETTE[branch.accent];
                    return (
                      <div
                        key={branch.category}
                        style={{ backgroundColor: pal.softBg, borderColor: pal.border }}
                        className="rounded-xl border p-3"
                      >
                        <p
                          style={{ color: pal.text }}
                          className="font-display font-bold text-xs tracking-wide uppercase"
                        >
                          {branch.category}
                        </p>
                        <ul className="mt-1 space-y-1 text-xs text-[#71676A]">
                          {branch.causes.map((c) => (
                            <li key={c}>• {c}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Caption & Optional Source Bar */}
          <div className="px-4 py-1.5 bg-[#F8F7F7] border-t border-[#E9E2E3] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <span className="text-[11.5px] font-semibold text-[#241D1E]">{data.caption}</span>
            {data.sourcePage.trim() && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white border border-[#E9E2E3] font-mono text-[10px] font-medium text-[#71676A]">
                {data.sourcePage}
              </span>
            )}
          </div>
        </div>
      </DraggableResizableBox>

      {/* Optional Compact Analytical Cards (Input Risks + Relative Loss Formula) */}
      {data.sideNotes && data.sideNotes.length > 0 && (
        <div
          className={`grid grid-cols-1 ${
            data.sideNotes.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
          } gap-2.5 shrink-0 stagger-3`}
        >
          {data.sideNotes.map((note, idx) => {
            const chrome = getExecutiveBoxChrome(slide.boxStyle, note.accent, 'insight-callout');
            const iconKey = pickSemanticIconForText(`${note.label} ${note.text}`);
            return (
              <DraggableResizableBox
                key={`${note.label}-${idx}`}
                blockId={`ishikawa-note-${idx}`}
                label={`Ghi chú phân tích ${idx + 1}`}
              >
                <div className={`h-full overflow-hidden flex flex-col ${chrome.containerClass}`}>
                  {chrome.showTopBar && (
                    <div className={`h-[2px] w-full shrink-0 ${ACCENT_TOP_BAR[note.accent]}`} />
                  )}
                  <div className="px-3.5 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${chrome.iconBadgeClass}`}
                        >
                          <ExecutiveIcon
                            iconKey={iconKey}
                            color={ACCENT_HEX[note.accent]}
                            size={12}
                          />
                        </span>
                        <EditableText
                          as="p"
                          styleKey={`ish-note-l-${idx}`}
                          value={note.label}
                          onCommit={(label) => {
                            const sideNotes = data.sideNotes!.map((n, i) =>
                              i === idx ? { ...n, label } : n
                            );
                            ctx?.onUpdateSlide({ ...slide, ishikawa: { ...data, sideNotes } });
                          }}
                          className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#C8102E] truncate"
                        />
                      </div>
                      {note.badge && (
                        <span className="px-2 py-0.5 rounded-md bg-[#FDFBF8] border border-[#E9E2E3] font-mono text-[10px] font-bold text-[#8B1122] shrink-0">
                          {note.badge}
                        </span>
                      )}
                    </div>
                    <EditableText
                      as="p"
                      styleKey={`ish-note-t-${idx}`}
                      value={note.text}
                      onCommit={(text) => {
                        const sideNotes = data.sideNotes!.map((n, i) =>
                          i === idx ? { ...n, text } : n
                        );
                        ctx?.onUpdateSlide({ ...slide, ishikawa: { ...data, sideNotes } });
                      }}
                      className="mt-1 text-[11.5px] lg:text-[12px] text-[#71676A] leading-snug tabular-nums"
                    />
                  </div>
                </div>
              </DraggableResizableBox>
            );
          })}
        </div>
      )}

      {/* Scientific Integrity Takeaway Bar */}
      <div className="rounded-xl bg-[#8B1122] border-t-2 border-t-[#D9A441] text-white px-4 py-2 text-[11.5px] lg:text-[12.5px] leading-snug stagger-3 shrink-0 flex items-center gap-2.5 shadow-sm">
        <span className="w-6 h-6 rounded-md bg-white/10 border border-[#D9A441]/40 flex items-center justify-center shrink-0">
          <ExecutiveIcon iconKey="risk-alert" color="#E8C680" size={14} />
        </span>
        <div>
          <span className="font-semibold text-[#E8C680] mr-1.5">Nguyên tắc kiểm chứng:</span>
          <EditableText
            as="span"
            styleKey="ishikawa-takeaway"
            value={data.takeaway}
            onCommit={(takeaway) =>
              ctx?.onUpdateSlide({ ...slide, ishikawa: { ...data, takeaway } })
            }
          />
        </div>
      </div>

      <DiagramLightbox
        items={lightboxItems}
        activeIndex={zoomIndex}
        canEdit={canEdit}
        onSelectIndex={setZoomIndex}
        onClose={() => setZoomIndex(null)}
      />
    </div>
  );
};
