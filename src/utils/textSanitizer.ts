import type { SlideData } from '../types/presentation';

export interface SanitizeTextResult {
  text: string;
  removedCount: number;
}

export interface SanitizeSlideResult {
  slide: SlideData;
  removedCount: number;
}

export interface SanitizeDeckResult {
  slides: SlideData[];
  totalRemoved: number;
  affectedSlides: number;
}

const SECTION_BADGE_MAP: Record<string, string> = {
  'Trang 6 – 10 PDF': 'Chương 01 · Khung lý thuyết',
  'Trang 11 – 19 PDF': 'Chương 02 · Thực trạng KIDO',
  'Trang 20 – 25 PDF': 'Chương 03 · Rủi ro & Ưu tiên',
  'Trang 26 – 33 PDF': 'Chương 04 · Giải pháp & 90 ngày',
};

const TIMELINE_METRIC_MAP: Record<string, string> = {
  'Tr. 7–10': 'Khung chuẩn mực',
  'Tr. 11–19': 'Hiện trạng QCMS',
  'Tr. 20–25': 'Rủi ro & 5M1E',
  'Tr. 26–33': 'Thí điểm PDCA',
  'Mục 1.1 – 1.3': 'Nền tảng & Quy mô',
  'Mục 2.1 – 2.3': 'Cơ cấu & Xu hướng',
  'Mục 3.1 – 3.7': '6 Nhóm Chỉ tiêu',
  'Mục 4.1 – 4.6': 'Ngành & Cập nhật 2026',
  'Mục 5.1 – 5.8': 'Rủi ro & Hành động',
};

const DIAGRAM_BADGE_MAP: Record<string, string> = {
  'Hình 1.1': 'Chu trình PDCA',
  'Hình 2.2': 'Mô hình QCMS',
  'Hình 2.3': 'Phân công QA/QC',
  'Hình 2.4': 'Tổ chức QA',
  'Hình 2.5 · Toàn trang': 'Vận hành 7 làn',
  'Hình 2.6 · 5S': 'S2 · Sắp xếp 5S',
  'Hình 2.7 · Chỉ tiêu 1 & 2': 'Chỉ tiêu 1 & 2',
  'Hình 2.8 · Chỉ tiêu 3 & 4': 'Chỉ tiêu 3 & 4',
  'Hình 3.2 · COQ': 'Mô hình COQ',
  'Hình B.1': 'Tháp ATTP',
  'Hình B.2': 'Phân loại DMS',
  'S3 · Hình B.3': 'S3 · Sạch sẽ',
  'S4 · Hình B.4': 'S4 · Săn sóc',
  'S5 · Hình B.5': 'S5 · Sẵn sàng',
};

const COMPARISON_VALUE_MAP: Record<string, string> = {
  'Hình 2.2 & 2.3': 'Thiết kế QCMS',
  'Mục 3.1': 'Kiểm soát đa điểm',
  'Mục 2.1': 'Chuỗi lạnh nội bộ',
  'Mục 3.7': 'Thiếu QA thị trường',
  'Mục 2.1 & 3.7': 'Đỉnh mùa Trung thu',
  'Mục 2.6 & 3.5': 'Chỉ tiêu gộp',
};

const EXACT_TITLE_MAP: Record<string, string> = {
  'Hình B.1 (Tháp 5 tầng CL & ATTP) & Hình B.2 (Phân loại tài liệu DMS)':
    'Tháp 5 tầng Chất lượng – ATTP & Phân loại tài liệu DMS',
  'Hình B.3 (S3 Sạch sẽ), Hình B.4 (S4 3S hằng ngày) & Hình B.5 (S5 Đánh giá định kỳ)':
    'Thực hành 5S hằng ngày: Sạch sẽ (S3), Săn sóc (S4) & Sẵn sàng (S5)',
};

/**
 * Regex dùng trong kiểm thử để phát hiện bất kỳ dấu vết trích dẫn thô nào từ tài liệu nguồn
 * (số trang PDF, mã Hình/Bảng/Sơ đồ) còn sót trong nội dung slide.
 */
export const RAW_SOURCE_REFERENCE_REGEX =
  /\bPDF\b|\(\s*(?:TR\.?|Tr\.?|Trang|trang)\s*[\d–\-,\s]+(?:PDF)?\s*\)|\b(?:TR\.|Tr\.)\s*\d+|\b(?:Trang|trang)\s+\d+|\(\s*(?:Xem\s+)?(?:Bảng|Hình|Sơ đồ)\s+[A-Z0-9]+(?:\.[A-Z0-9]+)?[^)]*\)|\b(?:Bảng|Hình|Sơ đồ)\s+(?:M|[A-Z]|\d)\.\d+\b|\bPhụ\s*lục\b|\bmục\s*[1-5]\.\d+\b|\btrang\s*chiếu\b|DESIGNED\s*BY/iu;

/**
 * Lược bỏ sạch các ký hiệu tham chiếu tài liệu nguồn (VD: "(TR. 11–19 PDF)", "Trang 6 – 10 PDF",
 * "(Hình 2.2)", "Bảng 1.1 — ", "Sơ đồ 2.1", "(tr. 8 PDF)") mà vẫn giữ nguyên 100% số liệu chuyên môn
 * và ngữ pháp tiếng Việt tự nhiên.
 */
export function sanitizeSlideText(raw: string): SanitizeTextResult {
  if (!raw || typeof raw !== 'string') {
    return { text: raw ?? '', removedCount: 0 };
  }

  const trimmedExact = raw.trim();
  if (EXACT_TITLE_MAP[trimmedExact]) {
    return { text: EXACT_TITLE_MAP[trimmedExact], removedCount: 2 };
  }
  if (SECTION_BADGE_MAP[trimmedExact]) {
    return { text: SECTION_BADGE_MAP[trimmedExact], removedCount: 1 };
  }
  if (TIMELINE_METRIC_MAP[trimmedExact]) {
    return { text: TIMELINE_METRIC_MAP[trimmedExact], removedCount: 1 };
  }
  if (DIAGRAM_BADGE_MAP[trimmedExact]) {
    return { text: DIAGRAM_BADGE_MAP[trimmedExact], removedCount: 1 };
  }
  if (COMPARISON_VALUE_MAP[trimmedExact]) {
    return { text: COMPARISON_VALUE_MAP[trimmedExact], removedCount: 1 };
  }

  let text = raw;
  let removedCount = 0;

  const replaceCounted = (
    pattern: RegExp,
    replacer: string | ((...args: string[]) => string)
  ) => {
    text = text.replace(pattern, (...args) => {
      removedCount += 1;
      if (typeof replacer === 'function') {
        return replacer(...(args as string[]));
      }
      return replacer;
    });
  };

  // 1. "(15 NGUỒN · TR. 34 PDF)" -> "(15 NGUỒN)"
  replaceCounted(
    /\(\s*(\d+\s+NGUỒN)\s*[·•\-]\s*(?:TR\.?|Tr\.?|Trang)\s*[\d–\-,\s]+(?:PDF)?\s*\)/giu,
    (_m, g1) => `(${g1})`
  );

  // 2. Parenthesized PDF filename citations like "(20260420_KDC_AR2025_VN.pdf)"
  replaceCounted(/\s*\(\s*[^()]*?\.pdf\s*\)/giu, '');

  // 3. Parenthesized page / PDF refs: "(TR. 11–19 PDF)", "(tr. 8 PDF)", "(tr. 31–32)", "(Tr. 37 PDF)"
  replaceCounted(
    /\s*\(\s*(?:TR\.?|Tr\.?|Trang|trang)\s*\d+(?:\s*[–\-&,]\s*\d+)*(?:\s*PDF)?\s*\)/giu,
    ''
  );

  // 4. Parenthesized Table / Figure / Diagram / Section refs:
  //    "(Hình 2.2)", "(Hình 2.3, 2.4)", "(Hình 2.5, Bảng 2.1)", "(Bảng M.1)", "(Bảng 3.5, tr. 25 PDF)"
  replaceCounted(
    /\s*\(\s*(?:Xem\s+|xem\s+|theo\s+|từ\s+|tại\s+)?(?:Bảng|Hình|Sơ đồ|Biểu đồ|Mục)\s+(?:M|[A-Z]|\d)(?:\.[A-Z0-9]+)?(?:\s*(?:&|,|–|-|và|đến|·)\s*(?:Bảng|Hình|Sơ đồ|Biểu đồ|Mục|TR\.?|Tr\.?|tr\.?|Trang)?\s*[A-Z0-9]+(?:\.[A-Z0-9]+)?(?:\s*PDF)?)*\s*\)/gu,
    ''
  );

  // 5. Trailing / separator PDF page markers: " · Trang 10 PDF", " · Tr. 37 PDF", ", trang 33 PDF"
  replaceCounted(
    /\s*(?:[·•,|—–-])\s*(?:TR\.?|Tr\.?|Trang|trang)\s*\d+(?:\s*[–-]\s*\d+)?\s*PDF\b/giu,
    ''
  );
  replaceCounted(/\b(?:trang|Trang)\s+\d+(?:\s*[–-]\s*\d+)?\s+PDF\s+(?:tiểu luận\s+)?/gu, '');
  replaceCounted(/\b(?:TR\.?|Tr\.?|Trang|trang)\s*\d+(?:\s*[–-]\s*\d+)?\s+PDF\b/giu, '');
  replaceCounted(/\btrích\s+từ\s+trang\s+\d+\s+của\s+tiểu\s+luận/giu, 'của báo cáo nghiên cứu');
  replaceCounted(/\bTrang\s+\d+\s+của\s+tiểu\s+luận/gu, 'Phần mở đầu');
  replaceCounted(/\btrích\s+từ\s+PDF\b/giu, 'từ tư liệu gốc');

  // 6. Leading numbered figure/table/diagram labels:
  //    "Bảng 1.1 — ", "Bảng M.1 ", "Hình 2.2 — ", "Hình 2.2. ", "Hình 2.7 & Hình 2.8 — ", "Sơ đồ 2.1 — "
  replaceCounted(
    /^\s*(?:Bảng|Hình|Sơ đồ|Biểu đồ)\s+(?:M|[A-Z]|\d)\.[A-Z0-9]+(?:\s*(?:&|và|–|-)\s*(?:Bảng|Hình|Sơ đồ|Biểu đồ)?\s*(?:M|[A-Z]|\d)\.[A-Z0-9]+)?\s*(?:[—–:\-·•.]\s*|\s+)/u,
    ''
  );

  // 7. Mid-string "Nguồn: Hình 2.1 — " or "Nguồn: Bảng 3.2 — "
  replaceCounted(
    /(Nguồn:\s*)(?:Bảng|Hình|Sơ đồ|Biểu đồ)\s+(?:M|[A-Z]|\d)\.[A-Z0-9]+(?:\s*(?:&|và|–|-)\s*(?:Bảng|Hình|Sơ đồ|Biểu đồ)?\s*(?:M|[A-Z]|\d)\.[A-Z0-9]+)?\s*(?:[—–:\-·•.]\s*)?/gu,
    (_m, g1) => g1
  );

  // 8. Inline connectors like "& Bảng M.1 ", "& Bảng 1.2 ", "· Bảng 3.1", "· Hình 2.2"
  replaceCounted(
    /\s*[·•]\s*(?:Bảng|Hình|Sơ đồ|Biểu đồ)\s+(?:M|[A-Z]|\d)\.[A-Z0-9]+(?:\s*(?:&|và|–|-)\s*(?:Bảng|Hình|Sơ đồ)?\s*(?:M|[A-Z]|\d)\.[A-Z0-9]+)?/gu,
    ''
  );
  replaceCounted(
    /(&\s*)(?:Bảng|Hình|Sơ đồ|Biểu đồ)\s+(?:M|[A-Z]|\d)\.[A-Z0-9]+\s+/gu,
    (_m, g1) => g1
  );

  // 9. Inline prose references: "tại Bảng 3.4", "theo Hình 2.3", "ở Hình 2.8", "từ Hình 2.3 và Hình 2.5"
  replaceCounted(
    /\s*\b(?:tại|theo|ở|từ|như|trên|trong|xem)\s+(?:Bảng|Hình|Sơ đồ)\s+(?:M|[A-Z]|\d)\.[A-Z0-9]+(?:\s*(?:&|,|và|–|-|đến)\s*(?:Bảng|Hình|Sơ đồ)?\s*(?:M|[A-Z]|\d)\.[A-Z0-9]+)*/giu,
    ''
  );

  // 10. Remaining standalone "Bảng X.Y", "Hình X.Y", "Sơ đồ X.Y" tokens
  replaceCounted(
    /\b(?:Bảng|Hình|Sơ đồ)\s+(?:M|[A-Z]|\d)\.[A-Z0-9]+(?:\s*(?:&|và|–|-|đến)\s*(?:Bảng|Hình|Sơ đồ)?\s*(?:M|[A-Z]|\d)\.[A-Z0-9]+)*(?:\s*[—–:\-.]\s*)?/gu,
    ''
  );

  // 11. Strip numbered sub-section prefixes in kickers/headings & prose: "1.1. ", "2.3. ", "Mục 1.3 ", "theo mục 4.2"
  //     Exclude 3-digit Vietnamese thousands numbers like "2.301 người mắc" via \d{1,2}(?!\d)
  replaceCounted(
    /^\s*(?:[1-5]\.\d{1,2}(?!\d)(?:\.\d{1,2}(?!\d))?(?:\s*(?:&|–|-)\s*[1-5]\.\d{1,2}(?!\d)(?:\.\d{1,2}(?!\d))?)?\.?\s+)/u,
    ''
  );
  replaceCounted(/([&·]\s*)[1-5]\.\d+(?:\.\d+)?\.\s+/gu, (_m, g1) => g1);
  replaceCounted(/\bMục\s+[1-5]\.\d+(?:\s*(?:&|và|–|-)\s*[1-5]\.\d+)*\s*(?:và\s+)?/gu, '');
  replaceCounted(
    /\s*\b(?:ở|tại|theo|sang|thí điểm)\s+mục\s+[1-5]\.\d+(?:\s*(?:&|và|–|-)\s*[1-5]\.\d+)*/giu,
    ''
  );
  replaceCounted(/\bmục\s+[1-5]\.\d+\s+/giu, '');
  replaceCounted(
    /\s*\(\s*[1-5]\.\d+(?:\s*(?:&|,|–|-|và)\s*[1-5]\.\d+)*\s*\)/gu,
    ''
  );

  // 12. Clean up slide-index leftover phrases (only when preceded by separator or inside parentheses)
  replaceCounted(/(?:\s*[·•,]\s*slide\s+\d+\b|\s*\(\s*slide\s+\d+\s*\))/giu, '');

  // 13. Structural whitespace & punctuation normalization
  text = text
    .replace(/\(\s*\)/g, '')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s*[·•]\s*[·•]\s*/g, ' · ')
    .replace(/\s*—\s*—\s*/g, ' — ')
    .replace(/^\s*[·•—–:\-,]\s+/u, '')
    .replace(/\s+[·•—–\-]\s*$/u, '')
    .replace(/:\s*—\s*/g, ': ')
    .replace(/\(\s*[·•,;—–\-]\s*/g, '(')
    .replace(/\s*[·•,;—–\-]\s*\)/g, ')')
    .replace(/^Nguồn:\s*$/iu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Capitalize first letter if stripping a leading prefix left a lowercase start
  if (
    removedCount > 0 &&
    text.length > 0 &&
    /^[a-zàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/.test(text)
  ) {
    text = text.charAt(0).toUpperCase() + text.slice(1);
  }

  return { text, removedCount };
}

/**
 * Làm sạch đệ quy toàn bộ trường văn bản hiển thị của một SlideData mà tuyệt đối không chạm vào
 * id, layout, theme, URL hình ảnh, asset key hay mã màu hex.
 */
export function sanitizeSlideData(slide: SlideData): SanitizeSlideResult {
  let removedCount = 0;

  const clean = (val: string | undefined): string => {
    if (!val) return val ?? '';
    const res = sanitizeSlideText(val);
    removedCount += res.removedCount;
    return res.text;
  };

  const cleanOpt = (val: string | undefined): string | undefined => {
    if (val === undefined) return undefined;
    const res = sanitizeSlideText(val);
    removedCount += res.removedCount;
    return res.text;
  };

  const nextSlide: SlideData = {
    ...slide,
    kicker: clean(slide.kicker),
    title: clean(slide.title),
    subtitle: cleanOpt(slide.subtitle),
    speakerNotes: slide.speakerNotes.map((n) => clean(n)),
  };

  if (slide.sectionMeta) {
    nextSlide.sectionMeta = {
      ...slide.sectionMeta,
      sectionBadge: cleanOpt(slide.sectionMeta.sectionBadge),
      topics: slide.sectionMeta.topics.map((t) => clean(t)),
    };
  }

  if (slide.kpis) {
    nextSlide.kpis = slide.kpis.map((k) => ({
      ...k,
      label: clean(k.label),
      value: clean(k.value),
      delta: cleanOpt(k.delta),
      detail: clean(k.detail),
    }));
  }

  if (slide.splitMedia) {
    nextSlide.splitMedia = {
      ...slide.splitMedia,
      imageCaption: clean(slide.splitMedia.imageCaption),
      bullets: slide.splitMedia.bullets.map((b) => ({
        heading: clean(b.heading),
        text: clean(b.text),
      })),
      callout: slide.splitMedia.callout
        ? {
            ...slide.splitMedia.callout,
            label: clean(slide.splitMedia.callout.label),
            value: clean(slide.splitMedia.callout.value),
          }
        : undefined,
    };
  }

  if (slide.tabs) {
    nextSlide.tabs = slide.tabs.map((tab) => ({
      ...tab,
      label: clean(tab.label),
      metricLabel: clean(tab.metricLabel),
      summary: clean(tab.summary),
      bullets: tab.bullets.map((b) => clean(b)),
    }));
  }

  if (slide.executiveBrief) {
    nextSlide.executiveBrief = {
      decisions: slide.executiveBrief.decisions.map((d) => clean(d)),
      methodNote: clean(slide.executiveBrief.methodNote),
      chapters: slide.executiveBrief.chapters.map((ch) => ({
        ...ch,
        index: clean(ch.index),
        title: clean(ch.title),
        scope: clean(ch.scope),
      })),
    };
  }

  if (slide.timeline) {
    nextSlide.timeline = {
      ...slide.timeline,
      footerNote: cleanOpt(slide.timeline.footerNote),
      steps: slide.timeline.steps.map((st) => ({
        ...st,
        title: clean(st.title),
        subtitle: clean(st.subtitle),
        metric: cleanOpt(st.metric),
      })),
      ...(slide.timeline.formsSummary
        ? {
            formsSummary: slide.timeline.formsSummary.map((f) => ({
              ...f,
              title: clean(f.title),
              badge: clean(f.badge),
              text: clean(f.text),
            })),
          }
        : {}),
    };
  }

  if (slide.chart) {
    nextSlide.chart = {
      config: {
        ...slide.chart.config,
        footnote: cleanOpt(slide.chart.config.footnote),
        highlightNote: cleanOpt(slide.chart.config.highlightNote),
      },
      insights: slide.chart.insights.map((ins) => ({
        ...ins,
        label: clean(ins.label),
        value: clean(ins.value),
        text: clean(ins.text),
      })),
    };
  }

  if (slide.comparison) {
    nextSlide.comparison = {
      keyTakeaway: clean(slide.comparison.keyTakeaway),
      columns: slide.comparison.columns.map((col) => ({
        ...col,
        heading: clean(col.heading),
        subheading: cleanOpt(col.subheading),
        rows: col.rows.map((r) => ({
          label: clean(r.label),
          value: clean(r.value),
          note: cleanOpt(r.note),
        })),
      })),
    };
  }

  if (slide.matrix) {
    nextSlide.matrix = {
      table: {
        ...slide.matrix.table,
        headers: slide.matrix.table.headers.map((h) => clean(h)),
        rows: slide.matrix.table.rows.map((row) => row.map((cell) => clean(cell))),
        footnote: cleanOpt(slide.matrix.table.footnote),
      },
      summaryPoints: slide.matrix.summaryPoints.map((pt) => clean(pt)),
    };
  }

  if (slide.quote) {
    nextSlide.quote = {
      statement: clean(slide.quote.statement),
      attribution: clean(slide.quote.attribution),
      pillars: slide.quote.pillars.map((p) => ({
        ...p,
        title: clean(p.title),
        detail: clean(p.detail),
      })),
    };
  }

  if (slide.bento) {
    nextSlide.bento = {
      ...slide.bento,
      cards: slide.bento.cards.map((c) => ({
        ...c,
        title: clean(c.title),
        metric: cleanOpt(c.metric),
        text: clean(c.text),
      })),
      images: slide.bento.images.map((img) => ({
        ...img,
        caption: clean(img.caption),
      })),
    };
  }

  if (slide.photoShowcase) {
    nextSlide.photoShowcase = {
      images: slide.photoShowcase.images.map((img) => ({
        ...img,
        caption: clean(img.caption),
      })),
      highlights: slide.photoShowcase.highlights.map((h) => ({
        ...h,
        label: clean(h.label),
        text: clean(h.text),
      })),
    };
  }

  if (slide.diagram) {
    nextSlide.diagram = {
      ...slide.diagram,
      footerNote: cleanOpt(slide.diagram.footerNote),
      items: slide.diagram.items.map((item) => ({
        ...item,
        caption: clean(item.caption),
        sourcePage: clean(item.sourcePage),
        badge: cleanOpt(item.badge),
      })),
      highlights: slide.diagram.highlights.map((h) => ({
        ...h,
        label: clean(h.label),
        text: clean(h.text),
      })),
      ...(slide.diagram.compactTable
        ? {
            compactTable: {
              ...slide.diagram.compactTable,
              title: clean(slide.diagram.compactTable.title),
              summary: cleanOpt(slide.diagram.compactTable.summary),
              rows: slide.diagram.compactTable.rows.map((r) => ({
                ...r,
                label: clean(r.label),
                detail: clean(r.detail),
                value: clean(r.value),
              })),
            },
          }
        : {}),
    };
  }

  if (slide.ishikawa) {
    nextSlide.ishikawa = {
      ...slide.ishikawa,
      caption: clean(slide.ishikawa.caption),
      sourcePage: clean(slide.ishikawa.sourcePage),
      takeaway: clean(slide.ishikawa.takeaway),
      topBranches: slide.ishikawa.topBranches.map((b) => ({
        ...b,
        causes: b.causes.map((c) => clean(c)),
      })),
      bottomBranches: slide.ishikawa.bottomBranches.map((b) => ({
        ...b,
        causes: b.causes.map((c) => clean(c)),
      })),
      ...(slide.ishikawa.sideNotes
        ? {
            sideNotes: slide.ishikawa.sideNotes.map((n) => ({
              ...n,
              label: clean(n.label),
              badge: cleanOpt(n.badge),
              text: clean(n.text),
            })),
          }
        : {}),
    };
  }

  if (slide.closing) {
    nextSlide.closing = {
      ...slide.closing,
      contactNote: clean(slide.closing.contactNote),
      actionPillars: slide.closing.actionPillars.map((p) => ({
        ...p,
        title: clean(p.title),
        detail: clean(p.detail),
      })),
      references: slide.closing.references.map((r) => clean(r)),
    };
  }

  if (slide.freeBlocks?.length) {
    nextSlide.freeBlocks = slide.freeBlocks.map((blk) => ({
      ...blk,
      text: cleanOpt(blk.text),
      imageCaption: cleanOpt(blk.imageCaption),
      iconLabel: cleanOpt(blk.iconLabel),
    }));
  }

  return { slide: removedCount > 0 ? nextSlide : slide, removedCount };
}

export function sanitizeDeck(slides: SlideData[]): SanitizeDeckResult {
  let totalRemoved = 0;
  let affectedSlides = 0;
  const cleanedSlides = slides.map((s) => {
    const res = sanitizeSlideData(s);
    if (res.removedCount > 0) {
      totalRemoved += res.removedCount;
      affectedSlides += 1;
    }
    return res.slide;
  });
  return { slides: cleanedSlides, totalRemoved, affectedSlides };
}
