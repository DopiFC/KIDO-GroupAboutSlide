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
      className="fixed lg:static top-0 right-0 bottom-14 lg:inset-auto z-40 w-full max-w-md lg:w-[370px] lg:shrink-0 bg-[#FFFDF9] text-[#1E293B] border-l border-[#E8E1D9] shadow-2xl lg:shadow-none flex flex-col"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#E8E1D9] bg-white flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-[#C8102E]" />
          <div>
            <h2 className="font-display font-bold text-base text-[#1E293B]">
              Ghi chú Diễn giả (Phím S)
            </h2>
            <p className="text-xs font-mono text-slate-500 tabular-nums">
              Slide {currentIndex + 1} / {slides.length} ·{' '}
              {slide.chapterNumber > 0 ? `Phần ${slide.chapterNumber}` : slide.chapterTitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng ghi chú diễn giả"
          className="p-2 rounded-lg text-slate-500 hover:text-[#1E293B] hover:bg-[#FAF6F0] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
        {/* Talking Points */}
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-[#C8102E] mb-3">
            Ý chính cần trình bày
          </h3>
          <ul className="space-y-3.5">
            {slide.speakerNotes.map((note, i) => (
              <li
                key={`${i}-${note}`}
                className="flex items-start gap-3 text-[15px] text-slate-700 leading-relaxed"
              >
                <span className="font-mono text-xs font-bold text-[#D99B26] mt-1 shrink-0 tabular-nums">
                  0{i + 1}.
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Next Slide Preview */}
        {nextSlide && (
          <div className="rounded-xl bg-[#FAF6F0] border border-[#E8E1D9] p-4">
            <p className="text-xs text-slate-500 mb-1">Slide kế tiếp · #{currentIndex + 2}</p>
            <p className="font-display font-semibold text-sm text-[#1E293B] leading-snug">
              {nextSlide.title}
            </p>
          </div>
        )}

        {/* Shortcut Reference */}
        <div className="pt-4 border-t border-[#E8E1D9]">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2.5">
            <Keyboard className="w-3.5 h-3.5" />
            <span>Phím tắt trình chiếu</span>
          </div>
          <div className="space-y-1.5 text-xs text-slate-600 font-mono">
            <div className="flex justify-between gap-2">
              <span className="text-[#1E293B] font-semibold">← / → / Space</span>
              <span>Chuyển slide</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#1E293B] font-semibold">G</span>
              <span>Tổng quan {slides.length} slides</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#1E293B] font-semibold">S</span>
              <span>Bật / tắt Ghi chú</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#1E293B] font-semibold">F</span>
              <span>Toàn màn hình</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
