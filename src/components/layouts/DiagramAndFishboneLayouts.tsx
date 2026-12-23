import React, { useEffect, useState } from 'react';
import { Expand, FileImage, GitBranch, X } from 'lucide-react';
import type { SlideData } from '../../types/presentation';
import { ACCENT_HEX, getExecutiveBoxChrome } from '../BoxStyleHelpers';
import { DraggableResizableBox, EditableText, useCanvasEditor } from '../CanvasEditorContext';
import { ExecutiveIcon, pickSemanticIconForText } from '../ExecutiveIcons';

interface LightboxItem {
  imageUrl: string;
  caption: string;
  sourcePage: string;
}

const ACCENT_TOP_BAR = {
  blue: 'bg-[#C8102E]',
  orange: 'bg-[#D99B26]',
  green: 'bg-[#15803D]',
};

const DiagramLightbox: React.FC<{
  item: LightboxItem | null;
  canEdit: boolean;
  onClose: () => void;
}> = ({ item, canEdit, onClose }) => {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Phóng to sơ đồ: ${item.caption}`}
      onClick={onClose}
      onContextMenu={(e) => {
        if (!canEdit) e.preventDefault();
      }}
      className="fixed inset-0 z-[120] bg-[#1C110C]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-[94vw] max-h-[92vh] w-full flex flex-col rounded-2xl bg-white border border-[#E8E1D9] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3 bg-[#FFFDF9] border-b border-[#E8E1D9] shrink-0">
          <div className="min-w-0">
            <p className="font-display font-bold text-sm sm:text-base text-[#1E293B] truncate">
              {item.caption}
            </p>
            <p className="text-xs text-[#5C3A21] font-medium mt-0.5">{item.sourcePage}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng khung phóng to"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
            Đóng
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-auto bg-white p-4 sm:p-6 flex items-center justify-center">
          <img
            src={item.imageUrl}
            alt={item.caption}
            draggable={false}
            className="max-w-full max-h-[76vh] w-auto h-auto object-contain select-none"
          />
        </div>
      </div>
    </div>
  );
};

export const DiagramShowcaseLayout: React.FC<{ slide: SlideData }> = ({ slide }) => {
  const ctx = useCanvasEditor();
  const canEdit = Boolean(ctx?.canEdit);
  const diagram = slide.diagram;
  const [zoomItem, setZoomItem] = useState<LightboxItem | null>(null);

  if (!diagram) return null;

  const mode =
    diagram.layoutMode ??
    (diagram.items.length >= 3 ? 'triple' : diagram.items.length === 2 ? 'dual' : 'wide');

  const renderDiagramCard = (
    item: NonNullable<SlideData['diagram']>['items'][number],
    idx: number,
    extraClass = ''
  ) => (
    <DraggableResizableBox
      key={item.id}
      blockId={`diagram-img-${idx}`}
      label={`Sơ đồ ${idx + 1}`}
      className={`h-full min-h-0 flex flex-col ${extraClass}`}
    >
      <figure className="h-full min-h-0 flex flex-col rounded-2xl bg-white border border-[#E8E1D9] shadow-[0_3px_14px_rgba(92,58,33,0.06)] overflow-hidden">
        <div
          onClick={() => {
            if (!ctx?.isEditMode) {
              setZoomItem({
                imageUrl: item.imageUrl,
                caption: item.caption,
                sourcePage: item.sourcePage,
              });
            }
          }}
          className={`relative flex-1 min-h-[160px] bg-white p-2 sm:p-3 flex items-center justify-center overflow-hidden group ${
            !ctx?.isEditMode ? 'cursor-zoom-in' : ''
          }`}
        >
          {item.badge && (
            <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#C8102E] text-white text-[11px] font-bold shadow-xs">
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
              setZoomItem({
                imageUrl: item.imageUrl,
                caption: item.caption,
                sourcePage: item.sourcePage,
              });
            }}
            aria-label={`Phóng to ${item.caption}`}
            className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2A1810]/80 hover:bg-[#C8102E] text-white text-[11px] font-semibold shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer print:hidden"
          >
            <Expand className="w-3 h-3" />
            Phóng to
          </button>
        </div>

        <figcaption className="px-3.5 py-2 bg-[#FFFDF9] border-t border-[#E8E1D9] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <EditableText
            as="span"
            styleKey={`diag-cap-${idx}`}
            value={item.caption}
            onCommit={(caption) => {
              const items = diagram.items.map((it, i) => (i === idx ? { ...it, caption } : it));
              ctx?.onUpdateSlide({ ...slide, diagram: { ...diagram, items } });
            }}
            className="text-[11.5px] sm:text-xs font-semibold text-[#1E293B] leading-snug"
          />
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FAF6F0] border border-[#E8E1D9] font-mono text-[10.5px] font-semibold text-[#5C3A21] shrink-0">
            {item.sourcePage}
          </span>
        </figcaption>
      </figure>
    </DraggableResizableBox>
  );

  const renderHighlights = (orientation: 'row' | 'col') => {
    if (!diagram.highlights.length) return null;
    const colsClass =
      orientation === 'col'
        ? 'flex flex-col gap-2.5 h-full justify-between'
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
              <div className={`h-full overflow-hidden flex flex-col justify-center ${chrome.containerClass}`}>
                {chrome.showTopBar && (
                  <div className={`h-1 w-full shrink-0 ${ACCENT_TOP_BAR[hl.accent]}`} />
                )}
                <div className="px-3.5 py-2">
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
                      className="text-[11.5px] font-bold uppercase tracking-wide text-[#5C3A21]"
                    />
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${chrome.iconBadgeClass}`}>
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
                    className="mt-1 text-[12px] lg:text-[12.5px] text-slate-700 leading-snug tabular-nums"
                  />
                </div>
              </div>
            </DraggableResizableBox>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-full lg:h-full flex flex-col justify-between gap-2.5 min-h-0">
      {/* Header */}
      <div className="stagger-1 shrink-0">
        <EditableText
          as="p"
          styleKey="kicker"
          value={slide.kicker}
          onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
          className="text-xs lg:text-sm font-semibold text-[#C8102E] mb-0.5"
        />
        <EditableText
          as="h2"
          styleKey="title"
          value={slide.title}
          onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
          className="font-display font-extrabold text-xl lg:text-[27px] leading-[1.16] text-[#1E293B]"
        />
        {slide.subtitle && (
          <EditableText
            as="p"
            styleKey="subtitle"
            value={slide.subtitle}
            onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
            className="mt-0.5 text-xs lg:text-[14px] text-[#475569] leading-snug"
          />
        )}
      </div>

      {/* Main Visual Area */}
      {mode === 'split' && diagram.items[0] ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch stagger-2">
          <div className="lg:col-span-8 min-h-[260px] lg:min-h-0">
            {renderDiagramCard(diagram.items[0], 0)}
          </div>
          <div className="lg:col-span-4 min-h-0">{renderHighlights('col')}</div>
        </div>
      ) : (
        <>
          <div
            className={`flex-1 min-h-[240px] lg:min-h-0 grid gap-3 stagger-2 ${
              mode === 'triple'
                ? 'grid-cols-1 md:grid-cols-3'
                : mode === 'dual'
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1'
            }`}
          >
            {diagram.items.map((item, idx) => renderDiagramCard(item, idx))}
          </div>
          {renderHighlights('row')}
        </>
      )}

      {diagram.footerNote && (
        <div className="rounded-xl bg-[#5C3A21] border-l-4 border-l-[#D99B26] text-white px-3.5 py-2 text-[11.5px] lg:text-[12.5px] leading-snug shrink-0">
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

      <DiagramLightbox item={zoomItem} canEdit={canEdit} onClose={() => setZoomItem(null)} />
    </div>
  );
};

const BRANCH_PALETTE = {
  blue: {
    stroke: '#C8102E',
    pillBg: '#C8102E',
    softBg: '#FEF2F2',
    border: '#FECACA',
    text: '#991B1B',
  },
  orange: {
    stroke: '#B87D14',
    pillBg: '#B87D14',
    softBg: '#FFFBEB',
    border: '#FDE68A',
    text: '#92400E',
  },
  green: {
    stroke: '#15803D',
    pillBg: '#15803D',
    softBg: '#F0FDF4',
    border: '#BBF7D0',
    text: '#166534',
  },
};

export const IshikawaFishboneLayout: React.FC<{ slide: SlideData }> = ({ slide }) => {
  const ctx = useCanvasEditor();
  const canEdit = Boolean(ctx?.canEdit);
  const data = slide.ishikawa;
  const [viewMode, setViewMode] = useState<'enhanced' | 'original'>('enhanced');
  const [zoomItem, setZoomItem] = useState<LightboxItem | null>(null);

  if (!data) return null;

  // Rib anchor coordinates along central spine y = 205 (viewBox 0 0 1240 410)
  const ribSpineX = [345, 635, 925];
  const topOriginX = [235, 525, 815];
  const spineY = 205;
  const topY = 58;
  const botY = 352;
  const cardW = 214;

  return (
    <div className="min-h-full lg:h-full flex flex-col justify-between gap-2.5 min-h-0">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 stagger-1 shrink-0">
        <div className="min-w-0 flex-1">
          <EditableText
            as="p"
            styleKey="kicker"
            value={slide.kicker}
            onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
            className="text-xs lg:text-sm font-semibold text-[#C8102E] mb-0.5"
          />
          <EditableText
            as="h2"
            styleKey="title"
            value={slide.title}
            onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
            className="font-display font-extrabold text-xl lg:text-[27px] leading-[1.15] text-[#1E293B]"
          />
          {slide.subtitle && (
            <EditableText
              as="p"
              styleKey="subtitle"
              value={slide.subtitle}
              onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
              className="mt-0.5 text-xs lg:text-[13.5px] text-[#475569] leading-snug"
            />
          )}
        </div>

        {data.originalImageUrl && (
          <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF6F0] border border-[#E8E1D9] p-1 shrink-0 self-start print:hidden">
            <button
              type="button"
              onClick={() => setViewMode('enhanced')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                viewMode === 'enhanced'
                  ? 'bg-[#C8102E] text-white shadow-xs'
                  : 'text-[#5C3A21] hover:bg-white'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Sơ đồ xương cá KIDO
            </button>
            <button
              type="button"
              onClick={() => setViewMode('original')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                viewMode === 'original'
                  ? 'bg-[#5C3A21] text-white shadow-xs'
                  : 'text-[#5C3A21] hover:bg-white'
              }`}
            >
              <FileImage className="w-3.5 h-3.5" />
              Hình gốc PDF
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
        <div className="flex-1 min-h-0 rounded-2xl bg-white border border-[#E8E1D9] shadow-[0_4px_18px_rgba(92,58,33,0.06)] overflow-hidden flex flex-col">
          {viewMode === 'original' && data.originalImageUrl ? (
            <div
              onClick={() =>
                setZoomItem({
                  imageUrl: data.originalImageUrl!,
                  caption: data.caption,
                  sourcePage: data.sourcePage,
                })
              }
              className="relative flex-1 min-h-[240px] p-4 flex items-center justify-center bg-white cursor-zoom-in group"
            >
              <img
                src={data.originalImageUrl}
                alt={data.caption}
                draggable={false}
                className="max-w-full max-h-full w-auto h-auto object-contain select-none"
              />
              <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2A1810]/80 text-white text-[11px] font-semibold opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <Expand className="w-3 h-3" />
                Phóng to hình gốc
              </span>
            </div>
          ) : (
            <div className="flex-1 min-h-0 p-3 sm:p-4 flex flex-col justify-center bg-gradient-to-br from-white via-[#FFFDF9] to-[#FAF6F0]/60">
              {/* Desktop / Tablet Vector Ishikawa Fishbone SVG */}
              <div className="hidden sm:flex flex-1 min-h-0 items-center justify-center">
                <svg
                  viewBox="0 0 1240 410"
                  className="w-full h-full max-h-[395px]"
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
                      <stop offset="0%" stopColor="#5C3A21" />
                      <stop offset="55%" stopColor="#C8102E" />
                      <stop offset="100%" stopColor="#A60D26" />
                    </linearGradient>
                    <linearGradient id="kidoHeadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#2A1810" />
                      <stop offset="100%" stopColor="#5C3A21" />
                    </linearGradient>
                  </defs>

                  {/* Tail Fin */}
                  <polygon
                    points="18,184 48,205 18,226 32,205"
                    fill="#D99B26"
                    opacity="0.9"
                  />

                  {/* Central Horizontal Spine */}
                  <line
                    x1="40"
                    y1={spineY}
                    x2="984"
                    y2={spineY}
                    stroke="url(#kidoSpineGrad)"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  {/* Spine Arrowhead */}
                  <polygon
                    points={`978,${spineY - 10} 1002,${spineY} 978,${spineY + 10}`}
                    fill="#C8102E"
                  />

                  {/* Top 3 Branches (Nguyên liệu, Thiết bị, Phương pháp) */}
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
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                        <circle
                          cx={xEnd}
                          cy={spineY}
                          r="5"
                          fill="#FFFFFF"
                          stroke={pal.stroke}
                          strokeWidth="2.8"
                        />
                        <rect
                          x={pillX}
                          y={16}
                          width={pillW}
                          height={36}
                          rx="10"
                          fill={pal.pillBg}
                        />
                        <text
                          x={pillX + pillW / 2}
                          y={39}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontFamily="Plus Jakarta Sans, Be Vietnam Pro, sans-serif"
                          fontWeight="800"
                          fontSize="13.5"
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
                                strokeWidth="2"
                              />
                              <circle cx={cx} cy={cy} r="3" fill={pal.stroke} />
                              <rect
                                x={cardX}
                                y={cy - 18}
                                width={cardW}
                                height={36}
                                rx="8"
                                fill={pal.softBg}
                                stroke={pal.border}
                                strokeWidth="1.4"
                              />
                              <text
                                x={cardX + 11}
                                y={cy + 4.5}
                                fill="#1E293B"
                                fontFamily="Be Vietnam Pro, sans-serif"
                                fontWeight="600"
                                fontSize="12.5"
                              >
                                {cause}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}

                  {/* Bottom 3 Branches (Con người, Đo lường, Môi trường) */}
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
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                        <rect
                          x={pillX}
                          y={358}
                          width={pillW}
                          height={36}
                          rx="10"
                          fill={pal.pillBg}
                        />
                        <text
                          x={pillX + pillW / 2}
                          y={381}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontFamily="Plus Jakarta Sans, Be Vietnam Pro, sans-serif"
                          fontWeight="800"
                          fontSize="13.5"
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
                                strokeWidth="2"
                              />
                              <circle cx={cx} cy={cy} r="3" fill={pal.stroke} />
                              <rect
                                x={cardX}
                                y={cy - 18}
                                width={cardW}
                                height={36}
                                rx="8"
                                fill={pal.softBg}
                                stroke={pal.border}
                                strokeWidth="1.4"
                              />
                              <text
                                x={cardX + 11}
                                y={cy + 4.5}
                                fill="#1E293B"
                                fontFamily="Be Vietnam Pro, sans-serif"
                                fontWeight="600"
                                fontSize="12.5"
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
                    rx="16"
                    fill="url(#kidoHeadGrad)"
                    stroke="#C8102E"
                    strokeWidth="3"
                  />
                  <rect x="1006" y="128" width="220" height="10" rx="5" fill="#D99B26" />
                  <text
                    x="1116"
                    y="164"
                    textAnchor="middle"
                    fill="#FCD34D"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    fontSize="11"
                    letterSpacing="0.8"
                  >
                    VẤN ĐỀ PHÂN TÍCH
                  </text>
                  <text
                    x="1116"
                    y="198"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="Plus Jakarta Sans, Be Vietnam Pro, sans-serif"
                    fontWeight="800"
                    fontSize="20"
                  >
                    Sai lệch
                  </text>
                  <text
                    x="1116"
                    y="226"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="Plus Jakarta Sans, Be Vietnam Pro, sans-serif"
                    fontWeight="800"
                    fontSize="20"
                  >
                    khối lượng bánh
                  </text>
                  <text
                    x="1116"
                    y="258"
                    textAnchor="middle"
                    fill="#FDE68A"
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
                <div className="rounded-xl bg-[#2A1810] border-2 border-[#C8102E] px-4 py-3 text-center text-white">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#FCD34D]">
                    Vấn đề phân tích · Biểu đồ xương cá
                  </p>
                  <p className="font-display font-extrabold text-base mt-0.5">{data.effectTitle}</p>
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
                          className="font-display font-extrabold text-xs tracking-wide uppercase"
                        >
                          {branch.category}
                        </p>
                        <ul className="mt-1 space-y-1 text-xs text-slate-700">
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

          {/* Caption & Source Page Bar */}
          <div className="px-4 py-2 bg-[#FFFDF9] border-t border-[#E8E1D9] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <span className="text-xs font-semibold text-[#1E293B]">{data.caption}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FAF6F0] border border-[#E8E1D9] font-mono text-[10.5px] font-semibold text-[#5C3A21]">
              {data.sourcePage}
            </span>
          </div>
        </div>
      </DraggableResizableBox>

      {/* Scientific Integrity Takeaway Bar */}
      <div className="rounded-2xl bg-[#5C3A21] border-l-4 border-l-[#D99B26] text-white px-4 py-2.5 text-xs lg:text-[13.5px] leading-snug stagger-3 shrink-0 flex items-center gap-2.5 shadow-sm">
        <span className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center shrink-0">
          <ExecutiveIcon iconKey="risk-alert" color="#FCD34D" size={15} />
        </span>
        <div>
          <span className="font-semibold text-[#FCD34D] mr-1.5">Nguyên tắc kiểm chứng:</span>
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

      <DiagramLightbox item={zoomItem} canEdit={canEdit} onClose={() => setZoomItem(null)} />
    </div>
  );
};
