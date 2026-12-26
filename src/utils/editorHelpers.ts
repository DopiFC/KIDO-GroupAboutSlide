import { DEFAULT_IMAGE_ASSETS, getSlideVisualImages } from '../data/assets';
import type {
  ChartConfig,
  ChartKind,
  ExecutiveIconKey,
  FreeformBlock,
  ImageAssetKey,
  ProjectSaveState,
  SlideData,
  SlideLayout,
} from '../types/presentation';
import { formatViNumber, parseDeckOverridesJson, mergeSlidesWithOverrides } from './presentation';
import { analyzeMatrixTable } from './smartSlideEngine';

export const PROJECT_STORAGE_KEY = 'kido_bakery_qc_project_v4_22slides';
export const GRID_SNAP_PX = 12;

export interface LayoutPresetOption {
  id: string;
  label: string;
  shortDesc: string;
  layout: SlideLayout;
  imagePosition?: 'left' | 'right';
}

/** 10 Corporate Clean 1-click Layout Switcher presets */
export const LAYOUT_PRESETS: readonly LayoutPresetOption[] = [
  {
    id: 'split-left',
    label: 'Ảnh trái – Chữ phải',
    shortDesc: 'Khung ảnh lớn bên trái, các ý chính bên phải',
    layout: 'split-image',
    imagePosition: 'left',
  },
  {
    id: 'split-right',
    label: 'Chữ trái – Ảnh phải',
    shortDesc: 'Nội dung phân tích bên trái, ảnh minh họa bên phải',
    layout: 'split-image',
    imagePosition: 'right',
  },
  {
    id: 'big-kpi',
    label: 'Lưới KPI + Ảnh',
    shortDesc: '4 thẻ số liệu nổi bật kèm dải ảnh minh họa',
    layout: 'big-kpi',
  },
  {
    id: 'bento-gallery',
    label: 'Bento Grid đa ảnh',
    shortDesc: 'Bố cục Bento 2–3 ảnh kết hợp thẻ điểm nhấn',
    layout: 'bento-gallery',
  },
  {
    id: 'data-chart',
    label: 'Biểu đồ + 3 KPI',
    shortDesc: 'Biểu đồ động bên trái, 3 nhận định bên phải',
    layout: 'data-chart',
  },
  {
    id: 'comparison-grid',
    label: 'So sánh 2 cột',
    shortDesc: 'Đối chiếu 2 nhóm chỉ số và hàm ý quản trị',
    layout: 'comparison-grid',
  },
  {
    id: 'process-timeline',
    label: 'Timeline ngang',
    shortDesc: '4–5 mốc tiến trình theo trục thời gian',
    layout: 'process-timeline',
  },
  {
    id: 'interactive-tabs',
    label: 'Tab tương tác + Ảnh',
    shortDesc: 'Chuyển đổi nhanh từng nhóm nội dung kèm ảnh',
    layout: 'interactive-tabs',
  },
  {
    id: 'photo-showcase',
    label: 'Bộ sưu tập 4 ảnh',
    shortDesc: '4 khung ảnh minh họa kèm tóm tắt súc tích',
    layout: 'photo-showcase',
  },
  {
    id: 'quote',
    label: 'Trích dẫn & 3 Trụ cột',
    shortDesc: 'Thông điệp trọng tâm và 3 cột hành động',
    layout: 'quote',
  },
  {
    id: 'blank',
    label: 'Slide trắng tự do',
    shortDesc: 'Trang trắng để tự chèn bảng, biểu đồ, ảnh, văn bản',
    layout: 'blank',
  },
] as const;

export const MAX_HISTORY_STEPS = 50;
export const HISTORY_COALESCE_MS = 700;

export interface HistorySnapshot {
  slides: SlideData[];
  customLogoUrl: string | null;
  customImages: Partial<Record<ImageAssetKey, string>>;
  currentIndex: number;
  timestamp: number;
  coalesceKey?: string;
}

export interface HistoryState {
  past: HistorySnapshot[];
  future: HistorySnapshot[];
}

export function createInitialHistory(): HistoryState {
  return { past: [], future: [] };
}

function cloneSnapshotData(
  snap: Omit<HistorySnapshot, 'timestamp'>
): Omit<HistorySnapshot, 'timestamp'> {
  return {
    slides: JSON.parse(JSON.stringify(snap.slides)) as SlideData[],
    customLogoUrl: snap.customLogoUrl,
    customImages: { ...snap.customImages },
    currentIndex: snap.currentIndex,
    coalesceKey: snap.coalesceKey,
  };
}

export function pushHistorySnapshot(
  history: HistoryState,
  current: Omit<HistorySnapshot, 'timestamp'>,
  now = Date.now()
): HistoryState {
  const last = history.past[history.past.length - 1];
  if (
    last &&
    current.coalesceKey &&
    last.coalesceKey === current.coalesceKey &&
    now - last.timestamp <= HISTORY_COALESCE_MS
  ) {
    // Coalesce rapid edits on the same slide/field into one undo step
    const updatedPast = [
      ...history.past.slice(0, -1),
      { ...last, timestamp: now },
    ];
    return { past: updatedPast, future: [] };
  }

  const nextEntry: HistorySnapshot = {
    ...cloneSnapshotData(current),
    timestamp: now,
  };
  const past = [...history.past, nextEntry].slice(-MAX_HISTORY_STEPS);
  return { past, future: [] };
}

export function undoHistory(
  history: HistoryState,
  current: Omit<HistorySnapshot, 'timestamp'>,
  now = Date.now()
): { nextHistory: HistoryState; restored: HistorySnapshot | null } {
  if (history.past.length === 0) {
    return { nextHistory: history, restored: null };
  }
  const restored = history.past[history.past.length - 1];
  const nextPast = history.past.slice(0, -1);
  const currentEntry: HistorySnapshot = {
    ...cloneSnapshotData(current),
    timestamp: now,
  };
  const nextFuture = [currentEntry, ...history.future].slice(0, MAX_HISTORY_STEPS);
  return {
    nextHistory: { past: nextPast, future: nextFuture },
    restored,
  };
}

export function redoHistory(
  history: HistoryState,
  current: Omit<HistorySnapshot, 'timestamp'>,
  now = Date.now()
): { nextHistory: HistoryState; restored: HistorySnapshot | null } {
  if (history.future.length === 0) {
    return { nextHistory: history, restored: null };
  }
  const restored = history.future[0];
  const nextFuture = history.future.slice(1);
  const currentEntry: HistorySnapshot = {
    ...cloneSnapshotData(current),
    timestamp: now,
  };
  const nextPast = [...history.past, currentEntry].slice(-MAX_HISTORY_STEPS);
  return {
    nextHistory: { past: nextPast, future: nextFuture },
    restored,
  };
}

export function hideSlideElement(slide: SlideData, blockId: string): SlideData {
  const existing = slide.hiddenElements ?? [];
  if (existing.includes(blockId)) return slide;
  return {
    ...slide,
    hiddenElements: [...existing, blockId],
  };
}

export function restoreHiddenElements(slide: SlideData): SlideData {
  if (!slide.hiddenElements || slide.hiddenElements.length === 0) return slide;
  return {
    ...slide,
    hiddenElements: [],
  };
}

export function snapToGrid(value: number, gridSize = GRID_SNAP_PX): number {
  if (gridSize <= 1) return Math.round(value);
  return Math.round(value / gridSize) * gridSize;
}

export function reorderSlides(
  slides: SlideData[],
  fromIndex: number,
  toIndex: number
): SlideData[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= slides.length ||
    toIndex >= slides.length
  ) {
    return slides;
  }
  const next = [...slides];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function duplicateSlideAt(slides: SlideData[], index: number): SlideData[] {
  if (index < 0 || index >= slides.length) return slides;
  const source = slides[index];
  const maxId = slides.reduce((max, s) => Math.max(max, s.id), 0);
  const clone: SlideData = JSON.parse(JSON.stringify(source));
  clone.id = maxId + 1;
  clone.title = `${source.title} (Bản sao)`;
  const next = [...slides];
  next.splice(index + 1, 0, clone);
  return next;
}

export function deleteSlideAt(slides: SlideData[], index: number): SlideData[] {
  if (slides.length <= 1 || index < 0 || index >= slides.length) return slides;
  return slides.filter((_, i) => i !== index);
}

export function createNewSlideAfter(slides: SlideData[], index: number): SlideData[] {
  const refSlide = slides[index] ?? slides[0];
  const maxId = slides.reduce((max, s) => Math.max(max, s.id), 0);
  const newSlide: SlideData = {
    id: maxId + 1,
    chapterNumber: refSlide?.chapterNumber ?? 1,
    chapterTitle: refSlide?.chapterTitle ?? 'Nội dung bổ sung',
    layout: 'split-image',
    theme: 'light',
    kicker: `Slide bổ sung · Phần ${refSlide?.chapterNumber || 1}`,
    title: 'Tiêu đề Slide mới — Nhấp trực tiếp để chỉnh sửa',
    subtitle: 'Tóm tắt luận điểm quản trị chất lượng trong chuỗi cung ứng ngành hàng bánh KIDO.',
    splitMedia: {
      imageKey: 'campus',
      imageCaption: 'Phòng Kiểm định Chất lượng (QC Lab) — Nhấp ảnh để thay ảnh thực tế',
      imagePosition: 'right',
      imageFit: 'cover',
      bullets: [
        {
          heading: 'Luận điểm trọng tâm 01',
          text: 'Nhấp trực tiếp vào ô này ở Chế độ Chỉnh sửa để nhập nội dung hoặc tiêu chuẩn kiểm soát của bạn.',
        },
        {
          heading: 'Luận điểm trọng tâm 02',
          text: 'Bạn có thể đổi sang các bố cục mẫu chuẩn KIDO, cân bằng bố cục tự động hoặc dán bảng số liệu.',
        },
      ],
      callout: {
        label: 'Thông điệp chính',
        value: 'Chuẩn Chất lượng KIDO',
        accent: 'orange',
      },
    },
    speakerNotes: [
      'Ghi chú diễn giả cho slide mới — bạn có thể cập nhật nội dung trong bảng Số liệu & Ghi chú.',
    ],
  };
  const next = [...slides];
  next.splice(index + 1, 0, newSlide);
  return next;
}

export function createBlankSlideAfter(slides: SlideData[], index: number): SlideData[] {
  const refSlide = slides[index] ?? slides[0];
  const maxId = slides.reduce((max, s) => Math.max(max, s.id), 0);
  const blankSlide: SlideData = {
    id: maxId + 1,
    chapterNumber: refSlide?.chapterNumber ?? 0,
    chapterTitle: refSlide?.chapterTitle ?? 'Slide tùy chỉnh',
    layout: 'blank',
    theme: 'light',
    kicker: '',
    title: 'Slide trắng mới',
    subtitle: '',
    freeBlocks: [],
    speakerNotes: [
      'Slide trắng tự do — chèn bảng danh sách nhóm, biểu đồ, ảnh hoặc khung văn bản từ thanh công cụ.',
    ],
  };
  const next = [...slides];
  next.splice(index + 1, 0, blankSlide);
  return next;
}

/** Extract generic summary bullets from any existing slide so 1-click layout switching never loses content */
function extractGenericItems(slide: SlideData): { heading: string; value: string; text: string }[] {
  if (slide.splitMedia?.bullets?.length) {
    return slide.splitMedia.bullets.map((b, i) => ({
      heading: b.heading,
      value: `0${i + 1}`,
      text: b.text,
    }));
  }
  if (slide.kpis?.length) {
    return slide.kpis.map((k) => ({
      heading: k.label,
      value: k.value,
      text: k.detail,
    }));
  }
  if (slide.chart?.insights?.length) {
    return slide.chart.insights.map((ins) => ({
      heading: ins.label,
      value: ins.value,
      text: ins.text,
    }));
  }
  if (slide.timeline?.steps?.length) {
    return slide.timeline.steps.map((st) => ({
      heading: st.title,
      value: st.metric ?? st.marker,
      text: st.subtitle,
    }));
  }
  if (slide.comparison?.columns?.length) {
    return slide.comparison.columns.flatMap((c) =>
      c.rows.slice(0, 2).map((r) => ({
        heading: r.label,
        value: r.value,
        text: r.note ?? c.heading,
      }))
    );
  }
  if (slide.tabs?.length) {
    return slide.tabs.map((t) => ({
      heading: t.label,
      value: t.metricValue,
      text: t.summary,
    }));
  }
  if (slide.quote?.pillars?.length) {
    return slide.quote.pillars.map((p, i) => ({
      heading: p.title,
      value: `0${i + 1}`,
      text: p.detail,
    }));
  }
  if (slide.bento?.cards?.length) {
    return slide.bento.cards.map((c, i) => ({
      heading: c.title,
      value: c.metric ?? `0${i + 1}`,
      text: c.text,
    }));
  }
  if (slide.photoShowcase?.highlights?.length) {
    return slide.photoShowcase.highlights.map((h, i) => ({
      heading: h.label,
      value: `0${i + 1}`,
      text: h.text,
    }));
  }
  if (slide.matrix?.summaryPoints?.length) {
    return slide.matrix.summaryPoints.map((pt, i) => ({
      heading: `Điểm nhấn 0${i + 1}`,
      value: `0${i + 1}`,
      text: pt,
    }));
  }
  return [
    {
      heading: 'Tổng quan nội dung',
      value: 'KIDO',
      text: slide.subtitle ?? slide.speakerNotes[0] ?? slide.title,
    },
    {
      heading: 'Kiểm soát chất lượng',
      value: 'Chuỗi cung ứng',
      text:
        slide.speakerNotes[1] ??
        'Nhấp trực tiếp để bổ sung tiêu chuẩn, quy trình và dữ liệu thực tế cho ngành hàng bánh KIDO.',
    },
    {
      heading: 'Hàm ý quản trị',
      value: 'Trọng tâm',
      text:
        slide.speakerNotes[2] ??
        'Đảm bảo đồng nhất chất lượng từ nguyên liệu đầu vào, sản xuất đến phân phối.',
    },
  ];
}

export function convertSlideToLayout(
  slide: SlideData,
  targetLayout: SlideLayout,
  imagePosition?: 'left' | 'right',
  hideMediaStrip?: boolean
): SlideData {
  const items = extractGenericItems(slide);
  const existingImages = getSlideVisualImages(slide);
  const primaryImageKey: ImageAssetKey = existingImages[0]?.imageKey ?? 'campus';
  const secondaryImageKey: ImageAssetKey = existingImages[1]?.imageKey ?? 'aiFactory';
  const accents: ('blue' | 'orange' | 'green')[] = ['blue', 'orange', 'green'];

  const next: SlideData = {
    ...slide,
    layout: targetLayout,
    ...(hideMediaStrip !== undefined ? { hideMediaStrip } : {}),
    theme:
      targetLayout === 'section-divider' || targetLayout === 'closing-qa'
        ? 'dark'
        : 'light',
  };

  switch (targetLayout) {
    case 'split-image':
      next.splitMedia = {
        imageKey: slide.splitMedia?.imageKey ?? primaryImageKey,
        customImageUrl: slide.splitMedia?.customImageUrl ?? existingImages[0]?.customUrl,
        imageCaption:
          slide.splitMedia?.imageCaption ??
          existingImages[0]?.caption ??
          DEFAULT_IMAGE_ASSETS[primaryImageKey].title,
        imagePosition: imagePosition ?? slide.splitMedia?.imagePosition ?? 'right',
        imageFit: slide.splitMedia?.imageFit ?? 'cover',
        bullets:
          slide.splitMedia?.bullets?.length
            ? slide.splitMedia.bullets
            : items.slice(0, 3).map((it) => ({ heading: it.heading, text: it.text })),
        callout: slide.splitMedia?.callout ?? {
          label: items[0]?.heading ?? 'Chỉ số trọng tâm',
          value: items[0]?.value ?? '[Nhập chỉ số]',
          accent: 'orange',
        },
      };
      break;

    case 'big-kpi':
      if (!next.kpis?.length) {
        const padded = [...items];
        while (padded.length < 4) {
          padded.push({
            heading: `Chỉ số 0${padded.length + 1}`,
            value: '[Nhập số liệu]',
            text: slide.subtitle ?? 'Nhấp trực tiếp để bổ sung thông tin và số liệu kiểm định chất lượng.',
          });
        }
        next.kpis = padded.slice(0, 4).map((it, idx) => ({
          label: it.heading,
          value: it.value,
          detail: it.text,
          accent: idx === 3 ? 'navy' : accents[idx % 3],
        }));
      }
      break;

    case 'bento-gallery':
      next.bento = slide.bento ?? {
        cards: items.slice(0, 3).map((it, idx) => ({
          title: it.heading,
          metric: it.value !== `0${idx + 1}` ? it.value : undefined,
          text: it.text,
          accent: accents[idx % 3],
        })),
        images: [
          {
            id: `bento-1-${slide.id}`,
            imageKey: primaryImageKey,
            customUrl: existingImages[0]?.customUrl,
            caption: DEFAULT_IMAGE_ASSETS[primaryImageKey].title,
            fit: 'cover',
          },
          {
            id: `bento-2-${slide.id}`,
            imageKey: secondaryImageKey,
            customUrl: existingImages[1]?.customUrl,
            caption: DEFAULT_IMAGE_ASSETS[secondaryImageKey].title,
            fit: 'cover',
          },
          {
            id: `bento-3-${slide.id}`,
            imageKey: 'globalEngineers',
            caption: DEFAULT_IMAGE_ASSETS.globalEngineers.title,
            fit: 'cover',
          },
        ],
      };
      break;

    case 'photo-showcase':
      next.photoShowcase = slide.photoShowcase ?? {
        images: [
          {
            id: `show-1-${slide.id}`,
            imageKey: primaryImageKey,
            customUrl: existingImages[0]?.customUrl,
            caption: DEFAULT_IMAGE_ASSETS[primaryImageKey].title,
            fit: 'cover',
          },
          {
            id: `show-2-${slide.id}`,
            imageKey: secondaryImageKey,
            customUrl: existingImages[1]?.customUrl,
            caption: DEFAULT_IMAGE_ASSETS[secondaryImageKey].title,
            fit: 'cover',
          },
          {
            id: `show-3-${slide.id}`,
            imageKey: 'digitalTransform',
            caption: DEFAULT_IMAGE_ASSETS.digitalTransform.title,
            fit: 'cover',
          },
          {
            id: `show-4-${slide.id}`,
            imageKey: 'education',
            caption: DEFAULT_IMAGE_ASSETS.education.title,
            fit: 'cover',
          },
        ],
        highlights: items.slice(0, 3).map((it, idx) => ({
          label: it.heading,
          text: it.text,
          accent: accents[idx % 3],
        })),
      };
      break;

    case 'data-chart':
      if (!next.chart) {
        const extractedFromMatrix = slide.matrix?.table
          ? analyzeMatrixTable(slide.matrix.table)
          : { chartConfig: null, analysis: null };

        if (extractedFromMatrix.chartConfig) {
          const generatedInsights = extractedFromMatrix.analysis?.insights ?? [];
          next.chart = {
            config: {
              ...extractedFromMatrix.chartConfig,
              footnote:
                slide.matrix?.table.footnote ??
                'Nguồn: Dữ liệu chuyển đổi trực tiếp từ bảng số liệu của slide.',
            },
            insights:
              generatedInsights.length > 0
                ? generatedInsights.slice(0, 3).map((g) => ({
                    label: g.label,
                    value: g.value,
                    text: g.text,
                    accent: g.accent,
                  }))
                : items.slice(0, 3).map((it, idx) => ({
                    label: it.heading,
                    value: it.value,
                    text: it.text,
                    accent: accents[idx % 3],
                  })),
          };
        } else {
          const defaultChart: ChartConfig = {
            kind: 'grouped-bar',
            labels: ['Kỳ 1', 'Kỳ 2', 'Kỳ 3', 'Kỳ 4'],
            yAxisUnit: '%',
            decimals: 1,
            series: [
              {
                name: 'Chỉ tiêu mẫu A (nhấp để sửa)',
                color: '#C8102E',
                values: [80, 85, 90, 95],
                unit: '%',
              },
              {
                name: 'Chỉ tiêu mẫu B (nhấp để sửa)',
                color: '#D99B26',
                values: [75, 80, 84, 88],
                unit: '%',
              },
            ],
            footnote: 'Dữ liệu mẫu minh họa — Nhấp Số liệu để nhập dữ liệu thực tế.',
          };
          next.chart = {
            config: defaultChart,
            insights: items.slice(0, 3).map((it, idx) => ({
              label: it.heading,
              value: it.value,
              text: it.text,
              accent: accents[idx % 3],
            })),
          };
        }
      }
      break;

    case 'ecosystem-matrix':
      if (!next.matrix) {
        if (slide.chart?.config) {
          const cfg = slide.chart.config;
          const dec = cfg.decimals ?? (cfg.yAxisUnit === 'triệu đồng' ? 0 : 2);
          const headers = [`Chỉ tiêu (${cfg.yAxisUnit || 'đơn vị'})`, ...cfg.labels];
          const rows = cfg.series.map((s) => [
            s.name,
            ...cfg.labels.map((_, idx) => formatViNumber(s.values[idx] ?? 0, dec)),
          ]);
          next.matrix = {
            table: {
              headers,
              rows,
              highlightCol: headers.length - 1,
              numericCols: headers.slice(1).map((_, idx) => idx + 1),
              footnote: cfg.footnote,
            },
            summaryPoints:
              slide.chart.insights.length > 0
                ? slide.chart.insights.slice(0, 3).map((ins) => `${ins.label} (${ins.value}): ${ins.text}`)
                : items.slice(0, 3).map((it) => `${it.heading}: ${it.text}`),
          };
        } else {
          next.matrix = {
            table: {
              headers: ['Hạng mục', 'Chỉ số / Giá trị', 'Nội dung trọng tâm'],
              rows: items.slice(0, 5).map((it) => [it.heading, it.value, it.text]),
              highlightCol: 1,
              numericCols: [1],
            },
            summaryPoints: items.slice(0, 3).map((it) => `${it.heading}: ${it.text}`),
          };
        }
      }
      break;

    case 'comparison-grid':
      if (!next.comparison) {
        const mid = Math.max(1, Math.ceil(items.length / 2));
        next.comparison = {
          columns: [
            {
              heading: 'Nhóm yếu tố 01',
              accent: 'blue',
              rows: items.slice(0, mid).map((it) => ({
                label: it.heading,
                value: it.value,
                note: it.text,
              })),
            },
            {
              heading: 'Nhóm yếu tố 02',
              accent: 'orange',
              rows: (items.slice(mid).length ? items.slice(mid) : items.slice(0, 1)).map((it) => ({
                label: it.heading,
                value: it.value,
                note: it.text,
              })),
            },
          ],
          keyTakeaway:
            slide.subtitle ??
            items[0]?.text ??
            'Tổng hợp hàm ý quản trị chất lượng trong chuỗi cung ứng ngành hàng bánh KIDO.',
        };
      }
      break;

    case 'process-timeline':
      if (!next.timeline) {
        const padded = [...items];
        while (padded.length < 4) {
          padded.push({
            heading: `Bước 0${padded.length + 1}`,
            value: `0${padded.length + 1}`,
            text: 'Chi tiết triển khai theo quy trình quản trị chất lượng KIDO.',
          });
        }
        next.timeline = {
          steps: padded.slice(0, 4).map((it, idx) => ({
            marker: `0${idx + 1}`,
            title: it.heading,
            subtitle: it.text,
            metric: it.value !== `0${idx + 1}` ? it.value : undefined,
            accent: accents[idx % 3],
          })),
        };
      }
      break;

    case 'interactive-tabs':
      if (!next.tabs?.length) {
        next.tabs = items.slice(0, 3).map((it, idx) => ({
          id: `tab-${idx + 1}`,
          label: it.heading.slice(0, 28),
          metricValue: it.value,
          metricLabel: it.heading,
          summary: it.text,
          bullets: [it.text],
          accent: accents[idx % 3],
          imageKey: idx === 0 ? primaryImageKey : secondaryImageKey,
        }));
      }
      break;

    case 'quote':
      if (!next.quote) {
        next.quote = {
          statement: slide.subtitle || items[0]?.text || slide.title,
          attribution: 'Quản trị Chất lượng Chuỗi Cung ứng Ngành hàng Bánh · Tập đoàn KIDO',
          pillars: items.slice(0, 3).map((it, idx) => ({
            title: it.heading,
            detail: it.text,
            accent: accents[idx % 3],
          })),
        };
      }
      break;

    default:
      break;
  }

  return next;
}

export function createIconFreeformBlock(options?: {
  iconKey?: ExecutiveIconKey;
  iconColor?: string;
  iconAnimated?: boolean;
  iconLabel?: string;
}): FreeformBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    kind: 'icon',
    x: 144,
    y: 120,
    width: 180,
    height: 144,
    iconKey: options?.iconKey ?? 'growth-trend',
    iconColor: options?.iconColor ?? '#C8102E',
    iconAnimated: options?.iconAnimated ?? true,
    iconLabel: options?.iconLabel ?? 'Tiêu chuẩn Chất lượng',
  };
}

export function createGifFreeformBlock(options: {
  gifUrl: string;
  imageCaption?: string;
}): FreeformBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    kind: 'gif',
    x: 156,
    y: 120,
    width: 264,
    height: 192,
    gifUrl: options.gifUrl,
    imageCaption: options.imageCaption ?? '',
    imageFit: 'contain',
  };
}

export function createTableFreeformBlock(
  preset: 'group-roster' | 'blank' = 'blank'
): FreeformBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (preset === 'group-roster') {
    return {
      id,
      kind: 'table',
      x: 48,
      y: 48,
      width: 820,
      height: 360,
      tableData: {
        title: 'DANH SÁCH NHÓM THỰC HIỆN',
        headers: ['STT', 'Họ và tên', 'MSSV', 'Nhiệm vụ', 'Tỷ lệ hoàn thành'],
        rows: [
          ['1', '[Họ và tên thành viên 1]', '[MSSV]', '[Phân công nhiệm vụ]', '100%'],
          ['2', '[Họ và tên thành viên 2]', '[MSSV]', '[Phân công nhiệm vụ]', '100%'],
          ['3', '[Họ và tên thành viên 3]', '[MSSV]', '[Phân công nhiệm vụ]', '100%'],
          ['4', '[Họ và tên thành viên 4]', '[MSSV]', '[Phân công nhiệm vụ]', '100%'],
        ],
      },
    };
  }
  return {
    id,
    kind: 'table',
    x: 84,
    y: 84,
    width: 640,
    height: 276,
    tableData: {
      title: 'Bảng số liệu tùy chỉnh',
      headers: ['STT', 'Hạng mục', 'Giá trị', 'Ghi chú'],
      rows: [
        ['1', 'Chỉ tiêu 01', '100', 'Nhấp trực tiếp vào ô để chỉnh sửa'],
        ['2', 'Chỉ tiêu 02', '200', 'Thêm/xóa hàng & cột ngay trên thanh bảng'],
        ['3', 'Chỉ tiêu 03', '300', 'Hỗ trợ xuất trực tiếp ra PowerPoint (.pptx)'],
      ],
    },
  };
}

export function createChartFreeformBlock(kind: ChartKind = 'grouped-bar'): FreeformBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (kind === 'donut') {
    return {
      id,
      kind: 'chart',
      x: 96,
      y: 84,
      width: 500,
      height: 312,
      chartConfig: {
        kind: 'donut',
        labels: ['Hạng mục A', 'Hạng mục B', 'Hạng mục C'],
        yAxisUnit: '%',
        decimals: 1,
        series: [
          {
            name: 'Cơ cấu tỷ trọng (mẫu)',
            color: '#C8102E',
            values: [50, 30, 20],
            unit: '%',
          },
        ],
      },
    };
  }
  if (kind === 'line') {
    return {
      id,
      kind: 'chart',
      x: 96,
      y: 84,
      width: 560,
      height: 312,
      chartConfig: {
        kind: 'line',
        labels: ['Kỳ 1', 'Kỳ 2', 'Kỳ 3', 'Kỳ 4'],
        yAxisUnit: '%',
        decimals: 1,
        series: [
          {
            name: 'Chỉ tiêu mẫu A',
            color: '#C8102E',
            values: [82, 86, 91, 95],
            unit: '%',
          },
          {
            name: 'Chỉ tiêu mẫu B',
            color: '#D99B26',
            values: [74, 78, 83, 88],
            unit: '%',
          },
        ],
      },
    };
  }
  if (kind === 'horizontal-bar') {
    return {
      id,
      kind: 'chart',
      x: 96,
      y: 84,
      width: 560,
      height: 312,
      chartConfig: {
        kind: 'horizontal-bar',
        labels: ['Hạng mục A', 'Hạng mục B', 'Hạng mục C'],
        yAxisUnit: 'điểm',
        decimals: 0,
        series: [
          {
            name: 'So sánh mẫu',
            color: '#C8102E',
            values: [90, 75, 60],
            unit: 'điểm',
          },
        ],
      },
    };
  }
  if (kind === 'waterfall') {
    return {
      id,
      kind: 'chart',
      x: 96,
      y: 84,
      width: 580,
      height: 312,
      chartConfig: {
        kind: 'waterfall',
        labels: ['Đầu kỳ', 'Yếu tố +1', 'Yếu tố +2', 'Giảm trừ', 'Cuối kỳ'],
        yAxisUnit: 'đơn vị',
        decimals: 0,
        series: [
          {
            name: 'Biểu đồ cầu nối (mẫu)',
            color: '#C8102E',
            values: [100, 25, 15, -10, 130],
            unit: 'đơn vị',
          },
        ],
      },
    };
  }
  return {
    id,
    kind: 'chart',
    x: 96,
    y: 84,
    width: 560,
    height: 312,
    chartConfig: {
      kind: 'grouped-bar',
      labels: ['Kỳ 1', 'Kỳ 2', 'Kỳ 3', 'Kỳ 4'],
      yAxisUnit: 'đơn vị',
      decimals: 0,
      series: [
        {
          name: 'Chỉ tiêu mẫu A',
          color: '#C8102E',
          values: [80, 92, 105, 120],
          unit: 'đơn vị',
        },
        {
          name: 'Chỉ tiêu mẫu B',
          color: '#D99B26',
          values: [65, 74, 86, 98],
          unit: 'đơn vị',
        },
      ],
    },
  };
}

export function createFreeformBlock(
  kind: 'text' | 'image' | 'chart' | 'icon' | 'gif' | 'table'
): FreeformBlock {
  if (kind === 'icon') {
    return createIconFreeformBlock();
  }
  if (kind === 'gif') {
    return createGifFreeformBlock({ gifUrl: '' });
  }
  if (kind === 'table') {
    return createTableFreeformBlock('blank');
  }
  if (kind === 'chart') {
    return createChartFreeformBlock('grouped-bar');
  }
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (kind === 'text') {
    return {
      id,
      kind: 'text',
      x: 96,
      y: 120,
      width: 340,
      height: 120,
      text: 'Ghi chú nổi bật — Nhấp trực tiếp để gõ nội dung mới',
      textStyle: { fontSize: 'md', bold: true, color: '#1E293B', align: 'left' },
    };
  }
  return {
    id,
    kind: 'image',
    x: 132,
    y: 132,
    width: 360,
    height: 240,
    imageKey: 'boardroom',
    imageCaption: 'Khung ảnh mới — Nhấp để tải ảnh hoặc dán link',
    imageFit: 'cover',
  };
}

export function serializeProjectState(state: Omit<ProjectSaveState, 'version' | 'savedAt'>): string {
  const payload: ProjectSaveState = {
    version: 2,
    savedAt: new Date().toISOString(),
    slides: state.slides,
    customLogoUrl: state.customLogoUrl,
    customImages: state.customImages,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseProjectState(
  rawJson: string,
  fallbackBaseSlides: SlideData[]
): Omit<ProjectSaveState, 'version' | 'savedAt'> | null {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;

    // Version 2 full visual project format
    if (Array.isArray((parsed as ProjectSaveState).slides) && (parsed as ProjectSaveState).slides.length > 0) {
      const validSlides = (parsed as ProjectSaveState).slides.filter(
        (s) => s && typeof s === 'object' && typeof s.title === 'string' && typeof s.layout === 'string'
      );
      if (validSlides.length === 0) return null;
      return {
        slides: validSlides,
        customLogoUrl:
          typeof (parsed as ProjectSaveState).customLogoUrl === 'string'
            ? (parsed as ProjectSaveState).customLogoUrl
            : null,
        customImages:
          (parsed as ProjectSaveState).customImages &&
          typeof (parsed as ProjectSaveState).customImages === 'object'
            ? (parsed as ProjectSaveState).customImages
            : {},
      };
    }

    // Legacy v1 overrides map compatibility
    const legacy = parseDeckOverridesJson(rawJson);
    if (legacy) {
      return {
        slides: mergeSlidesWithOverrides(fallbackBaseSlides, legacy),
        customLogoUrl: null,
        customImages: {},
      };
    }

    return null;
  } catch {
    return null;
  }
}

/** Compresses uploaded images client-side so both localStorage and Firestore 1 MiB doc limits stay safe */
export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 1080,
  quality = 0.8,
  maxDataUrlChars = 175_000
): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Không thể đọc file ảnh'));
    };
    reader.onerror = () => reject(new Error('Lỗi đọc file ảnh'));
    reader.readAsDataURL(file);
  });

  // Preserve compact SVGs or already tiny images verbatim
  if (rawDataUrl.length <= maxDataUrlChars && (file.type === 'image/svg+xml' || rawDataUrl.length < 140_000)) {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const baseScale = img.width > maxWidth ? maxWidth / img.width : 1;
      let curScale = baseScale;
      let curQuality = quality;
      let bestResult = rawDataUrl;

      for (let attempt = 0; attempt < 5; attempt += 1) {
        const w = Math.max(1, Math.round(img.width * curScale));
        const h = Math.max(1, Math.round(img.height * curScale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(bestResult);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const encoded = canvas.toDataURL('image/jpeg', curQuality);
        bestResult = encoded;
        if (encoded.length <= maxDataUrlChars) {
          resolve(encoded);
          return;
        }
        curQuality = Math.max(0.45, curQuality - 0.12);
        curScale = curScale * 0.82;
      }

      resolve(bestResult);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}
