import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { SlideData } from '../types/presentation';
import type { CollaboratorPresenceRecord } from '../firebase/rbac';
import { CHAPTERS } from '../data/slidesData';

interface GridOverviewModalProps {
  isOpen: boolean;
  slides: SlideData[];
  currentIndex: number;
  peersBySlideId?: Record<number, CollaboratorPresenceRecord[]>;
  onSelectSlide: (index: number) => void;
  onClose: () => void;
}

const LAYOUT_LABELS: Record<SlideData['layout'], string> = {
  cover: 'Trang bìa',
  'section-divider': 'Mở chương',
  'big-kpi': 'KPI lớn',
  'split-image': 'Ảnh & Nội dung',
  'interactive-tabs': 'Tab tương tác',
  'process-timeline': 'Tiến trình',
  'data-chart': 'Biểu đồ động',
  'comparison-grid': 'So sánh',
  'ecosystem-matrix': 'Ma trận',
  'audience-quiz': 'Quiz khán giả',
  quote: 'Thông điệp',
  'bento-gallery': 'Bento đa ảnh',
  'photo-showcase': 'Bộ sưu tập ảnh',
  'diagram-showcase': 'Sơ đồ & Hình gốc',
  'ishikawa-fishbone': 'Biểu đồ xương cá',
  'closing-qa': 'Kết thúc Q&A',
  blank: 'Slide trắng',
};

export const GridOverviewModal: React.FC<GridOverviewModalProps> = ({
  isOpen,
  slides,
  currentIndex,
  peersBySlideId,
  onSelectSlide,
  onClose,
}) => {
  const [selectedChapter, setSelectedChapter] = useState<number | 'all'>('all');
  const [query, setQuery] = useState('');

  const filteredSlides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return slides
      .map((slide, idx) => ({ slide, idx }))
      .filter(({ slide }) => {
        if (selectedChapter !== 'all' && slide.chapterNumber !== selectedChapter) {
          return false;
        }
        if (!q) return true;
        return (
          slide.title.toLowerCase().includes(q) ||
          slide.kicker.toLowerCase().includes(q) ||
          String(slide.id).includes(q)
        );
      });
  }, [slides, selectedChapter, query]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Tổng quan ${slides.length} slides trình chiếu`}
      className="fixed inset-0 z-50 bg-[#F8F7F7]/97 backdrop-blur-sm flex flex-col"
    >
      {/* Modal Header */}
      <div className="px-6 lg:px-10 py-4 border-b border-[#E9E2E3] bg-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl text-[#241D1E]">
            Tổng quan {slides.length} Slides · Quản trị Chất lượng Chuỗi cung ứng KIDO
          </h2>
          <p className="text-xs text-[#71676A] mt-0.5">
            Chọn bất kỳ slide nào để chuyển nhanh · Nhấn Esc hoặc G để đóng
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#786862] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tiêu đề hoặc số slide..."
              aria-label="Tìm kiếm slide"
              className="pl-9 pr-3 py-2 rounded-lg bg-[#F8F7F7] border border-[#E9E2E3] text-sm text-[#241D1E] placeholder:text-[#786862] focus:outline-none focus:ring-2 focus:ring-[#C8102E] w-56"
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tổng quan slide"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F8F7F7] hover:bg-[#FCE8EC] hover:text-[#C8102E] text-[#241D1E] border border-[#E9E2E3] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4" />
            Đóng
          </button>
        </div>
      </div>

      {/* Chapter Filter Bar */}
      <div className="px-6 lg:px-10 py-3 border-b border-[#E9E2E3] bg-[#F8F7F7] flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setSelectedChapter('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            selectedChapter === 'all'
              ? 'bg-[#C8102E] text-white shadow-xs'
              : 'bg-white border border-[#E9E2E3] text-[#71676A] hover:bg-[#FCE8EC] hover:text-[#C8102E]'
          }`}
        >
          Tất cả ({slides.length})
        </button>
        {CHAPTERS.map((ch) => {
          const count = slides.filter((s) => s.chapterNumber === ch.number).length;
          return (
            <button
              key={ch.number}
              type="button"
              onClick={() => setSelectedChapter(ch.number)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedChapter === ch.number
                  ? 'bg-[#241D1E] text-white shadow-xs'
                  : 'bg-white border border-[#E9E2E3] text-[#71676A] hover:bg-[#FCE8EC] hover:text-[#C8102E]'
              }`}
            >
              {ch.shortTitle} ({count})
            </button>
          );
        })}
      </div>

      {/* Slide Grid */}
      <div className="flex-1 overflow-y-auto px-6 lg:px-10 py-6">
        {filteredSlides.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-[#71676A] text-sm">
            <p>Không tìm thấy slide phù hợp với từ khóa “{query}”.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredSlides.map(({ slide, idx }) => {
              const isCurrent = idx === currentIndex;
              const isDark = slide.theme === 'dark';
              const slidePeers = peersBySlideId?.[slide.id] ?? [];
              const leadPeer = slidePeers[0];

              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    onSelectSlide(idx);
                    onClose();
                  }}
                  aria-label={`Chuyển tới Slide ${idx + 1}: ${slide.title}`}
                  style={
                    leadPeer && !isCurrent
                      ? { borderColor: leadPeer.accentColor }
                      : undefined
                  }
                  className={`group text-left rounded-lg overflow-hidden border transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[146px] p-4 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
                    isDark
                      ? 'bg-[#C8102E] text-white'
                      : slide.theme === 'muted'
                        ? 'bg-[#F8F7F7] text-[#241D1E]'
                        : 'bg-white text-[#241D1E]'
                  } ${
                    isCurrent
                      ? 'border-[#C8102E] ring-2 ring-[#C8102E]/25'
                      : isDark
                        ? 'border-[#680B18] hover:border-[#D9A441]'
                        : 'border-[#E9E2E3] hover:border-[#D9A441]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${
                        isCurrent
                          ? isDark
                            ? 'text-[#E8C680]'
                            : 'text-[#C8102E]'
                          : isDark
                            ? 'text-[#E8C680]'
                            : 'text-[#C8102E]'
                      }`}
                    >
                      Slide {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isDark ? 'text-white/70' : 'text-[#71676A]'
                      }`}
                    >
                      {LAYOUT_LABELS[slide.layout]}
                    </span>
                  </div>

                  <p
                    className={`font-display font-bold text-sm leading-snug line-clamp-3 ${
                      isDark ? 'text-white' : 'text-[#241D1E]'
                    }`}
                  >
                    {slide.title}
                  </p>

                  {slidePeers.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {slidePeers.slice(0, 2).map((peer) => (
                        <span
                          key={peer.uid}
                          style={{ backgroundColor: peer.accentColor }}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold text-white max-w-full truncate"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shrink-0" />
                          <span className="truncate">
                            {peer.displayName}
                            {peer.activeLabel ? ` · ${peer.activeLabel}` : peer.isEditing ? ' · Đang sửa' : ''}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div
                    className={`mt-3 pt-2 border-t flex items-center justify-between text-[11px] font-medium ${
                      isDark
                        ? 'border-white/15 text-white/65'
                        : 'border-[#E9E2E3] text-[#71676A]'
                    }`}
                  >
                    <span className="truncate">
                      {slide.chapterNumber > 0 ? `Phần ${slide.chapterNumber}` : 'Mở đầu'}
                    </span>
                    <span className="font-mono text-[10px] opacity-85 shrink-0">
                      {slide.theme === 'dark' ? 'Bìa / Chương' : 'Nội dung'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
