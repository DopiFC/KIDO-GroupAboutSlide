import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Layers,
  Loader2,
  Pencil,
  Presentation,
  Sparkles,
  X,
} from 'lucide-react';
import type { ImageAssetKey, SlideData } from '../types/presentation';
import { ExportStaticContext } from './AnimatedNumber';
import { SlideRenderer } from './SlideRenderer';
import { exportSlidesToPptx, type PptxExportMode } from '../utils/exportPptx';
import { exportSlidesToPdf } from '../utils/exportPdf';

interface ExportModalProps {
  isOpen: boolean;
  canEdit: boolean;
  slides: SlideData[];
  currentIndex: number;
  editedCount: number;
  customLogoUrl?: string | null;
  customImages: Partial<Record<ImageAssetKey, string>>;
  onClose: () => void;
}

type ExportScope = 'all' | 'current';
type ExportFormat = 'pptx' | 'pdf';

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  canEdit,
  slides,
  currentIndex,
  editedCount,
  customLogoUrl,
  customImages,
  onClose,
}) => {
  const [scope, setScope] = useState<ExportScope>('all');
  const [pptxMode, setPptxMode] = useState<PptxExportMode>('visual-fidelity');
  const [activeFormat, setActiveFormat] = useState<ExportFormat | null>(null);
  const [progress, setProgress] = useState<{ current: number; total: number }>({
    current: 0,
    total: 0,
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fixed 1280x720 (exact 16:9) off-screen render stage shared by PDF and both PPTX modes
  const [captureSlide, setCaptureSlide] = useState<SlideData | null>(null);
  const captureStageRef = useRef<HTMLDivElement>(null);
  const pendingCaptureResolveRef = useRef<((node: HTMLElement | null) => void) | null>(null);
  const cancelFlagRef = useRef<boolean>(false);

  useEffect(() => {
    if (!captureSlide || !pendingCaptureResolveRef.current) return;
    const resolve = pendingCaptureResolveRef.current;
    pendingCaptureResolveRef.current = null;
    const rafId = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        resolve(captureStageRef.current);
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [captureSlide]);

  useEffect(() => {
    if (isOpen) {
      setStatusMessage(null);
      setErrorMessage(null);
      cancelFlagRef.current = false;
    }
  }, [isOpen]);

  const prepareSlideNode = useCallback((slide: SlideData): Promise<HTMLElement | null> => {
    return new Promise((resolve) => {
      pendingCaptureResolveRef.current = resolve;
      setCaptureSlide(slide);
    });
  }, []);

  // Strict RBAC guard: never mount or allow export for unauthorized viewers
  if (!isOpen || !canEdit) return null;

  const targetSlides = scope === 'all' ? slides : [slides[currentIndex]];
  const isExporting = activeFormat !== null;

  const handleExportPptx = async () => {
    if (!canEdit || isExporting) return;
    setErrorMessage(null);
    setStatusMessage(null);
    cancelFlagRef.current = false;
    setActiveFormat('pptx');
    setProgress({ current: 0, total: targetSlides.length });

    try {
      const result = await exportSlidesToPptx(targetSlides, {
        canEdit,
        mode: pptxMode,
        customLogoUrl,
        customImages,
        prepareSlideNode,
        shouldCancel: () => cancelFlagRef.current,
        onProgress: (current, total) => setProgress({ current, total }),
      });

      if (result) {
        setStatusMessage(
          pptxMode === 'visual-fidelity'
            ? `Đã tải xong PowerPoint (.pptx) chuẩn giao diện 16:9 gồm ${targetSlides.length} slide (0% lệch phông, giữ nguyên biểu đồ & ghi chú).`
            : `Đã tải xong PowerPoint (.pptx) có thể chỉnh sửa gồm ${targetSlides.length} slide (Arial Unicode + biểu đồ/icon PNG 2x).`
        );
      } else if (cancelFlagRef.current) {
        setStatusMessage('Đã hủy quá trình xuất file PowerPoint.');
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể xuất file PowerPoint. Vui lòng thử lại.'
      );
    } finally {
      setCaptureSlide(null);
      setActiveFormat(null);
    }
  };

  const handleExportPdf = async () => {
    if (!canEdit || isExporting) return;
    setErrorMessage(null);
    setStatusMessage(null);
    cancelFlagRef.current = false;
    setActiveFormat('pdf');
    setProgress({ current: 0, total: targetSlides.length });

    try {
      const result = await exportSlidesToPdf({
        slides: targetSlides,
        canEdit,
        prepareSlideNode,
        onProgress: (current, total) => setProgress({ current, total }),
        shouldCancel: () => cancelFlagRef.current,
      });

      if (result) {
        setStatusMessage(
          `Đã tải xong tài liệu PDF (.pdf) chuẩn 16:9 (1280×720 @2x) gồm ${targetSlides.length} slide.`
        );
      } else if (cancelFlagRef.current) {
        setStatusMessage('Đã hủy quá trình xuất file PDF.');
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể xuất file PDF. Vui lòng thử lại.'
      );
    } finally {
      setCaptureSlide(null);
      setActiveFormat(null);
    }
  };

  const handleCancel = () => {
    cancelFlagRef.current = true;
  };

  const progressPct =
    progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-title"
        data-testid="export-modal"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2A1810]/60 backdrop-blur-sm"
      >
        <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-[#E8E1D9] overflow-hidden max-h-[92vh] flex flex-col">
          {/* Header */}
          <div className="bg-[#FFFDF9] border-b border-[#E8E1D9] px-6 py-5 flex items-start justify-between gap-4 text-[#1E293B] shrink-0">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C8102E]">
                <Download className="w-3.5 h-3.5" />
                <span>Xuất bài trình chiếu KIDO (Admin &amp; Editor)</span>
              </div>
              <h2
                id="export-modal-title"
                className="mt-1 font-display text-xl font-extrabold tracking-tight"
              >
                Tải file PowerPoint (.pptx) &amp; PDF (.pdf) chuẩn 16:9
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Dựng trên khung chuẩn 1280×720 @2x, đồng bộ 100% phông tiếng Việt, biểu đồ, Icon động/GIF
                {editedCount > 0 ? ` và ${editedCount} slide đã tùy chỉnh` : ''}.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isExporting}
              aria-label="Đóng hộp thoại tải file"
              className="p-2 rounded-lg bg-[#FAF6F0] hover:bg-[#F3ECE2] text-slate-600 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5 overflow-y-auto">
            {/* Scope Selector */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Phạm vi xuất file
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setScope('all')}
                  aria-pressed={scope === 'all'}
                  data-testid="export-scope-all"
                  className={`text-left px-4 py-3 rounded-xl border transition-all cursor-pointer ${
                    scope === 'all'
                      ? 'border-[#C8102E] bg-[#C8102E]/[0.04] ring-2 ring-[#C8102E]/20'
                      : 'border-[#E8E1D9] hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="text-sm font-bold text-[#1E293B]">
                    Toàn bộ {slides.length} slides
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Đầy đủ các phần nội dung, bảng số liệu, biểu đồ và ghi chú diễn giả
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setScope('current')}
                  aria-pressed={scope === 'current'}
                  data-testid="export-scope-current"
                  className={`text-left px-4 py-3 rounded-xl border transition-all cursor-pointer ${
                    scope === 'current'
                      ? 'border-[#C8102E] bg-[#C8102E]/[0.04] ring-2 ring-[#C8102E]/20'
                      : 'border-[#E8E1D9] hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="text-sm font-bold text-[#1E293B]">
                    Chỉ Slide hiện tại (Slide {slides[currentIndex]?.id})
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">
                    {slides[currentIndex]?.title}
                  </div>
                </button>
              </div>
            </div>

            {/* Two Format Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* PowerPoint Card (2 Modes) */}
              <div className="rounded-xl border border-[#E8E1D9] bg-[#FFFDF9] p-4 flex flex-col justify-between gap-3.5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#C8102E] text-white flex items-center justify-center shrink-0">
                      <Presentation className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#1E293B]">
                        PowerPoint (.pptx · 16:9)
                      </h3>
                      <p className="text-xs text-slate-500">Chọn 1 trong 2 chế độ xuất chuẩn</p>
                    </div>
                  </div>

                  {/* Mode 1 vs Mode 2 Radio Cards */}
                  <div className="space-y-2" role="radiogroup" aria-label="Chế độ xuất PowerPoint">
                    <button
                      type="button"
                      disabled={isExporting}
                      data-testid="pptx-mode-visual"
                      onClick={() => setPptxMode('visual-fidelity')}
                      className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                        pptxMode === 'visual-fidelity'
                          ? 'border-[#C8102E] bg-[#C8102E]/[0.05] ring-1 ring-[#C8102E]/25'
                          : 'border-[#E8E1D9] bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E293B]">
                          <Sparkles className="w-3.5 h-3.5 text-[#C8102E]" />
                          Chế độ 1: Chuẩn giao diện tuyệt đối
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-[#15803D]/15 text-[#15803D] text-[9px] font-bold">
                          Khuyên dùng
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                        Chụp khung 1280×720 @2x toàn màn hình — 0% lỗi phông tiếng Việt, 0% lệch bố cục khi thuyết trình trên mọi máy.
                      </p>
                    </button>

                    <button
                      type="button"
                      disabled={isExporting}
                      data-testid="pptx-mode-editable"
                      onClick={() => setPptxMode('editable')}
                      className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                        pptxMode === 'editable'
                          ? 'border-[#C8102E] bg-[#C8102E]/[0.05] ring-1 ring-[#C8102E]/25'
                          : 'border-[#E8E1D9] bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-1 text-xs font-bold text-[#1E293B]">
                        <Pencil className="w-3.5 h-3.5 text-[#D99B26]" />
                        Chế độ 2: Chỉnh sửa được (Editable)
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                        Khung chữ &amp; bảng Arial Unicode (10×5,625&quot;) sửa trực tiếp; biểu đồ &amp; Icon/GIF nhúng PNG 2x sắc nét.
                      </p>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="export-pptx-btn"
                  disabled={isExporting}
                  onClick={handleExportPptx}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] disabled:opacity-50 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  {activeFormat === 'pptx' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang xuất PowerPoint...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Tải PowerPoint (.pptx)</span>
                    </>
                  )}
                </button>
              </div>

              {/* PDF Card */}
              <div className="rounded-xl border border-[#E8E1D9] bg-[#FFFDF9] p-4 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#5C3A21] text-white flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#1E293B]">
                        Tài liệu PDF (.pdf · 16:9)
                      </h3>
                      <p className="text-xs text-slate-500">Khung chuẩn 1280×720 @2x sắc nét</p>
                    </div>
                  </div>
                  <ul className="mt-3.5 space-y-2 text-xs text-slate-600 leading-relaxed">
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
                      <span>
                        Chờ nạp đủ font <strong>Be Vietnam Pro / Plus Jakarta Sans</strong> (0% lỗi dấu tiếng Việt)
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#D99B26] shrink-0 mt-0.5" />
                      <span>
                        Tắt toàn bộ độ trễ hiệu ứng để mọi cột biểu đồ, KPI &amp; Icon/GIF hiện đầy đủ 100%
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
                      <span>
                        Tự xử lý ảnh/GIF qua Canvas chống lỗi CORS để không mất ảnh khi nộp báo cáo
                      </span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  data-testid="export-pdf-btn"
                  disabled={isExporting}
                  onClick={handleExportPdf}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#5C3A21] hover:bg-[#472C19] disabled:opacity-50 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  {activeFormat === 'pdf' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang xuất PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Tải PDF (.pdf)</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Progress Bar */}
            {isExporting && (
              <div
                data-testid="export-progress"
                className="rounded-xl border border-[#E8E1D9] bg-[#FAF6F0] p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#1E293B]">
                  <span>
                    {activeFormat === 'pdf'
                      ? `Đang xuất slide PDF: ${progress.current} / ${progress.total}...`
                      : `Đang xuất slide PowerPoint: ${progress.current} / ${progress.total}...`}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono tabular-nums text-[#C8102E]">{progressPct}%</span>
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-[#E8E1D9] overflow-hidden">
                  <div
                    className="h-full transition-all duration-150"
                    style={{
                      width: `${progressPct}%`,
                      background: 'linear-gradient(90deg, #C8102E 0%, #D99B26 60%, #5C3A21 100%)',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Status / Error Feedback */}
            {statusMessage && (
              <div
                data-testid="export-success"
                role="status"
                className="flex items-center gap-2.5 rounded-xl border border-[#15803D]/30 bg-[#15803D]/10 px-4 py-3 text-xs font-semibold text-[#15803D]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
              >
                {errorMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fixed 1280x720 (exact 16:9) off-screen static render stage for PDF & PPTX capture */}
      {captureSlide && (
        <div
          aria-hidden="true"
          className="fixed -left-[10000px] top-0 w-[1280px] h-[720px] overflow-hidden pointer-events-none select-none"
        >
          <ExportStaticContext.Provider value={true}>
            <div
              ref={captureStageRef}
              className="export-static-mode w-[1280px] h-[720px] overflow-hidden"
            >
              <SlideRenderer
                slide={captureSlide}
                totalSlides={slides.length}
                direction="next"
                transitionMode="fade"
                canEdit={true}
                customLogoUrl={customLogoUrl}
                customImages={customImages}
                onReplaceImage={() => {}}
                onResetImage={() => {}}
              />
            </div>
          </ExportStaticContext.Provider>
        </div>
      )}
    </>
  );
};
