import React, { useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Pencil,
  RotateCcw,
  Upload,
} from 'lucide-react';
import type { TransitionMode } from '../types/presentation';
import { compressImageFileToDataUrl } from '../utils/editorHelpers';

interface PresenterToolbarProps {
  currentIndex: number;
  totalSlides: number;
  transitionMode: TransitionMode;
  isNotesOpen: boolean;
  isEditorOpen: boolean;
  canEdit: boolean;
  editedCount: number;
  isGridOpen: boolean;
  isExportOpen: boolean;
  isFullscreen: boolean;
  hasCustomLogo: boolean;
  onPrev: () => void;
  onNext: () => void;
  onChangeTransition: (mode: TransitionMode) => void;
  onToggleNotes: () => void;
  onToggleEditor: () => void;
  onToggleGrid: () => void;
  onToggleExport: () => void;
  onToggleFullscreen: () => void;
  onUploadLogo: (dataUrl: string) => void;
  onResetLogo: () => void;
}

export const PresenterToolbar: React.FC<PresenterToolbarProps> = ({
  currentIndex,
  totalSlides,
  transitionMode,
  isNotesOpen,
  isEditorOpen,
  canEdit,
  editedCount,
  isGridOpen,
  isExportOpen,
  isFullscreen,
  hasCustomLogo,
  onPrev,
  onNext,
  onChangeTransition,
  onToggleNotes,
  onToggleEditor,
  onToggleGrid,
  onToggleExport,
  onToggleFullscreen,
  onUploadLogo,
  onResetLogo,
}) => {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const progressPercent = ((currentIndex + 1) / Math.max(1, totalSlides)) * 100;

  const handleLogoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

  return (
    <footer className="relative z-30 shrink-0 bg-white/95 backdrop-blur-sm text-[#1E293B] border-t border-[#E8E1D9]">
      {/* KIDO Crimson -> Golden Crust Progress Bar */}
      <div
        className="w-full h-1 bg-[#F3EDE6] overflow-hidden"
        role="progressbar"
        aria-label="Tiến độ bài thuyết trình"
        aria-valuenow={currentIndex + 1}
        aria-valuemin={1}
        aria-valuemax={totalSlides}
      >
        <div
          className="h-full transition-all duration-300 ease-out"
          style={{
            width: `${progressPercent}%`,
            background: 'linear-gradient(90deg, #C8102E 0%, #D99B26 70%, #5C3A21 100%)',
          }}
        />
      </div>

      {/* Main Control Row */}
      <div className="px-4 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Left: Navigation & Slide Counter */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            disabled={currentIndex === 0}
            aria-label="Slide trước"
            className="p-2 rounded-lg bg-[#F8F9FA] hover:bg-[#F3EDE6] border border-[#E8E1D9] text-[#1E293B] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span
            data-testid="slide-counter"
            className="px-2.5 font-mono text-sm font-semibold tabular-nums text-[#1E293B] whitespace-nowrap"
          >
            Slide {currentIndex + 1} / {totalSlides}
          </span>

          <button
            type="button"
            onClick={onNext}
            disabled={currentIndex === totalSlides - 1}
            aria-label="Slide tiếp theo"
            className="p-2 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] text-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-xs"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Transition Selector */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          <div
            role="group"
            aria-label="Kiểu hiệu ứng chuyển slide"
            className="flex items-center gap-1 p-1 rounded-lg bg-[#FAF6F0] border border-[#E8E1D9]"
          >
            {(['slide', 'fade', 'zoom'] as TransitionMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChangeTransition(mode)}
                aria-pressed={transitionMode === mode}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  transitionMode === mode
                    ? 'bg-[#C8102E] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#1E293B]'
                }`}
              >
                {mode === 'slide' ? 'Trượt' : mode === 'fade' ? 'Mờ dần' : 'Thu phóng'}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Presenter Tools (Edit/Logo/Export hidden for Viewers) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {canEdit && (
            <button
              type="button"
              data-testid="bottom-edit-btn"
              onClick={onToggleEditor}
              aria-pressed={isEditorOpen}
              aria-label="Sửa nội dung slide hiện tại (phím E)"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isEditorOpen
                  ? 'bg-[#D99B26] border-[#D99B26] text-white shadow-xs'
                  : 'bg-[#FFFDF9] border-[#E8E1D9] text-[#1E293B] hover:border-[#C8102E]/40 hover:text-[#C8102E]'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {editedCount > 0 ? `Sửa (E) · ${editedCount}` : 'Sửa (E)'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleNotes}
            aria-pressed={isNotesOpen}
            aria-label="Mở hoặc đóng ghi chú diễn giả (phím S)"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isNotesOpen
                ? 'bg-[#5C3A21] border-[#5C3A21] text-white shadow-xs'
                : 'bg-[#FFFDF9] border-[#E8E1D9] text-[#1E293B] hover:border-[#5C3A21]/40 hover:text-[#5C3A21]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ghi chú (S)</span>
          </button>

          <button
            type="button"
            onClick={onToggleGrid}
            aria-pressed={isGridOpen}
            aria-label={`Mở tổng quan ${totalSlides} slides (phím G)`}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isGridOpen
                ? 'bg-[#C8102E] border-[#C8102E] text-white shadow-xs'
                : 'bg-[#FFFDF9] border-[#E8E1D9] text-[#1E293B] hover:border-[#C8102E]/40 hover:text-[#C8102E]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{totalSlides} Slides (G)</span>
          </button>

          {canEdit && (
            <button
              type="button"
              data-testid="open-export-btn"
              onClick={onToggleExport}
              aria-pressed={isExportOpen}
              aria-label="Tải bài trình chiếu PowerPoint hoặc PDF (phím D)"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
                isExportOpen
                  ? 'bg-[#15803D] text-white'
                  : 'bg-[#C8102E] text-white hover:bg-[#A60D26]'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tải về (D)</span>
            </button>
          )}

          {canEdit && (
            <button
              type="button"
              data-testid="bottom-logo-btn"
              onClick={() => logoInputRef.current?.click()}
              aria-label="Upload Logo KIDO tùy chỉnh (.png hoặc .svg)"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFDF9] hover:bg-[#FAF6F0] border border-[#E8E1D9] text-[#5C3A21] hover:border-[#D99B26] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#D99B26]" />
              <span>Logo KIDO</span>
            </button>
          )}

          {canEdit && hasCustomLogo && (
            <button
              type="button"
              onClick={onResetLogo}
              aria-label="Khôi phục Logo KIDO mặc định"
              className="hidden lg:inline-flex items-center px-2 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#F3EDE6] border border-[#E8E1D9] text-xs text-[#5C3A21] cursor-pointer"
              title="Khôi phục Logo KIDO vector mặc định"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Thoát toàn màn hình (phím F)' : 'Toàn màn hình (phím F)'}
            className="p-2 rounded-lg bg-[#F8F9FA] hover:bg-[#F3EDE6] border border-[#E8E1D9] text-[#1E293B] transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          <input
            ref={logoInputRef}
            type="file"
            accept="image/png,image/svg+xml,image/jpeg,image/webp"
            onChange={handleLogoFile}
            className="hidden"
            aria-hidden="true"
          />
        </div>
      </div>
    </footer>
  );
};
