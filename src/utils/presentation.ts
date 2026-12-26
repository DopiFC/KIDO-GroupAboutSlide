import type { SlideData, SlideLayout } from '../types/presentation';
export {
  RAW_SOURCE_REFERENCE_REGEX,
  sanitizeDeck,
  sanitizeSlideData,
  sanitizeSlideText,
} from './textSanitizer';

export const SLIDES_STORAGE_KEY = 'kido_bakery_qc_slides_v4_22slides';

export const CORE_LAYOUTS: readonly SlideLayout[] = [
  'cover',
  'section-divider',
  'big-kpi',
  'split-image',
  'interactive-tabs',
  'process-timeline',
  'data-chart',
  'comparison-grid',
  'ecosystem-matrix',
  'quote',
  'closing-qa',
] as const;

export function clampSlideIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(index, total - 1));
}

export function formatViNumber(value: number, decimals = 0): string {
  return value.toLocaleString('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export interface ParsedAnimatedNumber {
  canAnimate: boolean;
  prefix: string;
  target: number;
  decimals: number;
  useThousandsDot: boolean;
  suffix: string;
  original: string;
}

/**
 * Parses the first Vietnamese-formatted number inside a KPI string such as:
 * "70.112.825 triệu đồng", "+18,4%/năm", "−701.128 triệu đồng", "17,11 lần", "5.216 đ"
 * so AnimatedNumber can smoothly count up from 0 and land on the exact original text.
 */
export function parseAnimatedValue(raw: string): ParsedAnimatedNumber {
  const trimmed = raw.trim();
  // Skip range strings like "26,7% – 28,7%" or "39,01% → 36,92%" or dates "2021–2025"
  if (/[→–]/.test(trimmed) && (trimmed.match(/\d/g)?.length ?? 0) > 4) {
    return {
      canAnimate: false,
      prefix: '',
      target: 0,
      decimals: 0,
      useThousandsDot: false,
      suffix: '',
      original: raw,
    };
  }

  const match = raw.match(/^(.*?)([+\-−]?\d[\d.]*(?:,\d+)?)(.*)$/);
  if (!match) {
    return {
      canAnimate: false,
      prefix: '',
      target: 0,
      decimals: 0,
      useThousandsDot: false,
      suffix: '',
      original: raw,
    };
  }

  const [, prefix, numToken, suffix] = match;
  const isNegative = numToken.startsWith('-') || numToken.startsWith('−');
  const signChar = numToken.startsWith('+')
    ? '+'
    : numToken.startsWith('−')
      ? '−'
      : numToken.startsWith('-')
        ? '-'
        : '';

  const unsigned = numToken.replace(/^[+\-−]/, '');
  const useThousandsDot = /\.\d{3}(?:\D|$)/.test(unsigned);
  const commaParts = unsigned.split(',');
  const decimals = commaParts.length === 2 ? commaParts[1].length : 0;
  const normalized = unsigned.replace(/\./g, '').replace(',', '.');
  const parsed = Number.parseFloat(normalized);

  if (!Number.isFinite(parsed)) {
    return {
      canAnimate: false,
      prefix: '',
      target: 0,
      decimals: 0,
      useThousandsDot: false,
      suffix: '',
      original: raw,
    };
  }

  return {
    canAnimate: true,
    prefix: prefix + (isNegative ? signChar : signChar === '+' ? '+' : ''),
    target: Math.abs(parsed),
    decimals,
    useThousandsDot,
    suffix,
    original: raw,
  };
}

export function formatAnimatedStep(parsed: ParsedAnimatedNumber, progress: number): string {
  if (!parsed.canAnimate || progress >= 1) return parsed.original;
  const current = parsed.target * Math.max(0, Math.min(1, progress));
  let formatted: string;
  if (parsed.useThousandsDot) {
    formatted = current.toLocaleString('vi-VN', {
      minimumFractionDigits: parsed.decimals,
      maximumFractionDigits: parsed.decimals,
    });
  } else {
    formatted = current.toFixed(parsed.decimals).replace('.', ',');
  }
  return `${parsed.prefix}${formatted}${parsed.suffix}`;
}

export function mergeSlidesWithOverrides(
  baseSlides: SlideData[],
  overrides: Record<number, SlideData>
): SlideData[] {
  return baseSlides.map((slide) => overrides[slide.id] ?? slide);
}

export function parseDeckOverridesJson(rawJson: string): Record<number, SlideData> | null {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const result: Record<number, SlideData> = {};
    for (const [key, val] of Object.entries(parsed)) {
      const id = Number(key);
      if (
        Number.isInteger(id) &&
        id >= 1 &&
        id <= 200 &&
        val &&
        typeof val === 'object' &&
        typeof (val as SlideData).title === 'string' &&
        typeof (val as SlideData).layout === 'string'
      ) {
        result[id] = val as SlideData;
      }
    }
    return result;
  } catch {
    return null;
  }
}

export interface ChartScale {
  min: number;
  max: number;
  ticks: number[];
}

export function computeChartScale(values: number[], includeZero = true): ChartScale {
  if (values.length === 0) {
    return { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] };
  }
  let rawMin = Math.min(...values);
  let rawMax = Math.max(...values);

  if (includeZero) {
    rawMin = Math.min(0, rawMin);
    rawMax = Math.max(0, rawMax);
  }

  if (rawMin === rawMax) {
    rawMax = rawMin + 10;
  }

  const range = rawMax - rawMin;
  const roughStep = range / 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const normalized = roughStep / magnitude;

  let niceNormalized: number;
  if (normalized <= 1) niceNormalized = 1;
  else if (normalized <= 2) niceNormalized = 2;
  else if (normalized <= 2.5) niceNormalized = 2.5;
  else if (normalized <= 5) niceNormalized = 5;
  else niceNormalized = 10;

  const step = niceNormalized * magnitude;
  const min = Math.floor(rawMin / step) * step;
  const max = Math.ceil(rawMax / step) * step;

  const ticks: number[] = [];
  const tickCount = Math.round((max - min) / step);
  for (let i = 0; i <= tickCount; i++) {
    ticks.push(Number((min + i * step).toFixed(6)));
  }

  return { min, max, ticks };
}

export interface DeckValidationReport {
  isValid: boolean;
  totalSlides: number;
  darkSlideCount: number;
  lightRatio: number;
  missingLayouts: SlideLayout[];
  chaptersPresent: number[];
  errors: string[];
}

export function validateDeckIntegrity(slides: SlideData[]): DeckValidationReport {
  const errors: string[] = [];
  const totalSlides = slides.length;
  if (totalSlides < 2) {
    errors.push(`Expected at least 2 slides, got ${totalSlides}`);
  }
  if (totalSlides > 100) {
    errors.push(`Slide count ${totalSlides} exceeds Firestore deck limit (100)`);
  }

  const ids = new Set(slides.map((s) => s.id));
  if (ids.size !== totalSlides) {
    errors.push('Slide IDs are not unique');
  }

  const layoutSet = new Set(slides.map((s) => s.layout));
  const missingLayouts = CORE_LAYOUTS.filter((layout) => !layoutSet.has(layout));

  const chapterSet = new Set(
    slides.map((s) => s.chapterNumber).filter((c) => c >= 1 && c <= 5)
  );
  const chaptersPresent = Array.from(chapterSet).sort((a, b) => a - b);

  const darkSlideCount = slides.filter((s) => s.theme === 'dark').length;
  const lightRatio = totalSlides > 0 ? (totalSlides - darkSlideCount) / totalSlides : 0;
  if (lightRatio < 0.8) {
    errors.push(`Expected >= 80% light slides, got ${(lightRatio * 100).toFixed(1)}%`);
  }

  return {
    isValid: errors.length === 0,
    totalSlides,
    darkSlideCount,
    lightRatio,
    missingLayouts,
    chaptersPresent,
    errors,
  };
}
