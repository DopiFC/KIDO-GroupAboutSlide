import React from 'react';
import { FileText, Keyboard, X } from 'lucide-react';
import type { SlideData } from '../types/presentation';

interface SpeakerNotesDrawerProps {
  isOpen: boolean;
  slides: SlideData[];
  currentIndex: number;
  onClose: () => void;
}

export const SpeakerNotesDrawer: React.FC<SpeakerNotesDrawerProps> = ({
  isOpen,
  slides,
  currentIndex,
  onClose,
}) => {
  if (!isOpen) return null;

  const slide = slides[currentIndex];
  const nextSlide = slides[currentIndex + 1];

  return (
    <aside
      aria-label="Ghi chú diễn giả"
      className="fixed lg:static top-0 right-0 bottom-14 lg:inset-auto z-40 w-full max-w-md lg:w-[370px] lg:shrink-0 bg-[#F8F7F7] text-[#241D1E] border-l border-[#E9E2E3] shadow-2xl lg:shadow-none flex flex-col"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#E9E2E3] bg-white flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-[#C8102E]" />
          <div>
            <h2 className="font-display font-bold text-base text-[#241D1E]">
              Ghi chú Diễn giả (Phím S)
            </h2>
            <p className="text-xs font-mono text-[#71676A] tabular-nums">
              Slide {currentIndex + 1} / {slides.length} ·{' '}
              {slide.chapterNumber > 0 ? `Phần ${slide.chapterNumber}` : slide.chapterTitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng ghi chú diễn giả"
          className="p-2 rounded-lg text-[#71676A] hover:text-[#241D1E] hover:bg-[#F8F7F7] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
        {/* Talking Points */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C8102E] mb-3">
            Ý chính cần trình bày
          </h3>
          <ul className="space-y-3.5">
            {slide.speakerNotes.map((note, i) => (
              <li
                key={`${i}-${note}`}
                className="flex items-start gap-3 text-[15px] text-[#3A2E2B] leading-relaxed"
              >
                <span className="font-mono text-xs font-bold text-[#D9A441] mt-1 shrink-0 tabular-nums">
                  0{i + 1}.
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Next Slide Preview */}
        {nextSlide && (
          <div className="rounded-lg bg-white border border-[#E9E2E3] p-4">
            <p className="text-xs text-[#71676A] mb-1">Slide kế tiếp · #{currentIndex + 2}</p>
            <p className="font-display font-semibold text-sm text-[#241D1E] leading-snug">
              {nextSlide.title}
            </p>
          </div>
        )}

        {/* Shortcut Reference */}
        <div className="pt-4 border-t border-[#E9E2E3]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#71676A] mb-2.5">
            <Keyboard className="w-3.5 h-3.5" />
            <span>Phím tắt trình chiếu</span>
          </div>
          <div className="space-y-1.5 text-xs text-[#71676A] font-mono">
            <div className="flex justify-between gap-2">
              <span className="text-[#241D1E] font-semibold">← / → / Space</span>
              <span>Chuyển slide</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#241D1E] font-semibold">G</span>
              <span>Tổng quan {slides.length} slides</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#241D1E] font-semibold">S</span>
              <span>Bật / tắt Ghi chú</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#241D1E] font-semibold">F</span>
              <span>Toàn màn hình</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
