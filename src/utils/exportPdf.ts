import { jsPDF } from 'jspdf';
import type { SlideData } from '../types/presentation';
import {
  captureElementToDataUrl,
  createFontCssCache,
  EXPORT_PIXEL_RATIO,
  EXPORT_STAGE_HEIGHT,
  EXPORT_STAGE_WIDTH,
  getSlideExportBackground,
} from './exportCapture';
import { triggerBlobDownload } from './exportPptx';

export interface PdfExportOptions {
  slides: SlideData[];
  /** Mandatory RBAC guard — export is blocked when false */
  canEdit?: boolean;
  /** Mounts the requested slide inside the fixed 1280x720 off-screen export stage and returns the capture root element */
  prepareSlideNode: (slide: SlideData) => Promise<HTMLElement | null>;
  fileName?: string;
  onProgress?: (current: number, total: number) => void;
  shouldCancel?: () => boolean;
}

export async function exportSlidesToPdf({
  slides,
  canEdit = false,
  prepareSlideNode,
  fileName,
  onProgress,
  shouldCancel,
}: PdfExportOptions): Promise<Blob | null> {
  if (!canEdit) return null;
  if (slides.length === 0) return null;

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [EXPORT_STAGE_WIDTH, EXPORT_STAGE_HEIGHT],
    hotfixes: ['px_scaling'],
    compress: true,
  });

  const fontCache = createFontCssCache();

  for (let i = 0; i < slides.length; i++) {
    if (shouldCancel?.()) {
      return null;
    }

    const slide = slides[i];
    const node = await prepareSlideNode(slide);
    if (!node) {
      throw new Error(`Không thể dựng khung hình cho Slide ${slide.id}`);
    }

    const dataUrl = await captureElementToDataUrl(node, {
      width: EXPORT_STAGE_WIDTH,
      height: EXPORT_STAGE_HEIGHT,
      pixelRatio: EXPORT_PIXEL_RATIO,
      format: 'jpeg',
      quality: 0.94,
      backgroundColor: getSlideExportBackground(slide.theme),
      fontCache,
    });

    if (i > 0) {
      pdf.addPage([EXPORT_STAGE_WIDTH, EXPORT_STAGE_HEIGHT], 'landscape');
    }

    pdf.addImage(
      dataUrl,
      'JPEG',
      0,
      0,
      EXPORT_STAGE_WIDTH,
      EXPORT_STAGE_HEIGHT,
      undefined,
      'FAST'
    );

    onProgress?.(i + 1, slides.length);
  }

  if (shouldCancel?.()) {
    return null;
  }

  const blob = pdf.output('blob');
  const resolvedName =
    fileName ??
    (slides.length === 1
      ? `KIDO-Slide-${String(slides[0].id).padStart(2, '0')}.pdf`
      : `KIDO-Quan-tri-Chat-luong-Banh-${slides.length}-Slides.pdf`);

  triggerBlobDownload(blob, resolvedName);
  return blob;
}
