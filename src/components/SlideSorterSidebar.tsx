import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  FilePlus2,
  GripVertical,
  Image as ImageIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import type { SlideData, SlideLayout } from '../types/presentation';
import type { CollaboratorPresenceRecord } from '../firebase/rbac';
import { getSlideVisualImages } from '../data/assets';

interface SlideSorterSidebarProps {
  slides: SlideData[];
  currentIndex: number;
  peersBySlideId?: Record<number, CollaboratorPresenceRecord[]>;
  onSelectSlide: (index: number) => void;
  onReorderSlides: (fromIndex: number, toIndex: number) => void;
  onAddSlideAfter: (index: number) => void;
  onAddBlankSlideAfter: (index: number) => void;
  onDuplicateSlide: (index: number) => void;
  onDeleteSlide: (index: number) => void;
}

const LAYOUT_SHORT_LABELS: Record<SlideLayout, string> = {
  cover: 'Trang bìa',
  'section-divider': 'Mở chương',
  'big-kpi': 'KPI + Ảnh',
  'split-image': 'Ảnh – Chữ',
  'interactive-tabs': 'Tab + Ảnh',
  'process-timeline': 'Timeline',
  'data-chart': 'Biểu đồ',
  'comparison-grid': 'So sánh',
  'ecosystem-matrix': 'Bảng ma trận',
  'audience-quiz': 'Quiz',
  quote: 'Trích dẫn',
  'bento-gallery': 'Bento Ảnh',
  'photo-showcase': '4 Ảnh',
  'diagram-showcase': 'Sơ đồ gốc',
  'ishikawa-fishbone': 'Xương cá',
  'closing-qa': 'Tổng kết',
  blank: 'Slide trắng',
};

export const SlideSorterSidebar: React.FC<SlideSorterSidebarProps> = ({
  slides,
  currentIndex,
  peersBySlideId,
  onSelectSlide,
  onReorderSlides,
  onAddSlideAfter,
  onAddBlankSlideAfter,
  onDuplicateSlide,
  onDeleteSlide,
}) => {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const activeCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeCardRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [currentIndex]);

  return (
    <aside
      aria-label="Danh sách và sắp xếp thứ tự slide"
      data-testid="slide-sorter-sidebar"
      className="w-[236px] shrink-0 bg-white border-r border-[#E9E2E3] flex flex-col h-full overflow-hidden"
    >
      {/* Sidebar Header */}
      <div className="px-3 py-2.5 border-b border-[#E9E2E3] bg-[#F8F7F7] space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#241D1E]">Danh sách Slide</p>
            <p className="text-[11px] font-mono text-[#71676A] tabular-nums">
              {slides.length} slides · Kéo để sắp xếp
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            data-testid="add-slide-btn"
            onClick={() => onAddSlideAfter(currentIndex)}
            className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-[#C8102E] hover:bg-[#680B18] text-white text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Slide mẫu</span>
          </button>
          <button
            type="button"
            data-testid="add-blank-slide-btn"
            onClick={() => onAddBlankSlideAfter(currentIndex)}
            title="Tạo slide trắng tự do để tự thêm bảng, biểu đồ, ảnh..."
            className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-white hover:bg-[#D9A441] text-[#241D1E] hover:text-white border border-[#D9A441]/50 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5 text-[#D9A441]" />
            <span>Slide trắng</span>
          </button>
        </div>
      </div>

      {/* Scrollable Slide Thumbnails */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {slides.map((s, idx) => {
          const isActive = idx === currentIndex;
          const isDark = s.theme === 'dark';
          const isDropTarget = dropTargetIndex === idx && dragIndex !== null && dragIndex !== idx;
          const imageCount = getSlideVisualImages(s).length;
          const slidePeers = peersBySlideId?.[s.id] ?? [];
          const leadPeer = slidePeers[0];

          return (
            <div
              key={`${s.id}-${idx}`}
              ref={isActive ? activeCardRef : undefined}
              draggable
              data-testid={`sidebar-slide-item-${idx}`}
              style={
                leadPeer && !isActive && !isDropTarget
                  ? { borderColor: leadPeer.accentColor }
                  : undefined
              }
              onDragStart={(e) => {
                setDragIndex(idx);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', String(idx));
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dropTargetIndex !== idx) setDropTargetIndex(idx);
              }}
              onDragLeave={() => {
                if (dropTargetIndex === idx) setDropTargetIndex(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const from = dragIndex ?? Number.parseInt(e.dataTransfer.getData('text/plain'), 10);
                if (!Number.isNaN(from) && from !== idx) {
                  onReorderSlides(from, idx);
                }
                setDragIndex(null);
                setDropTargetIndex(null);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setDropTargetIndex(null);
              }}
              className={`group rounded-lg border transition-all select-none ${
                isDropTarget
                  ? 'border-[#D9A441] ring-2 ring-[#D9A441]/35'
                  : isActive
                    ? 'border-[#C8102E] bg-[#C8102E]/[0.04] ring-1 ring-[#C8102E]/25'
                    : 'border-[#E9E2E3] bg-white hover:border-[#D9A441]/70'
              } ${dragIndex === idx ? 'opacity-50' : 'opacity-100'}`}
            >
              {/* Clickable Mini Slide Preview */}
              <button
                type="button"
                onClick={() => onSelectSlide(idx)}
                className="w-full text-left p-2 cursor-pointer"
              >
                <div className="flex items-start gap-2">
                  <div className="flex flex-col items-center gap-1 pt-0.5 shrink-0 text-[#786862]">
                    <GripVertical className="w-3.5 h-3.5 cursor-grab" />
                    <span
                      className={`font-mono text-[11px] font-bold tabular-nums ${
                        isActive ? 'text-[#C8102E]' : 'text-[#71676A]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Mini 16:9 visual card preview */}
                  <div
                    className={`flex-1 min-w-0 rounded-md border overflow-hidden ${
                      isDark
                        ? 'bg-[#C8102E] border-[#680B18] text-white'
                        : s.theme === 'muted'
                          ? 'bg-[#F8F7F7] border-[#E9E2E3] text-[#241D1E]'
                          : 'bg-white border-[#E9E2E3] text-[#241D1E]'
                    }`}
                  >
                    <div
                      className="h-0.5 w-full"
                      style={{
                        background:
                          s.chapterNumber % 3 === 1
                            ? '#C8102E'
                            : s.chapterNumber % 3 === 2
                              ? '#D9A441'
                              : '#C8102E',
                      }}
                    />
                    <div className="p-2">
                      <p
                        className={`text-[11px] font-bold leading-snug line-clamp-2 ${
                          isDark ? 'text-white' : 'text-[#241D1E]'
                        }`}
                      >
                        {s.title}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px]">
                        <span
                          className={`font-semibold truncate ${
                            isDark ? 'text-[#E8C680]' : 'text-[#C8102E]'
                          }`}
                        >
                          {LAYOUT_SHORT_LABELS[s.layout]}
                        </span>
                        {imageCount > 0 && (
                          <span
                            className={`inline-flex items-center gap-0.5 font-mono shrink-0 ${
                              isDark ? 'text-white/65' : 'text-[#786862]'
                            }`}
                          >
                            <ImageIcon className="w-2.5 h-2.5" />
                            {imageCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Collaborators on this Slide (Canva-style slide card presence badge) */}
                {slidePeers.length > 0 && (
                  <div
                    data-testid={`sidebar-slide-peers-${s.id}`}
                    className="mt-1.5 pl-5 flex flex-wrap items-center gap-1"
                  >
                    {slidePeers.slice(0, 2).map((peer) => (
                      <span
                        key={peer.uid}
                        title={`${peer.displayName} · ${peer.activeLabel || (peer.isEditing ? 'Đang chỉnh sửa' : 'Đang xem')}`}
                        style={{
                          backgroundColor: `${peer.accentColor}16`,
                          borderColor: `${peer.accentColor}55`,
                          color: peer.accentColor,
                        }}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold max-w-full truncate"
                      >
                        <span
                          style={{ backgroundColor: peer.accentColor }}
                          className="w-1.5 h-1.5 rounded-full shrink-0 animate-pulse"
                        />
                        <span className="truncate">
                          {peer.displayName}
                          {peer.activeLabel ? ` · ${peer.activeLabel}` : peer.isEditing ? ' · Đang sửa' : ''}
                        </span>
                      </span>
                    ))}
                    {slidePeers.length > 2 && (
                      <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                        +{slidePeers.length - 2}
                      </span>
                    )}
                  </div>
                )}
              </button>

              {/* Quick Row Actions (Move Up/Down, Duplicate, Delete) */}
              <div className="px-2 pb-1.5 flex items-center justify-end gap-1 border-t border-slate-100 pt-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onReorderSlides(idx, idx - 1)}
                  title="Đưa lên trên"
                  aria-label={`Đưa slide ${idx + 1} lên trên`}
                  className="p-1 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === slides.length - 1}
                  onClick={() => onReorderSlides(idx, idx + 1)}
                  title="Đưa xuống dưới"
                  aria-label={`Đưa slide ${idx + 1} xuống dưới`}
                  className="p-1 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  data-testid={`duplicate-slide-btn-${idx}`}
                  onClick={() => onDuplicateSlide(idx)}
                  title="Nhân bản slide này"
                  aria-label={`Nhân bản slide ${idx + 1}`}
                  className="p-1 rounded hover:bg-[#C8102E]/10 text-slate-500 hover:text-[#C8102E] cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  data-testid={`delete-slide-btn-${idx}`}
                  disabled={slides.length <= 1}
                  onClick={() => onDeleteSlide(idx)}
                  title="Xóa slide này"
                  aria-label={`Xóa slide ${idx + 1}`}
                  className="p-1 rounded hover:bg-red-50 text-slate-500 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
