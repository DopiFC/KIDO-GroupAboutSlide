import React, { useRef } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Image as ImageIcon,
  LayoutGrid,
  Maximize2,
  Minimize2,
  MoveHorizontal,
  Pencil,
  RotateCcw,
  Sparkles,
  ZoomIn,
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

  const TRANSITION_OPTIONS: {
    mode: TransitionMode;
    label: string;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    { mode: 'flip', label: 'Lật trang', Icon: BookOpen },
    { mode: 'slide', label: 'Trượt', Icon: MoveHorizontal },
    { mode: 'fade', label: 'Mờ dần', Icon: Sparkles },
    { mode: 'zoom', label: 'Thu phóng', Icon: ZoomIn },
  ];

  return (
    <footer className="relative z-30 shrink-0 bg-white text-[#241D1E] border-t border-[#E9E2E3] shadow-[0_-2px_14px_rgba(36,29,30,0.04)]">
      {/* Slim KIDO Modern Red -> Gold Deck Progress Track */}
      <div
        className="w-full h-[3px] bg-[#F8F7F7] overflow-hidden"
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
            background: 'linear-gradient(90deg, #C8102E 0%, #8F1026 65%, #D9A441 100%)',
          }}
        />
      </div>

      {/* Main Bottom Control Bar — Clean White Rounded Capsules Matching Mockup */}
      <div className="px-3 sm:px-5 lg:px-7 h-14 flex items-center justify-between gap-2 sm:gap-3 overflow-x-auto no-scrollbar">
        {/* Left: Circular Prev | Slide X / Y | Circular Next Pill Capsule */}
        <div className="flex items-center gap-1.5 px-1.5 py-1 rounded-full bg-white border border-[#E9E2E3] shadow-2xs shrink-0">
          <button
            type="button"
            onClick={onPrev}
            disabled={currentIndex === 0}
            aria-label="Slide trước"
            className="w-8 h-8 rounded-full bg-[#F8F7F7] hover:bg-[#FCE8EC] hover:text-[#C8102E] text-[#241D1E] flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span
            data-testid="slide-counter"
            className="px-2 sm:px-2.5 font-mono text-xs sm:text-[13px] font-bold tabular-nums text-[#241D1E] whitespace-nowrap"
          >
            Slide {currentIndex + 1} / {totalSlides}
          </span>

          <button
            type="button"
            onClick={onNext}
            disabled={currentIndex === totalSlides - 1}
            aria-label="Slide tiếp theo"
            className="w-8 h-8 rounded-full bg-[#F8F7F7] hover:bg-[#C8102E] hover:text-white text-[#241D1E] flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Pill Transition Mode Selector (4 Modes Preserved) */}
        <div className="hidden md:flex items-center shrink-0">
          <div
            role="group"
            data-testid="transition-selector"
            aria-label="Kiểu hiệu ứng chuyển slide"
            className="flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {TRANSITION_OPTIONS.map(({ mode, label, Icon }) => {
              const isActive = transitionMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  data-testid={`transition-btn-${mode}`}
                  onClick={() => onChangeTransition(mode)}
                  aria-pressed={isActive}
                  aria-label={label}
                  title={`Hiệu ứng: ${label}`}
                  className={`inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#C8102E] border-[#C8102E] text-white shadow-[0_4px_12px_rgba(200,16,46,0.25)]'
                      : 'bg-white border-[#E9E2E3] text-[#241D1E] hover:border-[#C8102E]/45 hover:bg-[#FCE8EC]/40 hover:text-[#C8102E]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Subtle Divider on Large Screens */}
        <span className="hidden xl:inline-block h-6 w-px bg-[#E9E2E3] shrink-0" aria-hidden="true" />

        {/* Right: Presenter Controls (Edit / Notes / Grid / Export / Logo / Fullscreen) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {canEdit && (
            <button
              type="button"
              data-testid="bottom-edit-btn"
              onClick={onToggleEditor}
              aria-pressed={isEditorOpen}
              aria-label="Sửa nội dung slide hiện tại (phím E)"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isEditorOpen
                  ? 'bg-[#C8102E] border-[#C8102E] text-white shadow-xs'
                  : 'bg-white border-[#E9E2E3] text-[#241D1E] hover:border-[#C8102E]/50 hover:text-[#C8102E]'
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
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isNotesOpen
                ? 'bg-[#C8102E] border-[#C8102E] text-white shadow-xs'
                : 'bg-white border-[#E9E2E3] text-[#241D1E] hover:border-[#C8102E]/50 hover:text-[#C8102E]'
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
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isGridOpen
                ? 'bg-[#C8102E] border-[#C8102E] text-white shadow-xs'
                : 'bg-white border-[#E9E2E3] text-[#241D1E] hover:border-[#C8102E]/50 hover:text-[#C8102E]'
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
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_12px_rgba(200,16,46,0.22)] ${
                isExportOpen
                  ? 'bg-[#15803D] text-white'
                  : 'bg-[#C8102E] text-white hover:bg-[#8F1026]'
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
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#FCE8EC]/50 border border-[#E9E2E3] text-[#241D1E] hover:border-[#C8102E]/45 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#71676A]" />
              <span>Logo KIDO</span>
            </button>
          )}

          {canEdit && hasCustomLogo && (
            <button
              type="button"
              onClick={onResetLogo}
              aria-label="Khôi phục Logo KIDO mặc định"
              className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-full bg-white hover:bg-[#F8F7F7] border border-[#E9E2E3] text-xs text-[#71676A] hover:text-[#241D1E] cursor-pointer"
              title="Khôi phục Logo KIDO chuẩn mặc định"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Thoát toàn màn hình (phím F)' : 'Toàn màn hình (phím F)'}
            className="w-9 h-9 rounded-full bg-white hover:bg-[#FCE8EC]/60 border border-[#E9E2E3] hover:border-[#C8102E]/45 text-[#241D1E] hover:text-[#C8102E] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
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
