import PptxGenJS from 'pptxgenjs';
import { DEFAULT_IMAGE_ASSETS } from '../data/assets';
import type { ImageAssetKey, SlideData } from '../types/presentation';
import {
  captureElementToDataUrl,
  createFontCssCache,
  EXPORT_PIXEL_RATIO,
  EXPORT_STAGE_HEIGHT,
  EXPORT_STAGE_WIDTH,
  getSlideExportBackground,
} from './exportCapture';

import { sanitizeSlideData } from './textSanitizer';

const FPT_BLUE = 'C8102E';     // KIDO Crimson Red (Primary Accent)
const FPT_ORANGE = 'C6923A';   // Editorial Bakery Gold (Accent)
const FPT_GREEN = '15803D';    // Quality Pass Green
const FPT_NAVY = '8B1122';     // KIDO Wine Crimson (Deep Brand)
const KIDO_DARK = '8B1122';    // Editorial Wine Crimson (Dark Slides)
const KIDO_IVORY = 'FDFBF8';   // Warm Porcelain Ivory (Light Cover)
const FPT_SURFACE = 'FDFBF8';  // Warm Porcelain Surface
const SLATE_900 = '231917';
const SLATE_700 = '3A2E2B';
const SLATE_600 = '5C4D47';
const SLATE_500 = '786862';
const SLATE_200 = 'EADFD5';
const WHITE = 'FFFFFF';

/** Cross-platform Unicode Vietnamese-safe font available on all Windows & macOS systems */
const FONT_FACE = 'Arial';
/** Exact scale factor converting 13.333x7.5 virtual grid -> LAYOUT_16x9 (10 x 5.625 inch, margin >= 0.41") */
const LAYOUT_16X9_SCALE = 0.75;

export type PptxExportMode = 'visual-fidelity' | 'editable';

export interface PptxExportOptions {
  /** Mandatory RBAC guard for browser downloads */
  canEdit?: boolean;
  /** Mode 1 ('visual-fidelity'): 100% pixel-exact 16:9 @2x slides; Mode 2 ('editable'): native editable text/tables + 2x chart/icon/GIF PNGs */
  mode?: PptxExportMode;
  customLogoUrl?: string | null;
  customImages?: Partial<Record<ImageAssetKey, string>>;
  resolvedImages?: Partial<Record<ImageAssetKey, string>>;
  /** Optional preloaded data URLs keyed by relative asset URL (diagrams, Ishikawa, official logo) */
  resolvedUrlImages?: Record<string, string>;
  /** Optional pre-captured 2x PNG of each slide's chart for Mode 2 Editable PPTX */
  capturedChartImages?: Record<number, string>;
  /** Optional pre-captured 2x PNG of each slide's freeform Icon/GIF/Chart blocks for Mode 2 Editable PPTX */
  capturedFreeBlockImages?: Record<number, Record<string, string>>;
  /** Off-screen 1280x720 stage renderer used by Mode 1 (full slide) & Mode 2 (charts/icons/GIFs) */
  prepareSlideNode?: (slide: SlideData) => Promise<HTMLElement | null>;
  shouldCancel?: () => boolean;
  fileName?: string;
  onProgress?: (current: number, total: number) => void;
}

function scaleNum(v: unknown, factor = LAYOUT_16X9_SCALE): unknown {
  return typeof v === 'number' ? Number((v * factor).toFixed(4)) : v;
}

/**
 * Wraps a LAYOUT_16x9 (10 x 5.625 inch) PptxGenJS slide so all coordinates, sizes, and fonts
 * from the virtual 13.333x7.5 layout scale uniformly by 0.75 with safe margins >= 0.41",
 * Arial Unicode Vietnamese font, wrap: true, and fit: 'shrink'.
 */
function createScaled16x9Slide(rawSlide: PptxGenJS.Slide): PptxGenJS.Slide {
  return new Proxy(rawSlide, {
    get(target, prop, receiver) {
      if (prop === 'addText') {
        return (text: unknown, opts?: Record<string, unknown>) => {
          if (!opts) return target.addText(text as string);
          const next: Record<string, unknown> = {
            ...opts,
            x: scaleNum(opts.x),
            y: scaleNum(opts.y),
            w: scaleNum(opts.w),
            h: scaleNum(opts.h),
            fontFace: FONT_FACE,
            wrap: true,
            fit: opts.fit ?? 'shrink',
          };
          if (typeof opts.fontSize === 'number') {
            next.fontSize = Math.max(6.2, Number((opts.fontSize * LAYOUT_16X9_SCALE).toFixed(1)));
          }
          return target.addText(text as string, next as PptxGenJS.TextPropsOptions);
        };
      }

      if (prop === 'addShape') {
        return (shape: unknown, opts?: Record<string, unknown>) => {
          if (!opts) return target.addShape(shape as PptxGenJS.SHAPE_NAME);
          const next: Record<string, unknown> = {
            ...opts,
            x: scaleNum(opts.x),
            y: scaleNum(opts.y),
            w: scaleNum(opts.w),
            h: scaleNum(opts.h),
          };
          if (typeof opts.rectRadius === 'number') {
            next.rectRadius = Number((opts.rectRadius * LAYOUT_16X9_SCALE).toFixed(4));
          }
          return target.addShape(shape as PptxGenJS.SHAPE_NAME, next as PptxGenJS.ShapeProps);
        };
      }

      if (prop === 'addImage') {
        return (opts: Record<string, unknown>) => {
          const next: Record<string, unknown> = {
            ...opts,
            x: scaleNum(opts.x),
            y: scaleNum(opts.y),
            w: scaleNum(opts.w),
            h: scaleNum(opts.h),
          };
          if (opts.sizing && typeof opts.sizing === 'object') {
            const sizing = opts.sizing as Record<string, unknown>;
            next.sizing = {
              ...sizing,
              w: scaleNum(sizing.w),
              h: scaleNum(sizing.h),
            };
          }
          return target.addImage(next as PptxGenJS.ImageProps);
        };
      }

      if (prop === 'addChart') {
        return (chartType: unknown, data: unknown, opts?: Record<string, unknown>) => {
          if (!opts) return target.addChart(chartType as PptxGenJS.CHART_NAME, data as never[]);
          const next: Record<string, unknown> = {
            ...opts,
            x: scaleNum(opts.x),
            y: scaleNum(opts.y),
            w: scaleNum(opts.w),
            h: scaleNum(opts.h),
          };
          for (const fk of [
            'legendFontSize',
            'dataLabelFontSize',
            'catAxisLabelFontSize',
            'valAxisLabelFontSize',
          ]) {
            if (typeof opts[fk] === 'number') {
              next[fk] = Math.max(6.5, Number(((opts[fk] as number) * LAYOUT_16X9_SCALE).toFixed(1)));
            }
          }
          return target.addChart(
            chartType as PptxGenJS.CHART_NAME,
            data as never[],
            next as PptxGenJS.IChartOpts
          );
        };
      }

      if (prop === 'addTable') {
        return (rows: PptxGenJS.TableRow[], opts?: Record<string, unknown>) => {
          if (!opts) return target.addTable(rows);
          const next: Record<string, unknown> = {
            ...opts,
            x: scaleNum(opts.x),
            y: scaleNum(opts.y),
            w: scaleNum(opts.w),
            h: scaleNum(opts.h),
            fontFace: FONT_FACE,
          };
          if (typeof opts.fontSize === 'number') {
            next.fontSize = Math.max(6.0, Number((opts.fontSize * LAYOUT_16X9_SCALE).toFixed(1)));
          }
          if (Array.isArray(opts.margin)) {
            next.margin = opts.margin.map((m) =>
              typeof m === 'number' ? Math.max(1, Math.round(m * LAYOUT_16X9_SCALE)) : m
            );
          }
          return target.addTable(rows, next as PptxGenJS.TableProps);
        };
      }

      const value = Reflect.get(target, prop, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

export function sanitizeHex(hex?: string, fallback = FPT_BLUE): string {
  if (!hex) return fallback;
  const cleaned = hex.replace('#', '').trim().toUpperCase();
  return /^[0-9A-F]{6}$/.test(cleaned) ? cleaned : fallback;
}

export function accentToHex(accent?: 'blue' | 'orange' | 'green' | 'navy'): string {
  if (accent === 'orange') return FPT_ORANGE;
  if (accent === 'green') return FPT_GREEN;
  if (accent === 'navy') return FPT_NAVY;
  return FPT_BLUE;
}

export function formatSpeakerNotes(slide: SlideData): string {
  const header = `Slide ${slide.id} — ${slide.title}`;
  const bullets = slide.speakerNotes.map((n) => `• ${n}`).join('\n');
  return `${header}\n\n${bullets}`;
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  window.setTimeout(() => {
    anchor.remove();
    URL.revokeObjectURL(url);
  }, 1500);
}

async function fetchImageAsDataUrl(url: string): Promise<string | undefined> {
  if (!url) return undefined;
  if (url.startsWith('data:image/')) return url;
  if (typeof fetch !== 'function' || typeof FileReader === 'undefined') return undefined;
  try {
    const res = await fetch(url);
    if (!res.ok) return undefined;
    const blob = await res.blob();
    return await new Promise<string | undefined>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : undefined);
      reader.onerror = () => resolve(undefined);
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

export async function preloadSlideImages(
  slides: SlideData[],
  customImages: Partial<Record<ImageAssetKey, string>> = {}
): Promise<Partial<Record<ImageAssetKey, string>>> {
  const keys = new Set<ImageAssetKey>();
  for (const slide of slides) {
    if (slide.splitMedia?.imageKey) keys.add(slide.splitMedia.imageKey);
    if (slide.tabs) {
      for (const tab of slide.tabs) {
        if (tab.imageKey) keys.add(tab.imageKey);
      }
    }
    if (slide.bento?.images) {
      for (const img of slide.bento.images) keys.add(img.imageKey);
    }
    if (slide.photoShowcase?.images) {
      for (const img of slide.photoShowcase.images) keys.add(img.imageKey);
    }
    if (slide.freeBlocks) {
      for (const blk of slide.freeBlocks) {
        if (blk.imageKey) keys.add(blk.imageKey);
      }
    }
  }

  const resolved: Partial<Record<ImageAssetKey, string>> = {};
  await Promise.all(
    Array.from(keys).map(async (key) => {
      const sourceUrl = customImages[key] || DEFAULT_IMAGE_ASSETS[key]?.src;
      if (!sourceUrl) return;
      const dataUrl = await fetchImageAsDataUrl(sourceUrl);
      if (dataUrl) resolved[key] = dataUrl;
    })
  );
  return resolved;
}

const DEFAULT_KIDO_LOGO_URL = './images/kido_group_logo.png';

export async function preloadAssetUrls(slides: SlideData[]): Promise<Record<string, string>> {
  const urls = new Set<string>([DEFAULT_KIDO_LOGO_URL]);
  for (const slide of slides) {
    if (slide.diagram?.items) {
      for (const item of slide.diagram.items) {
        if (item.imageUrl) urls.add(item.imageUrl);
      }
    }
    if (slide.ishikawa?.originalImageUrl) {
      urls.add(slide.ishikawa.originalImageUrl);
    }
  }

  const resolved: Record<string, string> = {};
  await Promise.all(
    Array.from(urls).map(async (url) => {
      const dataUrl = await fetchImageAsDataUrl(url);
      if (dataUrl) resolved[url] = dataUrl;
    })
  );
  return resolved;
}

function drawFptLogoMark(
  pptxSlide: PptxGenJS.Slide,
  x: number,
  y: number,
  scale: number,
  onDark: boolean,
  customLogoUrl?: string | null
): void {
  if (customLogoUrl && customLogoUrl.startsWith('data:image/')) {
    pptxSlide.addImage({
      data: customLogoUrl,
      x,
      y,
      w: 1.15 * scale,
      h: 0.42 * scale,
      sizing: { type: 'contain', w: 1.15 * scale, h: 0.42 * scale },
    });
    return;
  }

  const badgeW = 0.86 * scale;
  const badgeH = 0.30 * scale;

  // KIDO Crimson Emblem
  pptxSlide.addShape('roundRect', {
    x,
    y,
    w: badgeW,
    h: badgeH,
    rectRadius: 0.08,
    fill: { color: FPT_BLUE },
    line: { color: FPT_BLUE, width: 0 },
  });
  // Golden Crust bottom accent bar
  pptxSlide.addShape('rect', {
    x: x + 0.06 * scale,
    y: y + badgeH - 0.04 * scale,
    w: badgeW - 0.12 * scale,
    h: 0.035 * scale,
    fill: { color: FPT_ORANGE },
    line: { width: 0 },
  });
  pptxSlide.addText('KIDO', {
    x,
    y: y - 0.01 * scale,
    w: badgeW,
    h: badgeH - 0.02 * scale,
    align: 'center',
    valign: 'middle',
    bold: true,
    color: WHITE,
    fontFace: FONT_FACE,
    fontSize: Math.max(8, Math.round(11.5 * scale)),
    margin: 0,
  });

  pptxSlide.addText('TẬP ĐOÀN KIDO', {
    x: x + badgeW + 0.08 * scale,
    y: y + 0.04 * scale,
    w: 1.5 * scale,
    h: 0.22 * scale,
    fontFace: FONT_FACE,
    fontSize: Math.max(7, Math.round(7.5 * scale)),
    bold: true,
    color: onDark ? 'F3E6D3' : FPT_NAVY,
    margin: 0,
  });
}

function addInnerHeaderAndTitle(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  totalSlides: number,
  customLogoUrl?: string | null
): void {
  const isDark = slide.theme === 'dark';

  // Top header bar
  drawFptLogoMark(pptxSlide, 0.55, 0.24, 0.9, isDark, customLogoUrl);

  const chapterText =
    slide.chapterNumber > 0
      ? `Phần ${slide.chapterNumber} · ${slide.chapterTitle}`
      : slide.chapterTitle;

  pptxSlide.addText(chapterText, {
    x: 3.1,
    y: 0.24,
    w: 7.4,
    h: 0.28,
    align: 'center',
    fontFace: FONT_FACE,
    fontSize: 9.5,
    color: isDark ? 'D6C3B3' : SLATE_500,
    margin: 0,
  });

  pptxSlide.addText(`${String(slide.id).padStart(2, '0')} / ${totalSlides}`, {
    x: 11.4,
    y: 0.24,
    w: 1.38,
    h: 0.28,
    align: 'right',
    fontFace: FONT_FACE,
    fontSize: 10,
    bold: true,
    color: isDark ? 'F3E6D3' : SLATE_600,
    margin: 0,
  });

  // Header divider line
  pptxSlide.addShape('rect', {
    x: 0.55,
    y: 0.62,
    w: 12.23,
    h: 0.015,
    fill: { color: isDark ? '4A2D1E' : SLATE_200 },
    line: { width: 0 },
  });

  // Bottom KIDO Crimson-Gold-Brown accent strip
  pptxSlide.addShape('rect', { x: 0, y: 7.42, w: 7.8, h: 0.08, fill: { color: FPT_BLUE }, line: { width: 0 } });
  pptxSlide.addShape('rect', { x: 7.8, y: 7.42, w: 3.3, h: 0.08, fill: { color: FPT_ORANGE }, line: { width: 0 } });
  pptxSlide.addShape('rect', { x: 11.1, y: 7.42, w: 2.233, h: 0.08, fill: { color: FPT_NAVY }, line: { width: 0 } });
}

function addSlideHeadingBlock(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData
): number {
  pptxSlide.addText(slide.kicker.toUpperCase(), {
    x: 0.55,
    y: 0.78,
    w: 12.2,
    h: 0.24,
    fontFace: FONT_FACE,
    fontSize: 9.5,
    bold: true,
    color: FPT_ORANGE,
    margin: 0,
  });

  pptxSlide.addText(slide.title, {
    x: 0.55,
    y: 1.02,
    w: 12.2,
    h: 0.56,
    fontFace: FONT_FACE,
    fontSize: 21,
    bold: true,
    color: FPT_NAVY,
    margin: 0,
    valign: 'top',
  });

  if (slide.subtitle) {
    pptxSlide.addText(slide.subtitle, {
      x: 0.55,
      y: 1.56,
      w: 12.2,
      h: 0.44,
      fontFace: FONT_FACE,
      fontSize: 11.5,
      color: SLATE_600,
      margin: 0,
      valign: 'top',
    });
    return 2.08;
  }

  return 1.72;
}

function renderCoverSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  customLogoUrl?: string | null
): void {
  const isDark = slide.theme === 'dark';
  pptxSlide.background = { color: isDark ? KIDO_DARK : KIDO_IVORY };

  // Subtle decorative KIDO brand bars on right
  pptxSlide.addShape('rect', { x: 12.95, y: 0, w: 0.38, h: 4.2, fill: { color: FPT_BLUE }, line: { width: 0 } });
  pptxSlide.addShape('rect', { x: 12.95, y: 4.2, w: 0.38, h: 2.0, fill: { color: FPT_ORANGE }, line: { width: 0 } });
  pptxSlide.addShape('rect', { x: 12.95, y: 6.2, w: 0.38, h: 1.3, fill: { color: FPT_NAVY }, line: { width: 0 } });

  drawFptLogoMark(pptxSlide, 0.75, 0.6, 1.45, isDark, customLogoUrl);

  if (slide.coverMeta?.ticker) {
    pptxSlide.addText(slide.coverMeta.ticker, {
      x: 8.2,
      y: 0.68,
      w: 4.4,
      h: 0.35,
      align: 'right',
      fontFace: FONT_FACE,
      fontSize: 10.5,
      bold: true,
      color: isDark ? 'F3C669' : FPT_NAVY,
    });
  }

  pptxSlide.addText(slide.kicker.toUpperCase(), {
    x: 0.75,
    y: 1.72,
    w: 11.5,
    h: 0.32,
    fontFace: FONT_FACE,
    fontSize: 12,
    bold: true,
    color: isDark ? 'F3C669' : FPT_BLUE,
  });

  pptxSlide.addText(slide.title, {
    x: 0.75,
    y: 2.12,
    w: 11.5,
    h: 1.75,
    fontFace: FONT_FACE,
    fontSize: 32,
    bold: true,
    color: isDark ? WHITE : SLATE_900,
    valign: 'top',
  });

  if (slide.subtitle) {
    pptxSlide.addText(slide.subtitle, {
      x: 0.75,
      y: 3.96,
      w: 10.8,
      h: 0.88,
      fontFace: FONT_FACE,
      fontSize: 14.5,
      color: isDark ? 'E7D9CB' : SLATE_600,
      valign: 'top',
    });
  }

  // KIDO signature divider
  pptxSlide.addShape('rect', { x: 0.75, y: 5.05, w: 1.6, h: 0.08, fill: { color: FPT_BLUE }, line: { width: 0 } });
  pptxSlide.addShape('rect', { x: 2.42, y: 5.05, w: 1.0, h: 0.08, fill: { color: FPT_ORANGE }, line: { width: 0 } });
  pptxSlide.addShape('rect', { x: 3.49, y: 5.05, w: 0.65, h: 0.08, fill: { color: FPT_NAVY }, line: { width: 0 } });

  if (slide.coverMeta) {
    const cols = [
      { label: 'ĐƠN VỊ', val: slide.coverMeta.university },
      { label: 'CHỦ ĐỀ / HỌC PHẦN', val: `${slide.coverMeta.course}${slide.coverMeta.courseCode ? ` (${slide.coverMeta.courseCode})` : ''}` },
      { label: 'GIẢNG VIÊN / PHỤ TRÁCH', val: slide.coverMeta.instructor },
      { label: 'NHÓM THỰC HIỆN', val: `${slide.coverMeta.group}${slide.coverMeta.date ? ` · ${slide.coverMeta.date}` : ''}` },
    ];
    cols.forEach((c, idx) => {
      const cx = 0.75 + idx * 2.95;
      pptxSlide.addText(c.label, {
        x: cx,
        y: 5.5,
        w: 2.8,
        h: 0.25,
        fontFace: FONT_FACE,
        fontSize: 8.5,
        bold: true,
        color: isDark ? 'D6C3B3' : SLATE_500,
      });
      pptxSlide.addText(c.val, {
        x: cx,
        y: 5.78,
        w: 2.8,
        h: 0.85,
        fontFace: FONT_FACE,
        fontSize: 10.5,
        bold: true,
        color: isDark ? WHITE : SLATE_900,
        valign: 'top',
      });
    });
  }
}

function renderSectionDividerSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  totalSlides: number,
  customLogoUrl?: string | null
): void {
  pptxSlide.background = { color: KIDO_DARK };
  addInnerHeaderAndTitle(pptxSlide, slide, totalSlides, customLogoUrl);

  const meta = slide.sectionMeta;
  pptxSlide.addText(meta?.chapterIndex ?? `0${slide.chapterNumber}`, {
    x: 0.65,
    y: 1.3,
    w: 3.2,
    h: 1.3,
    fontFace: FONT_FACE,
    fontSize: 72,
    bold: true,
    color: FPT_ORANGE,
    margin: 0,
  });

  pptxSlide.addText(slide.kicker.toUpperCase(), {
    x: 0.65,
    y: 2.65,
    w: 6.5,
    h: 0.3,
    fontFace: FONT_FACE,
    fontSize: 11,
    bold: true,
    color: 'F3C669',
  });

  pptxSlide.addText(slide.title, {
    x: 0.65,
    y: 3.05,
    w: 6.4,
    h: 1.75,
    fontFace: FONT_FACE,
    fontSize: 30,
    bold: true,
    color: WHITE,
    valign: 'top',
  });

  if (slide.subtitle) {
    pptxSlide.addText(slide.subtitle, {
      x: 0.65,
      y: 4.95,
      w: 6.3,
      h: 1.15,
      fontFace: FONT_FACE,
      fontSize: 13,
      color: 'E7D9CB',
      valign: 'top',
    });
  }

  // Right Roadmap Panel
  pptxSlide.addShape('roundRect', {
    x: 7.45,
    y: 1.25,
    w: 5.3,
    h: 5.5,
    rectRadius: 0.14,
    fill: { color: '3D2418' },
    line: { color: '5C3A21', width: 1 },
  });

  pptxSlide.addText(
    (meta?.sectionBadge ?? 'NỘI DUNG TRỌNG TÂM').toUpperCase(),
    {
      x: 7.8,
      y: 1.55,
      w: 4.6,
      h: 0.32,
      fontFace: FONT_FACE,
      fontSize: 10,
      bold: true,
      color: 'F3C669',
    }
  );

  const topics = meta?.topics ?? [];
  topics.forEach((topic, idx) => {
    const ty = 2.05 + idx * 0.92;
    pptxSlide.addShape('roundRect', {
      x: 7.8,
      y: ty,
      w: 0.42,
      h: 0.42,
      rectRadius: 0.08,
      fill: { color: idx === 0 ? FPT_BLUE : idx === 1 ? FPT_ORANGE : FPT_GREEN },
      line: { width: 0 },
    });
    pptxSlide.addText(`0${idx + 1}`, {
      x: 7.8,
      y: ty,
      w: 0.42,
      h: 0.42,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_FACE,
      fontSize: 11,
      bold: true,
      color: WHITE,
      margin: 0,
    });
    pptxSlide.addText(topic, {
      x: 8.38,
      y: ty - 0.03,
      w: 4.1,
      h: 0.78,
      fontFace: FONT_FACE,
      fontSize: 12,
      color: WHITE,
      valign: 'top',
    });
  });
}

function renderBigKpiSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  contentY: number
): void {
  const kpis = slide.kpis ?? [];
  const cols = kpis.length <= 3 ? kpis.length || 1 : 2;
  const rows = Math.ceil(kpis.length / cols);
  const gapX = 0.28;
  const gapY = 0.26;
  const totalW = 12.23;
  const totalH = 7.12 - contentY;
  const cardW = (totalW - gapX * (cols - 1)) / cols;
  const cardH = (totalH - gapY * (rows - 1)) / rows;

  kpis.forEach((kpi, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = 0.55 + col * (cardW + gapX);
    const y = contentY + row * (cardH + gapY);
    const accent = accentToHex(kpi.accent);

    pptxSlide.addShape('roundRect', {
      x,
      y,
      w: cardW,
      h: cardH,
      rectRadius: 0.12,
      fill: { color: WHITE },
      line: { color: SLATE_200, width: 1 },
    });
    pptxSlide.addShape('rect', {
      x,
      y,
      w: cardW,
      h: 0.09,
      fill: { color: accent },
      line: { width: 0 },
    });

    pptxSlide.addText(kpi.label.toUpperCase(), {
      x: x + 0.24,
      y: y + 0.2,
      w: cardW - 0.48,
      h: 0.28,
      fontFace: FONT_FACE,
      fontSize: 9.5,
      bold: true,
      color: SLATE_500,
    });

    pptxSlide.addText(kpi.value, {
      x: x + 0.24,
      y: y + 0.48,
      w: cardW - 0.48,
      h: 0.62,
      fontFace: FONT_FACE,
      fontSize: 28,
      bold: true,
      color: accent,
    });

    if (kpi.delta) {
      pptxSlide.addText(kpi.delta, {
        x: x + 0.24,
        y: y + 1.12,
        w: cardW - 0.48,
        h: 0.28,
        fontFace: FONT_FACE,
        fontSize: 10.5,
        bold: true,
        color: FPT_NAVY,
      });
    }

    pptxSlide.addText(kpi.detail, {
      x: x + 0.24,
      y: y + (kpi.delta ? 1.42 : 1.18),
      w: cardW - 0.48,
      h: Math.max(0.55, cardH - (kpi.delta ? 1.56 : 1.32)),
      fontFace: FONT_FACE,
      fontSize: 10.5,
      color: SLATE_700,
      valign: 'top',
    });
  });
}

function renderSplitImageSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  contentY: number,
  resolvedImages: Partial<Record<ImageAssetKey, string>>
): void {
  const media = slide.splitMedia;
  if (!media) return;

  const imgLeft = media.imagePosition === 'left';
  const imgX = imgLeft ? 0.55 : 7.45;
  const textX = imgLeft ? 6.15 : 0.55;
  const imgW = 5.33;
  const textW = 6.6;
  const availH = 7.12 - contentY;

  // Image card
  pptxSlide.addShape('roundRect', {
    x: imgX,
    y: contentY,
    w: imgW,
    h: availH,
    rectRadius: 0.14,
    fill: { color: FPT_NAVY },
    line: { color: SLATE_200, width: 1 },
  });

  const imgData = media.customImageUrl?.startsWith('data:image/')
    ? media.customImageUrl
    : resolvedImages[media.imageKey];
  if (imgData) {
    pptxSlide.addImage({
      data: imgData,
      x: imgX + 0.08,
      y: contentY + 0.08,
      w: imgW - 0.16,
      h: availH - 0.72,
      sizing: { type: 'cover', w: imgW - 0.16, h: availH - 0.72 },
    });
  } else {
    pptxSlide.addText(DEFAULT_IMAGE_ASSETS[media.imageKey]?.title ?? 'Hình ảnh KIDO', {
      x: imgX + 0.3,
      y: contentY + 1.4,
      w: imgW - 0.6,
      h: 1.0,
      align: 'center',
      fontFace: FONT_FACE,
      fontSize: 14,
      bold: true,
      color: WHITE,
    });
  }

  pptxSlide.addText(media.imageCaption, {
    x: imgX + 0.18,
    y: contentY + availH - 0.58,
    w: imgW - 0.36,
    h: 0.5,
    fontFace: FONT_FACE,
    fontSize: 9.5,
    color: 'E2E8F0',
    valign: 'middle',
  });

  // Bullets + optional callout
  const calloutH = media.callout ? 0.88 : 0;
  const bulletsAvailH = availH - calloutH - (media.callout ? 0.18 : 0);
  const bulletCount = media.bullets.length || 1;
  const gap = 0.14;
  const cardH = (bulletsAvailH - gap * (bulletCount - 1)) / bulletCount;

  media.bullets.forEach((b, idx) => {
    const by = contentY + idx * (cardH + gap);
    const barColor = idx % 3 === 0 ? FPT_BLUE : idx % 3 === 1 ? FPT_ORANGE : FPT_GREEN;

    pptxSlide.addShape('roundRect', {
      x: textX,
      y: by,
      w: textW,
      h: cardH,
      rectRadius: 0.1,
      fill: { color: WHITE },
      line: { color: SLATE_200, width: 1 },
    });
    pptxSlide.addShape('rect', {
      x: textX,
      y: by + 0.08,
      w: 0.08,
      h: cardH - 0.16,
      fill: { color: barColor },
      line: { width: 0 },
    });

    pptxSlide.addText(b.heading, {
      x: textX + 0.24,
      y: by + 0.1,
      w: textW - 0.36,
      h: 0.28,
      fontFace: FONT_FACE,
      fontSize: 11.5,
      bold: true,
      color: FPT_NAVY,
      margin: 0,
    });
    pptxSlide.addText(b.text, {
      x: textX + 0.24,
      y: by + 0.38,
      w: textW - 0.36,
      h: Math.max(0.42, cardH - 0.44),
      fontFace: FONT_FACE,
      fontSize: 10,
      color: SLATE_700,
      valign: 'top',
      margin: 0,
    });
  });

  if (media.callout) {
    const cy = contentY + availH - calloutH;
    pptxSlide.addShape('roundRect', {
      x: textX,
      y: cy,
      w: textW,
      h: calloutH,
      rectRadius: 0.1,
      fill: { color: FPT_NAVY },
      line: { width: 0 },
    });
    pptxSlide.addText(media.callout.label.toUpperCase(), {
      x: textX + 0.24,
      y: cy + 0.12,
      w: textW - 2.6,
      h: 0.62,
      fontFace: FONT_FACE,
      fontSize: 9.5,
      bold: true,
      color: 'CBD5E1',
      valign: 'middle',
    });
    pptxSlide.addText(media.callout.value, {
      x: textX + textW - 2.4,
      y: cy + 0.12,
      w: 2.2,
      h: 0.62,
      align: 'right',
      fontFace: FONT_FACE,
      fontSize: 16,
      bold: true,
      color: accentToHex(media.callout.accent),
      valign: 'middle',
    });
  }
}

function renderInteractiveTabsSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  contentY: number
): void {
  const tabs = slide.tabs ?? [];
  if (tabs.length === 0) return;

  // Render ALL tabs simultaneously in a clean grid so no interactive tab content is lost in PowerPoint
  const cols = tabs.length <= 3 ? tabs.length : Math.ceil(tabs.length / 2);
  const rows = tabs.length <= 3 ? 1 : 2;
  const gapX = 0.22;
  const gapY = 0.22;
  const totalW = 12.23;
  const totalH = 7.12 - contentY;
  const cardW = (totalW - gapX * (cols - 1)) / cols;
  const cardH = (totalH - gapY * (rows - 1)) / rows;

  tabs.forEach((tab, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = 0.55 + col * (cardW + gapX);
    const y = contentY + row * (cardH + gapY);
    const accent = accentToHex(tab.accent);

    pptxSlide.addShape('roundRect', {
      x,
      y,
      w: cardW,
      h: cardH,
      rectRadius: 0.12,
      fill: { color: WHITE },
      line: { color: SLATE_200, width: 1 },
    });
    pptxSlide.addShape('rect', {
      x,
      y,
      w: cardW,
      h: 0.08,
      fill: { color: accent },
      line: { width: 0 },
    });

    pptxSlide.addText(tab.label, {
      x: x + 0.18,
      y: y + 0.14,
      w: cardW - 0.36,
      h: 0.32,
      fontFace: FONT_FACE,
      fontSize: rows === 1 ? 13 : 11.5,
      bold: true,
      color: FPT_NAVY,
      margin: 0,
    });

    pptxSlide.addText(`${tab.metricValue} · ${tab.metricLabel}`, {
      x: x + 0.18,
      y: y + 0.46,
      w: cardW - 0.36,
      h: 0.3,
      fontFace: FONT_FACE,
      fontSize: rows === 1 ? 11.5 : 10,
      bold: true,
      color: accent,
      margin: 0,
    });

    const bodyLines = [
      tab.summary,
      ...tab.bullets.map((b) => `• ${b}`),
    ].join('\n');

    pptxSlide.addText(bodyLines, {
      x: x + 0.18,
      y: y + 0.8,
      w: cardW - 0.36,
      h: Math.max(0.8, cardH - 0.9),
      fontFace: FONT_FACE,
      fontSize: rows === 1 ? 10 : 8.8,
      color: SLATE_700,
      valign: 'top',
      margin: 0,
    });
  });
}

function renderProcessTimelineSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  contentY: number
): void {
  const tl = slide.timeline;
  if (!tl) return;

  const hasBottom = Boolean(tl.teamList?.length || tl.footerNote);
  const stepsH = hasBottom ? 3.25 : 7.05 - contentY;
  const count = tl.steps.length || 1;
  const gap = 0.2;
  const cardW = (12.23 - gap * (count - 1)) / count;

  tl.steps.forEach((step, idx) => {
    const x = 0.55 + idx * (cardW + gap);
    const accent = accentToHex(step.accent);

    pptxSlide.addShape('roundRect', {
      x,
      y: contentY,
      w: cardW,
      h: stepsH,
      rectRadius: 0.12,
      fill: { color: WHITE },
      line: { color: SLATE_200, width: 1 },
    });
    pptxSlide.addShape('rect', {
      x,
      y: contentY,
      w: cardW,
      h: 0.09,
      fill: { color: accent },
      line: { width: 0 },
    });

    pptxSlide.addText(step.marker, {
      x: x + 0.16,
      y: contentY + 0.18,
      w: cardW - 0.32,
      h: 0.28,
      fontFace: FONT_FACE,
      fontSize: 10.5,
      bold: true,
      color: accent,
    });

    pptxSlide.addText(step.title, {
      x: x + 0.16,
      y: contentY + 0.48,
      w: cardW - 0.32,
      h: 0.58,
      fontFace: FONT_FACE,
      fontSize: count >= 5 ? 11.5 : 12.5,
      bold: true,
      color: FPT_NAVY,
      valign: 'top',
    });

    if (step.metric) {
      pptxSlide.addText(step.metric, {
        x: x + 0.16,
        y: contentY + 1.1,
        w: cardW - 0.32,
        h: 0.32,
        fontFace: FONT_FACE,
        fontSize: 11,
        bold: true,
        color: FPT_ORANGE,
      });
    }

    pptxSlide.addText(step.subtitle, {
      x: x + 0.16,
      y: contentY + (step.metric ? 1.46 : 1.12),
      w: cardW - 0.32,
      h: Math.max(0.8, stepsH - (step.metric ? 1.58 : 1.24)),
      fontFace: FONT_FACE,
      fontSize: count >= 5 ? 9.5 : 10,
      color: SLATE_700,
      valign: 'top',
    });
  });

  const bottomY = contentY + stepsH + 0.22;
  const bottomH = 7.12 - bottomY;

  if (tl.teamList && tl.teamList.length > 0 && bottomH > 0.6) {
    const rows: PptxGenJS.TableRow[] = [
      [
        { text: 'Thành viên nhóm', options: { bold: true, color: WHITE, fill: { color: FPT_NAVY } } },
        { text: 'MSSV', options: { bold: true, color: WHITE, fill: { color: FPT_NAVY } } },
        { text: 'Phụ trách nội dung', options: { bold: true, color: WHITE, fill: { color: FPT_NAVY } } },
      ],
      ...tl.teamList.map((m, i) => {
        const bg = i % 2 === 0 ? WHITE : FPT_SURFACE;
        return [
          { text: m.name, options: { bold: true, color: SLATE_900, fill: { color: bg } } },
          { text: m.mssv, options: { color: SLATE_700, fill: { color: bg } } },
          { text: m.role ?? '', options: { color: SLATE_700, fill: { color: bg } } },
        ];
      }),
    ];
    pptxSlide.addTable(rows, {
      x: 0.55,
      y: bottomY,
      w: 12.23,
      colW: [3.4, 2.2, 6.63],
      fontFace: FONT_FACE,
      fontSize: 9,
      border: { pt: 0.5, color: SLATE_200 },
      margin: [3, 6, 3, 6],
    });
  } else if (tl.footerNote && bottomH > 0.4) {
    pptxSlide.addShape('roundRect', {
      x: 0.55,
      y: bottomY,
      w: 12.23,
      h: Math.min(1.15, bottomH),
      rectRadius: 0.1,
      fill: { color: FPT_NAVY },
      line: { width: 0 },
    });
    pptxSlide.addText(tl.footerNote, {
      x: 0.8,
      y: bottomY + 0.1,
      w: 11.73,
      h: Math.min(0.95, bottomH - 0.2),
      fontFace: FONT_FACE,
      fontSize: 10.5,
      color: WHITE,
      valign: 'middle',
    });
  }
}

function renderDataChartSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  contentY: number,
  capturedChartImage?: string
): void {
  const chartPayload = slide.chart;
  if (!chartPayload) return;

  const { config, insights } = chartPayload;
  const chartX = 0.55;
  const chartW = 7.75;
  const chartH = 7.12 - contentY;

  // Chart frame card
  pptxSlide.addShape('roundRect', {
    x: chartX,
    y: contentY,
    w: chartW,
    h: chartH,
    rectRadius: 0.12,
    fill: { color: WHITE },
    line: { color: SLATE_200, width: 1 },
  });

  // In Editable Mode 2 with browser DOM capture, embed the crisp 2x PNG of the chart so axes/labels never break
  if (capturedChartImage && capturedChartImage.startsWith('data:image/')) {
    pptxSlide.addImage({
      data: capturedChartImage,
      x: chartX + 0.12,
      y: contentY + 0.12,
      w: chartW - 0.24,
      h: chartH - 0.24,
      sizing: { type: 'contain', w: chartW - 0.24, h: chartH - 0.24 },
    });
  } else if (config.kind === 'waterfall') {
    // Draw crisp native waterfall bars with value labels
    const values = config.series[0]?.values ?? [];
    const labels = config.labels;
    const minVal = Math.min(0, ...values);
    const maxVal = Math.max(0, ...values);
    const span = maxVal - minVal || 1;
    const plotX = chartX + 0.4;
    const plotY = contentY + 0.45;
    const plotW = chartW - 0.8;
    const plotH = chartH - 1.35;
    const zeroY = plotY + (maxVal / span) * plotH;

    // Zero baseline
    pptxSlide.addShape('rect', {
      x: plotX,
      y: zeroY,
      w: plotW,
      h: 0.02,
      fill: { color: SLATE_500 },
      line: { width: 0 },
    });

    const barGap = 0.16;
    const barW = (plotW - barGap * (values.length - 1)) / Math.max(1, values.length);

    values.forEach((v, idx) => {
      const bx = plotX + idx * (barW + barGap);
      const bh = Math.max(0.12, (Math.abs(v) / span) * plotH);
      const by = v >= 0 ? zeroY - bh : zeroY;
      const isTotal = idx === 0 || idx === values.length - 1;
      const fill = isTotal ? FPT_NAVY : v >= 0 ? FPT_GREEN : FPT_ORANGE;

      pptxSlide.addShape('roundRect', {
        x: bx,
        y: by,
        w: barW,
        h: bh,
        rectRadius: 0.06,
        fill: { color: fill },
        line: { width: 0 },
      });

      pptxSlide.addText(v.toLocaleString('vi-VN'), {
        x: bx - 0.08,
        y: v >= 0 ? Math.max(contentY + 0.1, by - 0.28) : by + bh + 0.04,
        w: barW + 0.16,
        h: 0.24,
        align: 'center',
        fontFace: FONT_FACE,
        fontSize: 9,
        bold: true,
        color: fill,
        margin: 0,
      });

      pptxSlide.addText(labels[idx] ?? '', {
        x: bx - 0.08,
        y: contentY + chartH - 0.82,
        w: barW + 0.16,
        h: 0.45,
        align: 'center',
        valign: 'top',
        fontFace: FONT_FACE,
        fontSize: 8.2,
        color: SLATE_700,
        margin: 0,
      });
    });
  } else if (config.kind === 'donut') {
    const firstSeries = config.series[0];
    const donutData = [
      {
        name: firstSeries?.name ?? 'Tỷ trọng',
        labels: config.labels,
        values: (firstSeries?.values ?? []).map((v) => Math.max(0.01, Math.abs(v))),
      },
    ];
    const donutPalette = [FPT_BLUE, FPT_ORANGE, FPT_GREEN, FPT_NAVY, 'B87D14', '8B5E3C'];
    pptxSlide.addChart('doughnut', donutData, {
      x: chartX + 0.25,
      y: contentY + 0.16,
      w: chartW - 0.5,
      h: chartH - (config.footnote ? 0.62 : 0.28),
      chartColors: config.labels.map((_, i) => donutPalette[i % donutPalette.length]),
      holeSize: 58,
      showLegend: true,
      legendPos: 'r',
      legendFontSize: 9.5,
      showPercent: true,
      showValue: false,
      dataLabelFontSize: 9,
      dataLabelColor: WHITE,
    });
  } else {
    // Real native PowerPoint chart!
    const chartData = config.series.map((s) => ({
      name: s.name,
      labels: config.labels,
      values: s.values,
    }));
    const chartColors = config.series.map((s) => sanitizeHex(s.color, FPT_BLUE));

    const chartType = config.kind === 'line' ? 'line' : 'bar';
    const barDir = config.kind === 'horizontal-bar' ? 'bar' : 'col';
    const barGrouping =
      config.kind === 'stacked-100'
        ? 'percentStacked'
        : config.kind === 'stacked-bar'
          ? 'stacked'
          : 'clustered';

    pptxSlide.addChart(chartType, chartData, {
      x: chartX + 0.18,
      y: contentY + 0.16,
      w: chartW - 0.36,
      h: chartH - (config.footnote ? 0.62 : 0.28),
      chartColors,
      barDir,
      barGrouping,
      showLegend: config.series.length > 1,
      legendPos: 't',
      legendFontSize: 9,
      showValue: true,
      dataLabelFontSize: 8,
      dataLabelColor: SLATE_900,
      catAxisLabelFontSize: 8.5,
      catAxisLabelColor: SLATE_600,
      valAxisLabelFontSize: 8.5,
      valAxisLabelColor: SLATE_600,
      valGridLine: { color: SLATE_200, style: 'dash', size: 0.5 },
      lineSize: 2.5,
      lineDataSymbolSize: 6,
    });
  }

  if (config.footnote && !capturedChartImage) {
    pptxSlide.addText(config.footnote, {
      x: chartX + 0.2,
      y: contentY + chartH - 0.44,
      w: chartW - 0.4,
      h: 0.36,
      fontFace: FONT_FACE,
      fontSize: 8.2,
      italic: true,
      color: SLATE_500,
      valign: 'middle',
      margin: 0,
    });
  }

  // Right column: 3 insight cards
  const insX = chartX + chartW + 0.24;
  const insW = 12.78 - insX;
  const count = insights.length || 1;
  const gap = 0.18;
  const insH = (chartH - gap * (count - 1)) / count;

  insights.forEach((ins, idx) => {
    const iy = contentY + idx * (insH + gap);
    const accent = accentToHex(ins.accent);

    pptxSlide.addShape('roundRect', {
      x: insX,
      y: iy,
      w: insW,
      h: insH,
      rectRadius: 0.12,
      fill: { color: WHITE },
      line: { color: SLATE_200, width: 1 },
    });
    pptxSlide.addShape('rect', {
      x: insX,
      y: iy + 0.08,
      w: 0.08,
      h: insH - 0.16,
      fill: { color: accent },
      line: { width: 0 },
    });

    pptxSlide.addText(ins.label.toUpperCase(), {
      x: insX + 0.2,
      y: iy + 0.12,
      w: insW - 0.32,
      h: 0.22,
      fontFace: FONT_FACE,
      fontSize: 8.5,
      bold: true,
      color: SLATE_500,
      margin: 0,
    });
    pptxSlide.addText(ins.value, {
      x: insX + 0.2,
      y: iy + 0.35,
      w: insW - 0.32,
      h: 0.36,
      fontFace: FONT_FACE,
      fontSize: 16,
      bold: true,
      color: accent,
      margin: 0,
    });
    pptxSlide.addText(ins.text, {
      x: insX + 0.2,
      y: iy + 0.72,
      w: insW - 0.32,
      h: Math.max(0.55, insH - 0.8),
      fontFace: FONT_FACE,
      fontSize: 9.2,
      color: SLATE_700,
      valign: 'top',
      margin: 0,
    });
  });
}

function renderComparisonGridSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  contentY: number
): void {
  const comp = slide.comparison;
  if (!comp) return;

  const cols = comp.columns;
  const colGap = 0.28;
  const takeawayH = 0.82;
  const colH = 7.12 - contentY - takeawayH - 0.2;
  const colW = (12.23 - colGap * (cols.length - 1)) / Math.max(1, cols.length);

  cols.forEach((col, cIdx) => {
    const cx = 0.55 + cIdx * (colW + colGap);
    const accent = accentToHex(col.accent);

    pptxSlide.addShape('roundRect', {
      x: cx,
      y: contentY,
      w: colW,
      h: colH,
      rectRadius: 0.12,
      fill: { color: WHITE },
      line: { color: SLATE_200, width: 1 },
    });
    pptxSlide.addShape('rect', {
      x: cx,
      y: contentY,
      w: colW,
      h: 0.56,
      fill: { color: accent },
      line: { width: 0 },
    });

    pptxSlide.addText(
      col.subheading ? `${col.heading} — ${col.subheading}` : col.heading,
      {
        x: cx + 0.2,
        y: contentY + 0.08,
        w: colW - 0.4,
        h: 0.4,
        fontFace: FONT_FACE,
        fontSize: 12,
        bold: true,
        color: WHITE,
        valign: 'middle',
        margin: 0,
      }
    );

    const rowCount = col.rows.length || 1;
    const rowH = (colH - 0.74) / rowCount;
    col.rows.forEach((r, rIdx) => {
      const ry = contentY + 0.66 + rIdx * rowH;
      if (rIdx > 0) {
        pptxSlide.addShape('rect', {
          x: cx + 0.2,
          y: ry,
          w: colW - 0.4,
          h: 0.01,
          fill: { color: SLATE_200 },
          line: { width: 0 },
        });
      }
      pptxSlide.addText(r.label, {
        x: cx + 0.2,
        y: ry + 0.06,
        w: colW * 0.58,
        h: 0.28,
        fontFace: FONT_FACE,
        fontSize: 10,
        bold: true,
        color: FPT_NAVY,
        margin: 0,
      });
      pptxSlide.addText(r.value, {
        x: cx + colW * 0.58,
        y: ry + 0.06,
        w: colW * 0.42 - 0.2,
        h: 0.28,
        align: 'right',
        fontFace: FONT_FACE,
        fontSize: 10.5,
        bold: true,
        color: accent,
        margin: 0,
      });
      if (r.note) {
        pptxSlide.addText(r.note, {
          x: cx + 0.2,
          y: ry + 0.34,
          w: colW - 0.4,
          h: Math.max(0.32, rowH - 0.38),
          fontFace: FONT_FACE,
          fontSize: 8.8,
          color: SLATE_600,
          valign: 'top',
          margin: 0,
        });
      }
    });
  });

  // Key takeaway bar
  const ty = 7.12 - takeawayH;
  pptxSlide.addShape('roundRect', {
    x: 0.55,
    y: ty,
    w: 12.23,
    h: takeawayH,
    rectRadius: 0.1,
    fill: { color: FPT_NAVY },
    line: { width: 0 },
  });
  pptxSlide.addText(`KẾT LUẬN: ${comp.keyTakeaway}`, {
    x: 0.8,
    y: ty + 0.08,
    w: 11.73,
    h: takeawayH - 0.16,
    fontFace: FONT_FACE,
    fontSize: 10,
    bold: true,
    color: WHITE,
    valign: 'middle',
  });
}

function renderEcosystemMatrixSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  contentY: number
): void {
  const mx = slide.matrix;
  if (!mx) return;

  const rowCount = mx.table.rows.length;
  const colCount = mx.table.headers.length;
  const highlightRows = new Set(mx.table.highlightRows ?? []);
  const numericCols = new Set(mx.table.numericCols ?? []);
  const isDense = Boolean(mx.table.compact) || rowCount >= 8 || colCount >= 7;
  const summaryH = rowCount >= 10 ? 1.0 : 1.18;
  const fontSize = rowCount >= 11 ? 7.0 : rowCount >= 8 || colCount >= 7 ? 7.8 : colCount >= 6 ? 8.4 : 9.0;

  const tableRows: PptxGenJS.TableRow[] = [
    mx.table.headers.map((h, cIdx) => ({
      text: h,
      options: {
        bold: true,
        color: WHITE,
        fill: { color: cIdx === mx.table.highlightCol ? FPT_BLUE : FPT_NAVY },
        align: (numericCols.has(cIdx) ? 'right' : 'left') as 'left' | 'right',
      },
    })),
    ...mx.table.rows.map((row, rIdx) => {
      const isHighlightRow = highlightRows.has(rIdx);
      const bg = isHighlightRow ? 'FEF2F2' : rIdx % 2 === 0 ? WHITE : FPT_SURFACE;
      return row.map((cell, cIdx) => ({
        text: cell,
        options: {
          bold: isHighlightRow || cIdx === 0 || cIdx === mx.table.highlightCol,
          color: cIdx === mx.table.highlightCol ? FPT_BLUE : isHighlightRow ? FPT_NAVY : SLATE_900,
          fill: { color: bg },
          align: (numericCols.has(cIdx) ? 'right' : 'left') as 'left' | 'right',
        },
      }));
    }),
  ];

  pptxSlide.addTable(tableRows, {
    x: 0.55,
    y: contentY,
    w: 12.23,
    fontFace: FONT_FACE,
    fontSize,
    border: { pt: 0.5, color: SLATE_200 },
    margin: isDense ? [2, 4, 2, 4] : [4, 6, 4, 6],
    autoPage: false,
  });

  if (mx.table.footnote) {
    const sy = 7.12 - summaryH;
    pptxSlide.addText(mx.table.footnote, {
      x: 0.55,
      y: sy - 0.24,
      w: 12.23,
      h: 0.2,
      fontFace: FONT_FACE,
      fontSize: 7.5,
      italic: true,
      color: SLATE_500,
      margin: 0,
    });
  }

  // Bottom summary points
  const pts = mx.summaryPoints;
  if (pts.length > 0) {
    const sy = 7.12 - summaryH;
    const gap = 0.18;
    const pw = (12.23 - gap * (pts.length - 1)) / pts.length;
    pts.forEach((pt, idx) => {
      const px = 0.55 + idx * (pw + gap);
      const bar = idx === 0 ? FPT_BLUE : idx === 1 ? FPT_ORANGE : FPT_GREEN;
      pptxSlide.addShape('roundRect', {
        x: px,
        y: sy,
        w: pw,
        h: summaryH,
        rectRadius: 0.1,
        fill: { color: WHITE },
        line: { color: SLATE_200, width: 1 },
      });
      pptxSlide.addShape('rect', {
        x: px,
        y: sy,
        w: pw,
        h: 0.06,
        fill: { color: bar },
        line: { width: 0 },
      });
      pptxSlide.addText(pt, {
        x: px + 0.14,
        y: sy + 0.12,
        w: pw - 0.28,
        h: summaryH - 0.18,
        fontFace: FONT_FACE,
        fontSize: rowCount >= 10 ? 8.2 : 8.8,
        color: SLATE_700,
        valign: 'top',
      });
    });
  }
}

function renderAudienceQuizSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  contentY: number
): void {
  const quiz = slide.quiz;
  if (!quiz) return;

  // Prompt banner
  pptxSlide.addShape('roundRect', {
    x: 0.55,
    y: contentY,
    w: 12.23,
    h: 1.12,
    rectRadius: 0.12,
    fill: { color: FPT_NAVY },
    line: { width: 0 },
  });
  pptxSlide.addText(quiz.prompt, {
    x: 0.8,
    y: contentY + 0.12,
    w: 11.73,
    h: 0.55,
    fontFace: FONT_FACE,
    fontSize: 13.5,
    bold: true,
    color: WHITE,
    margin: 0,
  });
  pptxSlide.addText(quiz.context, {
    x: 0.8,
    y: contentY + 0.68,
    w: 11.73,
    h: 0.34,
    fontFace: FONT_FACE,
    fontSize: 9.5,
    color: 'CBD5E1',
    margin: 0,
  });

  // 2x2 Options
  const optStartY = contentY + 1.3;
  const optH = 1.25;
  const gapX = 0.24;
  const gapY = 0.18;
  const optW = (12.23 - gapX) / 2;

  quiz.options.forEach((opt, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ox = 0.55 + col * (optW + gapX);
    const oy = optStartY + row * (optH + gapY);

    pptxSlide.addShape('roundRect', {
      x: ox,
      y: oy,
      w: optW,
      h: optH,
      rectRadius: 0.1,
      fill: { color: WHITE },
      line: { color: opt.isCorrect ? FPT_GREEN : SLATE_200, width: opt.isCorrect ? 1.5 : 1 },
    });

    pptxSlide.addText(
      `${opt.id}. ${opt.label}${opt.isCorrect ? '  [Đáp án đúng]' : ''}`,
      {
        x: ox + 0.2,
        y: oy + 0.14,
        w: optW - 0.4,
        h: 0.34,
        fontFace: FONT_FACE,
        fontSize: 11,
        bold: true,
        color: opt.isCorrect ? FPT_GREEN : FPT_NAVY,
        margin: 0,
      }
    );
    pptxSlide.addText(opt.detail, {
      x: ox + 0.2,
      y: oy + 0.5,
      w: optW - 0.4,
      h: 0.65,
      fontFace: FONT_FACE,
      fontSize: 9.5,
      color: SLATE_700,
      valign: 'top',
      margin: 0,
    });
  });

  // Explanation box
  const expY = optStartY + 2 * (optH + gapY) + 0.06;
  const expH = Math.max(0.7, 7.12 - expY);
  pptxSlide.addShape('roundRect', {
    x: 0.55,
    y: expY,
    w: 12.23,
    h: expH,
    rectRadius: 0.1,
    fill: { color: 'ECFDF5' },
    line: { color: FPT_GREEN, width: 1 },
  });
  pptxSlide.addText(`GIẢI THÍCH: ${quiz.explanation}`, {
    x: 0.78,
    y: expY + 0.08,
    w: 11.77,
    h: expH - 0.16,
    fontFace: FONT_FACE,
    fontSize: 9.8,
    color: FPT_NAVY,
    valign: 'middle',
  });
}

function renderQuoteSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  contentY: number
): void {
  const q = slide.quote;
  if (!q) return;

  pptxSlide.addShape('rect', { x: 0.55, y: contentY + 0.1, w: 12.23, h: 0.03, fill: { color: FPT_BLUE }, line: { width: 0 } });
  pptxSlide.addText(`“${q.statement}”`, {
    x: 0.75,
    y: contentY + 0.28,
    w: 11.83,
    h: 1.85,
    fontFace: FONT_FACE,
    fontSize: 19,
    italic: true,
    bold: true,
    color: FPT_NAVY,
    valign: 'middle',
  });
  pptxSlide.addText(`— ${q.attribution}`, {
    x: 0.75,
    y: contentY + 2.18,
    w: 11.83,
    h: 0.34,
    fontFace: FONT_FACE,
    fontSize: 11,
    bold: true,
    color: FPT_ORANGE,
  });
  pptxSlide.addShape('rect', { x: 0.55, y: contentY + 2.6, w: 12.23, h: 0.02, fill: { color: SLATE_200 }, line: { width: 0 } });

  const py = contentY + 2.82;
  const ph = 7.12 - py;
  const gap = 0.24;
  const pw = (12.23 - gap * (q.pillars.length - 1)) / Math.max(1, q.pillars.length);

  q.pillars.forEach((p, idx) => {
    const px = 0.55 + idx * (pw + gap);
    const accent = accentToHex(p.accent);

    pptxSlide.addShape('roundRect', {
      x: px,
      y: py,
      w: pw,
      h: ph,
      rectRadius: 0.12,
      fill: { color: WHITE },
      line: { color: SLATE_200, width: 1 },
    });
    pptxSlide.addShape('rect', {
      x: px,
      y: py,
      w: pw,
      h: 0.08,
      fill: { color: accent },
      line: { width: 0 },
    });
    pptxSlide.addText(p.title, {
      x: px + 0.2,
      y: py + 0.18,
      w: pw - 0.4,
      h: 0.34,
      fontFace: FONT_FACE,
      fontSize: 12,
      bold: true,
      color: FPT_NAVY,
      margin: 0,
    });
    pptxSlide.addText(p.detail, {
      x: px + 0.2,
      y: py + 0.56,
      w: pw - 0.4,
      h: Math.max(0.7, ph - 0.68),
      fontFace: FONT_FACE,
      fontSize: 10,
      color: SLATE_700,
      valign: 'top',
      margin: 0,
    });
  });
}

function renderClosingSlide(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  totalSlides: number,
  customLogoUrl?: string | null
): void {
  pptxSlide.background = { color: KIDO_DARK };
  addInnerHeaderAndTitle(pptxSlide, slide, totalSlides, customLogoUrl);

  const cl = slide.closing;
  pptxSlide.addText(slide.kicker.toUpperCase(), {
    x: 0.6,
    y: 0.82,
    w: 12.1,
    h: 0.26,
    fontFace: FONT_FACE,
    fontSize: 10,
    bold: true,
    color: 'F3C669',
  });
  pptxSlide.addText(slide.title, {
    x: 0.6,
    y: 1.08,
    w: 12.1,
    h: 0.58,
    fontFace: FONT_FACE,
    fontSize: 24,
    bold: true,
    color: WHITE,
  });
  if (slide.subtitle) {
    pptxSlide.addText(slide.subtitle, {
      x: 0.6,
      y: 1.66,
      w: 12.1,
      h: 0.44,
      fontFace: FONT_FACE,
      fontSize: 11.5,
      color: 'E7D9CB',
    });
  }

  if (!cl) return;

  // 3 Action Pillars
  const gap = 0.22;
  const pw = (12.13 - gap * 2) / 3;
  cl.actionPillars.forEach((p, idx) => {
    const px = 0.6 + idx * (pw + gap);
    const accent = accentToHex(p.accent);
    pptxSlide.addShape('roundRect', {
      x: px,
      y: 2.24,
      w: pw,
      h: 1.78,
      rectRadius: 0.12,
      fill: { color: '3D2418' },
      line: { color: '5C3A21', width: 1 },
    });
    pptxSlide.addShape('rect', {
      x: px,
      y: 2.24,
      w: pw,
      h: 0.08,
      fill: { color: accent },
      line: { width: 0 },
    });
    pptxSlide.addText(p.title, {
      x: px + 0.18,
      y: 2.42,
      w: pw - 0.36,
      h: 0.34,
      fontFace: FONT_FACE,
      fontSize: 11.5,
      bold: true,
      color: WHITE,
    });
    pptxSlide.addText(p.detail, {
      x: px + 0.18,
      y: 2.8,
      w: pw - 0.36,
      h: 1.12,
      fontFace: FONT_FACE,
      fontSize: 9.5,
      color: 'E7D9CB',
      valign: 'top',
    });
  });

  // References & Team bottom columns
  pptxSlide.addText(`TÀI LIỆU THAM KHẢO (${cl.references.length} NGUỒN)`, {
    x: 0.6,
    y: 4.18,
    w: 7.75,
    h: 0.26,
    fontFace: FONT_FACE,
    fontSize: 9.2,
    bold: true,
    color: 'F3C669',
  });
  if (cl.references.length > 8) {
    const mid = Math.ceil(cl.references.length / 2);
    const leftRefs = cl.references.slice(0, mid).map((r, i) => `${i + 1}. ${r}`).join('\n');
    const rightRefs = cl.references.slice(mid).map((r, i) => `${mid + i + 1}. ${r}`).join('\n');
    pptxSlide.addText(leftRefs, {
      x: 0.6,
      y: 4.46,
      w: 3.82,
      h: 2.74,
      fontFace: FONT_FACE,
      fontSize: 6.4,
      color: 'F5ECE3',
      valign: 'top',
      margin: 0,
    });
    pptxSlide.addText(rightRefs, {
      x: 4.54,
      y: 4.46,
      w: 3.82,
      h: 2.74,
      fontFace: FONT_FACE,
      fontSize: 6.4,
      color: 'F5ECE3',
      valign: 'top',
      margin: 0,
    });
  } else {
    pptxSlide.addText(
      cl.references.map((r, i) => `${i + 1}. ${r}`).join('\n'),
      {
        x: 0.6,
        y: 4.46,
        w: 7.75,
        h: 2.74,
        fontFace: FONT_FACE,
        fontSize: 8.6,
        color: 'F5ECE3',
        valign: 'top',
        margin: 0,
      }
    );
  }

  pptxSlide.addText('NHÓM THỰC HIỆN · TẬP ĐOÀN KIDO', {
    x: 8.55,
    y: 4.18,
    w: 4.18,
    h: 0.26,
    fontFace: FONT_FACE,
    fontSize: 9.2,
    bold: true,
    color: 'F3C669',
  });
  pptxSlide.addText(
    `${cl.teamMembers.map((m) => `• ${m}`).join('\n')}\n\n${cl.contactNote}`,
    {
      x: 8.55,
      y: 4.46,
      w: 4.18,
      h: 2.74,
      fontFace: FONT_FACE,
      fontSize: cl.teamMembers.length >= 7 ? 7.8 : 8.8,
      color: 'E2E8F0',
      valign: 'top',
      margin: 0,
    }
  );
}

function renderFreeformBlocks(
  pptxSlide: PptxGenJS.Slide,
  slide: SlideData,
  resolvedImages: Partial<Record<ImageAssetKey, string>>,
  capturedFreeBlocks?: Record<string, string>
): void {
  const blocks = slide.freeBlocks ?? [];
  if (blocks.length === 0) return;

  // Map 1280x720 px freeform coordinates into our 13.333x7.5 virtual grid (auto-scaled 0.75 -> 10x5.625")
  const pxToVirtualX = 13.333 / EXPORT_STAGE_WIDTH;
  const pxToVirtualY = 7.5 / EXPORT_STAGE_HEIGHT;

  for (const blk of blocks) {
    const bx = Math.max(0.55, Math.min(11.8, blk.x * pxToVirtualX));
    const by = Math.max(0.7, Math.min(6.4, blk.y * pxToVirtualY));
    const bw = Math.max(1.2, Math.min(12.2 - bx, blk.width * pxToVirtualX));
    const bh = Math.max(0.7, Math.min(7.1 - by, blk.height * pxToVirtualY));

    const capturedPng = capturedFreeBlocks?.[blk.id];
    if (capturedPng && capturedPng.startsWith('data:image/')) {
      pptxSlide.addImage({
        data: capturedPng,
        x: bx,
        y: by,
        w: bw,
        h: bh,
        sizing: { type: 'contain', w: bw, h: bh },
      });
      continue;
    }

    if (blk.kind === 'text' && blk.text) {
      pptxSlide.addShape('roundRect', {
        x: bx,
        y: by,
        w: bw,
        h: bh,
        rectRadius: 0.1,
        fill: { color: WHITE },
        line: { color: SLATE_200, width: 1 },
      });
      pptxSlide.addText(blk.text, {
        x: bx + 0.14,
        y: by + 0.1,
        w: bw - 0.28,
        h: bh - 0.2,
        fontFace: FONT_FACE,
        fontSize: 10.5,
        bold: Boolean(blk.textStyle?.bold),
        color: sanitizeHex(blk.textStyle?.color, FPT_NAVY),
        align: blk.textStyle?.align ?? 'left',
        valign: 'top',
      });
    } else if (blk.kind === 'image' || blk.kind === 'gif') {
      const imgData = blk.customImageUrl?.startsWith('data:image/')
        ? blk.customImageUrl
        : blk.gifUrl?.startsWith('data:image/')
          ? blk.gifUrl
          : blk.imageKey
            ? resolvedImages[blk.imageKey]
            : undefined;
      if (imgData) {
        pptxSlide.addImage({
          data: imgData,
          x: bx,
          y: by,
          w: bw,
          h: bh,
          sizing: { type: blk.imageFit === 'contain' ? 'contain' : 'cover', w: bw, h: bh },
        });
      }
    } else if (blk.kind === 'table' && blk.tableData) {
      const { title, headers, rows } = blk.tableData;
      let tableY = by;
      let tableH = bh;
      if (title && title.trim()) {
        pptxSlide.addText(title.trim(), {
          x: bx,
          y: by,
          w: bw,
          h: 0.34,
          fontFace: FONT_FACE,
          fontSize: 11,
          bold: true,
          color: FPT_NAVY,
          valign: 'middle',
        });
        tableY = by + 0.36;
        tableH = Math.max(0.6, bh - 0.36);
      }

      const tableRows: PptxGenJS.TableRow[] = [
        headers.map((h) => ({
          text: h,
          options: {
            bold: true,
            color: WHITE,
            fill: { color: FPT_NAVY },
            fontFace: FONT_FACE,
            fontSize: 9.5,
            align: 'left' as const,
            valign: 'middle' as const,
            margin: [4, 6, 4, 6] as [number, number, number, number],
          },
        })),
        ...rows.map((row, rIdx) =>
          headers.map((_, cIdx) => ({
            text: row[cIdx] ?? '',
            options: {
              bold: cIdx === 0,
              color: FPT_NAVY,
              fill: { color: rIdx % 2 === 1 ? 'F8FAFC' : WHITE },
              fontFace: FONT_FACE,
              fontSize: 9,
              align: 'left' as const,
              valign: 'middle' as const,
              margin: [4, 6, 4, 6] as [number, number, number, number],
            },
          }))
        ),
      ];

      pptxSlide.addTable(tableRows, {
        x: bx,
        y: tableY,
        w: bw,
        h: tableH,
        border: { type: 'solid', color: SLATE_200, pt: 0.75 },
        autoPage: false,
      });
    }
  }
}

export function buildPptxDeck(
  slides: SlideData[],
  options: PptxExportOptions = {}
): PptxGenJS {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 inch standard 16:9 widescreen
  pptx.author = 'Tập đoàn KIDO — Quản trị Chất lượng';
  pptx.company = 'Công ty Cổ phần Tập đoàn KIDO';
  pptx.title = 'Quản trị Chất lượng trong Chuỗi Cung ứng Ngành hàng Bánh — Tập đoàn KIDO';
  pptx.subject = `Quản trị Chất lượng Chuỗi Cung ứng Ngành hàng Bánh tại Tập đoàn KIDO (${slides.length} slides)`;

  const resolvedImages = options.resolvedImages ?? {};
  const resolvedUrlImages = options.resolvedUrlImages ?? {};
  const effectiveLogoUrl =
    options.customLogoUrl ?? resolvedUrlImages[DEFAULT_KIDO_LOGO_URL] ?? null;
  const totalSlides = slides.length;

  slides.forEach((rawSlideInput, index) => {
    const slide = sanitizeSlideData(rawSlideInput).slide;
    const rawSlide = pptx.addSlide();
    const pptxSlide = createScaled16x9Slide(rawSlide);

    if (slide.layout === 'cover') {
      renderCoverSlide(pptxSlide, slide, effectiveLogoUrl);
    } else if (slide.layout === 'section-divider') {
      renderSectionDividerSlide(pptxSlide, slide, totalSlides, effectiveLogoUrl);
    } else if (slide.layout === 'closing-qa') {
      renderClosingSlide(pptxSlide, slide, totalSlides, effectiveLogoUrl);
    } else if (slide.layout === 'blank') {
      rawSlide.background = {
        color: slide.theme === 'muted' ? FPT_SURFACE : WHITE,
      };
      addInnerHeaderAndTitle(pptxSlide, slide, totalSlides, effectiveLogoUrl);
      if (
        !slide.hiddenElements?.includes('blank-header') &&
        slide.title &&
        slide.title.trim() !== 'Slide trắng mới'
      ) {
        addSlideHeadingBlock(pptxSlide, slide);
      }
      renderFreeformBlocks(
        pptxSlide,
        slide,
        resolvedImages,
        options.capturedFreeBlockImages?.[slide.id]
      );
    } else {
      rawSlide.background = {
        color: slide.theme === 'muted' ? FPT_SURFACE : WHITE,
      };
      addInnerHeaderAndTitle(pptxSlide, slide, totalSlides, effectiveLogoUrl);
      const contentY = addSlideHeadingBlock(pptxSlide, slide);

      switch (slide.layout) {
        case 'big-kpi':
          renderBigKpiSlide(pptxSlide, slide, contentY);
          break;
        case 'split-image':
          renderSplitImageSlide(pptxSlide, slide, contentY, resolvedImages);
          break;
        case 'interactive-tabs':
          renderInteractiveTabsSlide(pptxSlide, slide, contentY);
          break;
        case 'process-timeline':
          renderProcessTimelineSlide(pptxSlide, slide, contentY);
          break;
        case 'data-chart':
          renderDataChartSlide(
            pptxSlide,
            slide,
            contentY,
            options.capturedChartImages?.[slide.id]
          );
          break;
        case 'comparison-grid':
          renderComparisonGridSlide(pptxSlide, slide, contentY);
          break;
        case 'ecosystem-matrix':
          renderEcosystemMatrixSlide(pptxSlide, slide, contentY);
          break;
        case 'audience-quiz':
          renderAudienceQuizSlide(pptxSlide, slide, contentY);
          break;
        case 'quote':
          renderQuoteSlide(pptxSlide, slide, contentY);
          break;
        case 'bento-gallery': {
          const bento = slide.bento;
          if (!bento) break;
          const availH = 7.12 - contentY;
          const leftW = 6.9;
          const rightX = 7.7;
          const rightW = 5.08;
          const imgs = bento.images.slice(0, 3);
          imgs.forEach((slot, idx) => {
            const imgData = slot.customUrl?.startsWith('data:image/')
              ? slot.customUrl
              : resolvedImages[slot.imageKey];
            const isHero = idx === 0;
            const ix = isHero ? 0.55 : idx === 1 ? 0.55 : 0.55 + leftW / 2 + 0.1;
            const iy = isHero ? contentY : contentY + availH * 0.58 + 0.14;
            const iw = isHero ? leftW : leftW / 2 - 0.1;
            const ih = isHero ? availH * 0.58 : availH * 0.42 - 0.14;
            pptxSlide.addShape('roundRect', {
              x: ix,
              y: iy,
              w: iw,
              h: ih,
              rectRadius: 0.1,
              fill: { color: FPT_NAVY },
              line: { color: SLATE_200, width: 1 },
            });
            if (imgData) {
              pptxSlide.addImage({
                data: imgData,
                x: ix + 0.04,
                y: iy + 0.04,
                w: iw - 0.08,
                h: ih - 0.08,
                sizing: { type: 'cover', w: iw - 0.08, h: ih - 0.08 },
              });
            }
          });
          const count = bento.cards.length || 1;
          const gap = 0.18;
          const ch = (availH - gap * (count - 1)) / count;
          bento.cards.forEach((c, idx) => {
            const cy = contentY + idx * (ch + gap);
            const accent = accentToHex(c.accent);
            pptxSlide.addShape('roundRect', {
              x: rightX,
              y: cy,
              w: rightW,
              h: ch,
              rectRadius: 0.1,
              fill: { color: WHITE },
              line: { color: SLATE_200, width: 1 },
            });
            pptxSlide.addShape('rect', {
              x: rightX,
              y: cy,
              w: rightW,
              h: 0.07,
              fill: { color: accent },
              line: { width: 0 },
            });
            pptxSlide.addText(c.metric ? `${c.title} · ${c.metric}` : c.title, {
              x: rightX + 0.18,
              y: cy + 0.14,
              w: rightW - 0.36,
              h: 0.32,
              fontFace: FONT_FACE,
              fontSize: 11,
              bold: true,
              color: FPT_NAVY,
            });
            pptxSlide.addText(c.text, {
              x: rightX + 0.18,
              y: cy + 0.48,
              w: rightW - 0.36,
              h: Math.max(0.5, ch - 0.56),
              fontFace: FONT_FACE,
              fontSize: 9.5,
              color: SLATE_700,
              valign: 'top',
            });
          });
          break;
        }
        case 'photo-showcase': {
          const ps = slide.photoShowcase;
          if (!ps) break;
          const availH = 7.12 - contentY;
          const photoH = availH * 0.62;
          const gap = 0.18;
          const imgs = ps.images.slice(0, 4);
          const pw = (12.23 - gap * (imgs.length - 1)) / Math.max(1, imgs.length);
          imgs.forEach((slot, idx) => {
            const ix = 0.55 + idx * (pw + gap);
            const imgData = slot.customUrl?.startsWith('data:image/')
              ? slot.customUrl
              : resolvedImages[slot.imageKey];
            pptxSlide.addShape('roundRect', {
              x: ix,
              y: contentY,
              w: pw,
              h: photoH,
              rectRadius: 0.1,
              fill: { color: FPT_NAVY },
              line: { color: SLATE_200, width: 1 },
            });
            if (imgData) {
              pptxSlide.addImage({
                data: imgData,
                x: ix + 0.04,
                y: contentY + 0.04,
                w: pw - 0.08,
                h: photoH - 0.46,
                sizing: { type: 'cover', w: pw - 0.08, h: photoH - 0.46 },
              });
            }
            pptxSlide.addText(slot.caption, {
              x: ix + 0.1,
              y: contentY + photoH - 0.4,
              w: pw - 0.2,
              h: 0.34,
              fontFace: FONT_FACE,
              fontSize: 8.2,
              color: WHITE,
              valign: 'middle',
            });
          });
          const hy = contentY + photoH + 0.2;
          const hh = 7.12 - hy;
          const hCount = ps.highlights.length || 1;
          const hw = (12.23 - gap * (hCount - 1)) / hCount;
          ps.highlights.forEach((h, idx) => {
            const hx = 0.55 + idx * (hw + gap);
            const accent = accentToHex(h.accent);
            pptxSlide.addShape('roundRect', {
              x: hx,
              y: hy,
              w: hw,
              h: hh,
              rectRadius: 0.1,
              fill: { color: WHITE },
              line: { color: SLATE_200, width: 1 },
            });
            pptxSlide.addShape('rect', {
              x: hx,
              y: hy,
              w: hw,
              h: 0.07,
              fill: { color: accent },
              line: { width: 0 },
            });
            pptxSlide.addText(h.label, {
              x: hx + 0.16,
              y: hy + 0.14,
              w: hw - 0.32,
              h: 0.3,
              fontFace: FONT_FACE,
              fontSize: 10.5,
              bold: true,
              color: FPT_NAVY,
            });
            pptxSlide.addText(h.text, {
              x: hx + 0.16,
              y: hy + 0.44,
              w: hw - 0.32,
              h: Math.max(0.45, hh - 0.52),
              fontFace: FONT_FACE,
              fontSize: 9,
              color: SLATE_700,
              valign: 'top',
            });
          });
          break;
        }
        case 'diagram-showcase': {
          const diag = slide.diagram;
          if (!diag) break;
          const availH = 7.12 - contentY;
          const hasHighlights = diag.highlights.length > 0;
          const imgAreaH = hasHighlights ? availH * 0.68 : availH - 0.08;
          const gap = 0.18;
          const items = diag.items.slice(0, 3);
          const iw = (12.23 - gap * (items.length - 1)) / Math.max(1, items.length);

          items.forEach((item, idx) => {
            const ix = 0.55 + idx * (iw + gap);
            const imgData = resolvedUrlImages[item.imageUrl];
            pptxSlide.addShape('roundRect', {
              x: ix,
              y: contentY,
              w: iw,
              h: imgAreaH,
              rectRadius: 0.1,
              fill: { color: WHITE },
              line: { color: SLATE_200, width: 1 },
            });
            if (imgData) {
              pptxSlide.addImage({
                data: imgData,
                x: ix + 0.08,
                y: contentY + 0.08,
                w: iw - 0.16,
                h: imgAreaH - 0.5,
                sizing: { type: 'contain', w: iw - 0.16, h: imgAreaH - 0.5 },
              });
            }
            pptxSlide.addText(
              item.sourcePage ? `${item.caption} (${item.sourcePage})` : item.caption,
              {
              x: ix + 0.12,
              y: contentY + imgAreaH - 0.38,
              w: iw - 0.24,
              h: 0.34,
              fontFace: FONT_FACE,
              fontSize: 8.2,
              bold: true,
              color: FPT_NAVY,
              valign: 'middle',
            });
          });

          if (hasHighlights) {
            const hy = contentY + imgAreaH + 0.16;
            const hh = Math.max(0.95, 7.12 - hy);
            const hCount = diag.highlights.length;
            const hw = (12.23 - gap * (hCount - 1)) / hCount;
            diag.highlights.forEach((h, idx) => {
              const hx = 0.55 + idx * (hw + gap);
              const accent = accentToHex(h.accent);
              pptxSlide.addShape('roundRect', {
                x: hx,
                y: hy,
                w: hw,
                h: hh,
                rectRadius: 0.1,
                fill: { color: WHITE },
                line: { color: SLATE_200, width: 1 },
              });
              pptxSlide.addShape('rect', {
                x: hx,
                y: hy,
                w: hw,
                h: 0.07,
                fill: { color: accent },
                line: { width: 0 },
              });
              pptxSlide.addText(h.label, {
                x: hx + 0.14,
                y: hy + 0.12,
                w: hw - 0.28,
                h: 0.28,
                fontFace: FONT_FACE,
                fontSize: 9.8,
                bold: true,
                color: FPT_NAVY,
              });
              pptxSlide.addText(h.text, {
                x: hx + 0.14,
                y: hy + 0.4,
                w: hw - 0.28,
                h: Math.max(0.42, hh - 0.48),
                fontFace: FONT_FACE,
                fontSize: 8.6,
                color: SLATE_700,
                valign: 'top',
              });
            });
          }
          break;
        }
        case 'ishikawa-fishbone': {
          const ish = slide.ishikawa;
          if (!ish) break;
          const origImg = ish.originalImageUrl ? resolvedUrlImages[ish.originalImageUrl] : undefined;
          const stageH = 7.12 - contentY - 0.84;

          if (origImg) {
            pptxSlide.addShape('roundRect', {
              x: 0.55,
              y: contentY,
              w: 12.23,
              h: stageH,
              rectRadius: 0.1,
              fill: { color: WHITE },
              line: { color: SLATE_200, width: 1 },
            });
            pptxSlide.addImage({
              data: origImg,
              x: 0.7,
              y: contentY + 0.1,
              w: 11.93,
              h: stageH - 0.52,
              sizing: { type: 'contain', w: 11.93, h: stageH - 0.52 },
            });
            pptxSlide.addText(`${ish.caption} · ${ish.sourcePage}`, {
              x: 0.75,
              y: contentY + stageH - 0.38,
              w: 11.83,
              h: 0.32,
              fontFace: FONT_FACE,
              fontSize: 8.5,
              bold: true,
              color: FPT_NAVY,
              valign: 'middle',
            });
          } else {
            const branches = [...ish.topBranches, ...ish.bottomBranches];
            const gap = 0.18;
            const colW = (9.4 - gap * 2) / 3;
            const rowH = (stageH - gap) / 2;
            branches.slice(0, 6).forEach((b, idx) => {
              const col = idx % 3;
              const row = Math.floor(idx / 3);
              const bx = 0.55 + col * (colW + gap);
              const by = contentY + row * (rowH + gap);
              const accent = accentToHex(b.accent);
              pptxSlide.addShape('roundRect', {
                x: bx,
                y: by,
                w: colW,
                h: rowH,
                rectRadius: 0.1,
                fill: { color: WHITE },
                line: { color: accent, width: 1.2 },
              });
              pptxSlide.addText(b.category, {
                x: bx + 0.14,
                y: by + 0.12,
                w: colW - 0.28,
                h: 0.3,
                fontFace: FONT_FACE,
                fontSize: 10.5,
                bold: true,
                color: accent,
              });
              pptxSlide.addText(b.causes.map((c) => `• ${c}`).join('\n'), {
                x: bx + 0.14,
                y: by + 0.44,
                w: colW - 0.28,
                h: Math.max(0.5, rowH - 0.54),
                fontFace: FONT_FACE,
                fontSize: 9.2,
                color: SLATE_700,
                valign: 'top',
              });
            });
            pptxSlide.addShape('roundRect', {
              x: 10.15,
              y: contentY + stageH * 0.22,
              w: 2.63,
              h: stageH * 0.56,
              rectRadius: 0.12,
              fill: { color: FPT_NAVY },
              line: { color: FPT_BLUE, width: 2 },
            });
            pptxSlide.addText(ish.effectTitle, {
              x: 10.28,
              y: contentY + stageH * 0.28,
              w: 2.37,
              h: stageH * 0.44,
              fontFace: FONT_FACE,
              fontSize: 13.5,
              bold: true,
              color: WHITE,
              align: 'center',
              valign: 'middle',
            });
          }

          const ty = contentY + stageH + 0.14;
          pptxSlide.addShape('roundRect', {
            x: 0.55,
            y: ty,
            w: 12.23,
            h: 0.68,
            rectRadius: 0.1,
            fill: { color: FPT_NAVY },
            line: { width: 0 },
          });
          pptxSlide.addText(`Nguyên tắc kiểm chứng: ${ish.takeaway}`, {
            x: 0.72,
            y: ty + 0.08,
            w: 11.9,
            h: 0.52,
            fontFace: FONT_FACE,
            fontSize: 9.2,
            color: WHITE,
            valign: 'middle',
          });
          break;
        }
      }

      // Render freeform text, image, icon, GIF, and chart overlays
      renderFreeformBlocks(
        pptxSlide,
        slide,
        resolvedImages,
        options.capturedFreeBlockImages?.[slide.id]
      );
    }

    // Attach full presenter speaker notes to every slide
    if (slide.speakerNotes.length > 0) {
      rawSlide.addNotes(formatSpeakerNotes(slide));
    }

    options.onProgress?.(index + 1, totalSlides);
  });

  return pptx;
}

/**
 * Mode 1 — Visual Fidelity PPTX (LAYOUT_16x9 10 x 5.625 inch):
 * Embeds 2x high-DPI full-bleed rendered frames captured from the fixed 1280x720 off-screen stage.
 * Guarantees 0% Vietnamese font breakage and 0% layout shift across every device.
 */
export function buildVisualFidelityPptxDeck(
  slides: SlideData[],
  capturedSlideDataUrls: string[]
): PptxGenJS {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'Tập đoàn KIDO — Quản trị Chất lượng';
  pptx.company = 'Công ty Cổ phần Tập đoàn KIDO';
  pptx.title = 'Quản trị Chất lượng trong Chuỗi Cung ứng Ngành hàng Bánh — Tập đoàn KIDO';
  pptx.subject = `Trình chiếu chuẩn giao diện 16:9 (${slides.length} slides)`;

  slides.forEach((slide, idx) => {
    const pptxSlide = pptx.addSlide();
    pptxSlide.background = {
      color: slide.theme === 'dark' ? KIDO_DARK : slide.theme === 'muted' ? FPT_SURFACE : WHITE,
    };

    const dataUrl = capturedSlideDataUrls[idx];
    if (dataUrl) {
      pptxSlide.addImage({
        data: dataUrl,
        x: 0,
        y: 0,
        w: '100%',
        h: '100%',
      });
    }

    if (slide.speakerNotes.length > 0) {
      pptxSlide.addNotes(formatSpeakerNotes(slide));
    }
  });

  return pptx;
}

export async function exportSlidesToPptx(
  slides: SlideData[],
  options: PptxExportOptions = {}
): Promise<Blob | null> {
  if (!options.canEdit) return null;
  if (slides.length === 0) return null;

  const mode: PptxExportMode = options.mode ?? 'visual-fidelity';
  let pptx: PptxGenJS;

  if (mode === 'visual-fidelity' && options.prepareSlideNode) {
    const fontCache = createFontCssCache();
    const capturedImages: string[] = [];
    const usePng = slides.length <= 15;

    for (let i = 0; i < slides.length; i++) {
      if (options.shouldCancel?.()) return null;
      const slide = slides[i];
      const node = await options.prepareSlideNode(slide);
      if (!node) {
        throw new Error(`Không thể dựng khung hình cho Slide ${slide.id}`);
      }
      const dataUrl = await captureElementToDataUrl(node, {
        width: EXPORT_STAGE_WIDTH,
        height: EXPORT_STAGE_HEIGHT,
        pixelRatio: EXPORT_PIXEL_RATIO,
        format: usePng ? 'png' : 'jpeg',
        quality: 0.95,
        backgroundColor: getSlideExportBackground(slide.theme),
        fontCache,
      });
      capturedImages.push(dataUrl);
      options.onProgress?.(i + 1, slides.length);
    }

    if (options.shouldCancel?.()) return null;
    pptx = buildVisualFidelityPptxDeck(slides, capturedImages);
  } else {
    const [resolvedImages, resolvedUrlImages] = await Promise.all([
      options.resolvedImages
        ? Promise.resolve(options.resolvedImages)
        : preloadSlideImages(slides, options.customImages),
      options.resolvedUrlImages
        ? Promise.resolve(options.resolvedUrlImages)
        : preloadAssetUrls(slides),
    ]);

    const capturedChartImages: Record<number, string> = {
      ...(options.capturedChartImages ?? {}),
    };
    const capturedFreeBlockImages: Record<number, Record<string, string>> = {
      ...(options.capturedFreeBlockImages ?? {}),
    };

    // Snapshot charts & Icon/GIF/Chart freeform blocks at 2x PNG so Editable PPTX keeps exact visual quality
    if (options.prepareSlideNode) {
      const fontCache = createFontCssCache();
      for (let i = 0; i < slides.length; i++) {
        if (options.shouldCancel?.()) return null;
        const slide = slides[i];
        const hasChart = slide.layout === 'data-chart' && Boolean(slide.chart);
        const visualFreeBlocks = (slide.freeBlocks ?? []).filter(
          (b) => b.kind === 'icon' || b.kind === 'gif' || b.kind === 'chart'
        );

        if (hasChart || visualFreeBlocks.length > 0) {
          const node = await options.prepareSlideNode(slide);
          if (node) {
            if (hasChart) {
              const chartEl = node.querySelector('[data-export-chart="true"]') as HTMLElement | null;
              if (chartEl) {
                const rect = chartEl.getBoundingClientRect();
                if (rect.width > 20 && rect.height > 20) {
                  try {
                    capturedChartImages[slide.id] = await captureElementToDataUrl(chartEl, {
                      width: Math.round(rect.width),
                      height: Math.round(rect.height),
                      pixelRatio: EXPORT_PIXEL_RATIO,
                      format: 'png',
                      backgroundColor: '#FFFFFF',
                      fontCache,
                    });
                  } catch {
                    // Fallback gracefully to native PPTX chart
                  }
                }
              }
            }

            if (visualFreeBlocks.length > 0) {
              capturedFreeBlockImages[slide.id] = {};
              for (const blk of visualFreeBlocks) {
                const blkEl = node.querySelector(
                  `[data-export-freeblock="${blk.id}"]`
                ) as HTMLElement | null;
                if (blkEl) {
                  const rect = blkEl.getBoundingClientRect();
                  if (rect.width > 12 && rect.height > 12) {
                    try {
                      capturedFreeBlockImages[slide.id][blk.id] = await captureElementToDataUrl(
                        blkEl,
                        {
                          width: Math.round(rect.width),
                          height: Math.round(rect.height),
                          pixelRatio: EXPORT_PIXEL_RATIO,
                          format: 'png',
                          backgroundColor: 'transparent',
                          fontCache,
                        }
                      );
                    } catch {
                      // Ignore individual freeform capture errors
                    }
                  }
                }
              }
            }
          }
        }

        options.onProgress?.(i + 1, slides.length);
      }
    }

    if (options.shouldCancel?.()) return null;

    pptx = buildPptxDeck(slides, {
      ...options,
      resolvedImages,
      resolvedUrlImages,
      capturedChartImages,
      capturedFreeBlockImages,
      onProgress: options.prepareSlideNode ? undefined : options.onProgress,
    });
  }

  const output = await pptx.write({ outputType: 'blob' });
  const blob =
    output instanceof Blob
      ? output
      : new Blob([output as ArrayBuffer], {
          type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        });

  const modeSuffix = mode === 'visual-fidelity' ? 'Chuan-Giao-Dien' : 'Chinh-Sua-Duoc';
  const fileName =
    options.fileName ??
    (slides.length === 1
      ? `KIDO-Slide-${String(slides[0].id).padStart(2, '0')}-${modeSuffix}.pptx`
      : `KIDO-Quan-tri-Chat-luong-Banh-${slides.length}-Slides-${modeSuffix}.pptx`);

  triggerBlobDownload(blob, fileName);
  return blob;
}
