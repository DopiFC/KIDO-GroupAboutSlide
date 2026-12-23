import { getSlideVisualImages } from '../data/assets';
import type {
  ChartConfig,
  ChartKind,
  ChartSeries,
  FreeformBlock,
  MatrixTable,
  SlideData,
  SlideLayout,
} from '../types/presentation';
import { formatViNumber } from './presentation';

export const FPT_SERIES_PALETTE = ['#C8102E', '#D99B26', '#15803D', '#5C3A21', '#64748B'] as const;

export interface ParsedTabularResult {
  headers: string[];
  rows: string[][];
  chartConfig: ChartConfig;
  matrixTable: MatrixTable;
}

export interface SeriesStats {
  name: string;
  unit: string;
  startLabel: string;
  endLabel: string;
  startValue: number;
  endValue: number;
  absChange: number;
  pctChange: number | null;
  yoyChange: number | null;
  yoyPct: number | null;
  cagr: number | null;
  peak: { label: string; value: number };
  trough: { label: string; value: number };
  hasNegative: boolean;
  hasPositive: boolean;
  latestSharePct: number | null;
}

export interface GeneratedInsight {
  id: string;
  tag: 'Xu hướng' | 'CAGR' | 'Đỉnh / Đáy' | 'Tỷ trọng' | 'Âm / Dương' | 'So sánh';
  label: string;
  value: string;
  text: string;
  accent: 'blue' | 'orange' | 'green';
}

export interface DataAnalysisSummary {
  seriesStats: SeriesStats[];
  insights: GeneratedInsight[];
  hasNegativeValues: boolean;
  isTimeSeries: boolean;
  sumsToHundred: boolean;
}

export interface ChartRecommendation {
  kind: ChartKind;
  label: string;
  badge: string;
  reason: string;
  score: number;
}

export type SlideContentProfile =
  | 'text-only'
  | 'text-single-image'
  | 'text-multi-image'
  | 'data-visual';

export interface LayoutRecommendation {
  id: string;
  label: string;
  reason: string;
  layout: SlideLayout;
  imagePosition?: 'left' | 'right';
  hideMediaStrip?: boolean;
  badge: string;
}

export interface SlideCompositionAnalysis {
  profile: SlideContentProfile;
  profileLabel: string;
  imageCount: number;
  textItemCount: number;
  hasChart: boolean;
  hasTable: boolean;
  recommendations: LayoutRecommendation[];
}

/**
 * Parses Vietnamese or standard numeric strings such as:
 * "70.112.825", "16,02%", "−1.446.699", "+23,42%", "1,40 lần", "-3.81"
 */
export function parseViNumberString(raw: string): number | null {
  if (!raw) return null;
  const cleaned = raw
    .trim()
    .replace(/\u2212|\u2013|\u2014/g, '-') // unicode minus / en-dash / em-dash
    .replace(/\s+/g, '')
    .replace(/^(≈|~)/, '')
    .replace(/(triệuđồng|tỷđồng|đồng\/cp|đ\.%|%|lần|ngày|vòng|điểm|MW)$/i, '');

  if (!cleaned || cleaned === '-' || cleaned === '–' || cleaned === 'N/A') return null;
  if (!/^[+-]?\d[\d.,]*$/.test(cleaned)) return null;

  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');

  let normalized = cleaned;
  if (hasComma && hasDot) {
    // Vietnamese: 12.345,67 vs English: 12,345.67
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      normalized = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = cleaned.replace(/,/g, '');
    }
  } else if (hasComma) {
    const parts = cleaned.split(',');
    // Single comma with 1-2 decimals -> Vietnamese decimal (e.g. "16,02")
    if (parts.length === 2 && parts[1].length <= 2) {
      normalized = cleaned.replace(',', '.');
    } else if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      normalized = cleaned.replace(/,/g, '');
    } else {
      normalized = cleaned.replace(',', '.');
    }
  } else if (hasDot) {
    const parts = cleaned.split('.');
    // Thousands separator pattern: e.g. 70.112.825 or 5.349
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      normalized = cleaned.replace(/\./g, '');
    }
  }

  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function inferUnitAndDecimals(rawCells: string[], headerText: string): { unit: string; decimals: number } {
  const joined = `${headerText} ${rawCells.join(' ')}`.toLowerCase();
  let unit = 'triệu đồng';
  if (joined.includes('%') || joined.includes('tỷ trọng') || joined.includes('biên') || joined.includes('roe') || joined.includes('roa')) {
    unit = '%';
  } else if (joined.includes('ngày') || joined.includes('dso') || joined.includes('ccc')) {
    unit = 'ngày';
  } else if (joined.includes('lần') || joined.includes('hệ số')) {
    unit = 'lần';
  } else if (joined.includes('vòng')) {
    unit = 'vòng';
  } else if (joined.includes('điểm') || joined.includes('định gốc')) {
    unit = 'điểm';
  } else if (joined.includes('đồng/cp') || joined.includes('eps')) {
    unit = 'đồng/cp';
  }

  let maxDecimals = 0;
  for (const cell of rawCells) {
    const m = cell.trim().match(/,(\d{1,2})(?:\D|$)/);
    if (m) {
      maxDecimals = Math.max(maxDecimals, m[1].length);
    }
  }

  if (unit === 'triệu đồng' && maxDecimals === 0) {
    return { unit, decimals: 0 };
  }
  return { unit, decimals: Math.min(2, maxDecimals || (unit === '%' || unit === 'lần' ? 2 : 0)) };
}

function isTimeLikeLabel(label: string): boolean {
  const t = label.trim();
  return /^(20\d{2}|19\d{2}|Q[1-4]|T\d{1,2}|\d{2}\/\d{2}|10T|Năm)/i.test(t);
}

/**
 * Parses tabular text pasted directly from Word, Excel, or Markdown tables
 * into both a ChartConfig and a MatrixTable without losing precision.
 */
export function parseTabularPaste(rawText: string): ParsedTabularResult | null {
  const rawLines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^\|?[\s:-]+\|?$/.test(l));

  if (rawLines.length < 2) return null;

  const splitRow = (line: string): string[] => {
    if (line.includes('\t')) {
      return line.split('\t').map((c) => c.trim());
    }
    if (line.includes('|')) {
      return line
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim());
    }
    if (line.includes(';')) {
      return line.split(';').map((c) => c.trim());
    }
    return line.split(',').map((c) => c.trim());
  };

  const grid = rawLines.map(splitRow).filter((r) => r.length >= 2);
  if (grid.length < 2) return null;

  const maxCols = Math.max(...grid.map((r) => r.length));
  const normalizedGrid = grid.map((r) => {
    const copy = [...r];
    while (copy.length < maxCols) copy.push('');
    return copy;
  });

  const headerRow = normalizedGrid[0];
  const dataRows = normalizedGrid.slice(1);

  // Determine orientation:
  // Pattern A (Financial tables): Row 0 has period labels in col 1..N (e.g. Chỉ tiêu | 2021 | 2022 | 2023)
  // Pattern B (Category columns): Col 0 has period/category labels (e.g. Năm | Doanh thu | LNST)
  const headerNumericCols = headerRow.slice(1).filter((h) => isTimeLikeLabel(h)).length;
  const col0TimeCount = dataRows.filter((r) => isTimeLikeLabel(r[0])).length;
  const rowsAreSeries = headerNumericCols >= 2 || (col0TimeCount === 0 && dataRows.length <= 5 && headerRow.length >= 4);

  const allDataTokens = dataRows.flatMap((r) => r.slice(1));
  const { unit, decimals } = inferUnitAndDecimals(allDataTokens, headerRow.join(' '));

  let labels: string[] = [];
  const series: ChartSeries[] = [];

  if (rowsAreSeries) {
    // Filter out non-numeric summary columns like "CAGR" if we also have year columns
    const validColIndices: number[] = [];
    for (let c = 1; c < headerRow.length; c++) {
      const colHeader = headerRow[c].toLowerCase();
      if (colHeader.includes('cagr') && headerRow.length > 3) continue;
      const hasAnyNumber = dataRows.some((r) => parseViNumberString(r[c]) !== null);
      if (hasAnyNumber) validColIndices.push(c);
    }
    if (validColIndices.length === 0) return null;

    labels = validColIndices.map((c) => headerRow[c] || `Cột ${c}`);
    dataRows.forEach((row, rIdx) => {
      const vals = validColIndices.map((c) => parseViNumberString(row[c]) ?? 0);
      const anyValid = validColIndices.some((c) => parseViNumberString(row[c]) !== null);
      if (!anyValid) return;
      series.push({
        name: row[0] || `Chỉ tiêu ${rIdx + 1}`,
        color: FPT_SERIES_PALETTE[series.length % FPT_SERIES_PALETTE.length],
        values: vals,
        unit,
      });
    });
  } else {
    labels = dataRows.map((r, i) => r[0] || `Mục ${i + 1}`);
    for (let c = 1; c < headerRow.length; c++) {
      const anyValid = dataRows.some((r) => parseViNumberString(r[c]) !== null);
      if (!anyValid) continue;
      series.push({
        name: headerRow[c] || `Chuỗi ${c}`,
        color: FPT_SERIES_PALETTE[series.length % FPT_SERIES_PALETTE.length],
        values: dataRows.map((r) => parseViNumberString(r[c]) ?? 0),
        unit,
      });
    }
  }

  if (series.length === 0 || labels.length === 0) return null;

  const draftConfig: ChartConfig = {
    kind: 'grouped-bar',
    labels,
    series,
    yAxisUnit: unit,
    decimals,
  };
  const recs = recommendChartKinds(draftConfig);
  const bestKind = recs[0]?.kind ?? 'grouped-bar';

  const matrixTable: MatrixTable = {
    headers: headerRow,
    rows: dataRows,
    highlightCol: headerRow.length - 1,
    numericCols: headerRow
      .map((_, cIdx) => cIdx)
      .filter((cIdx) => cIdx > 0 && dataRows.some((r) => parseViNumberString(r[cIdx]) !== null)),
  };

  return {
    headers: headerRow,
    rows: dataRows,
    chartConfig: { ...draftConfig, kind: bestKind },
    matrixTable,
  };
}

/**
 * Automatically analyzes a ChartConfig's numeric trends, CAGR, peaks/troughs,
 * composition shares, negative/positive swings, and cross-series divergences.
 */
export function analyzeFinancialData(config: ChartConfig): DataAnalysisSummary {
  const labels = config.labels;
  const decimals = config.decimals ?? (config.yAxisUnit === 'triệu đồng' ? 0 : 2);
  const unitLabel = config.yAxisUnit || '';
  const isTimeSeries = labels.filter(isTimeLikeLabel).length >= Math.max(2, Math.ceil(labels.length * 0.6));

  let hasNegativeValues = false;
  const lastIdx = Math.max(0, labels.length - 1);
  const prevIdx = Math.max(0, labels.length - 2);

  // Check if series sum close to 100 at each column
  let sumsToHundred = false;
  if (config.series.length >= 2 && labels.length >= 1) {
    const colSums = labels.map((_, idx) =>
      config.series.reduce((sum, s) => sum + (s.values[idx] ?? 0), 0)
    );
    const allPositive = config.series.every((s) => s.values.every((v) => v >= 0));
    sumsToHundred = allPositive && colSums.every((sum) => Math.abs(sum - 100) <= 2.5);
  }

  const latestColPositiveTotal = config.series.reduce(
    (sum, s) => sum + Math.max(0, s.values[lastIdx] ?? 0),
    0
  );

  const seriesStats: SeriesStats[] = config.series.map((s) => {
    const vals = labels.map((_, i) => s.values[i] ?? 0);
    const startValue = vals[0] ?? 0;
    const endValue = vals[lastIdx] ?? 0;
    const absChange = endValue - startValue;
    const pctChange = Math.abs(startValue) > 1e-9 ? (absChange / Math.abs(startValue)) * 100 : null;

    const yoyChange = vals.length >= 2 ? endValue - (vals[prevIdx] ?? 0) : null;
    const yoyPct =
      vals.length >= 2 && Math.abs(vals[prevIdx] ?? 0) > 1e-9
        ? ((endValue - (vals[prevIdx] ?? 0)) / Math.abs(vals[prevIdx] ?? 0)) * 100
        : null;

    const nPeriods = vals.length - 1;
    const allPos = vals.length >= 3 && vals.every((v) => v > 0);
    const cagr =
      allPos && nPeriods >= 2 ? (Math.pow(endValue / startValue, 1 / nPeriods) - 1) * 100 : null;

    let peakIdx = 0;
    let troughIdx = 0;
    vals.forEach((v, idx) => {
      if (v > vals[peakIdx]) peakIdx = idx;
      if (v < vals[troughIdx]) troughIdx = idx;
    });

    const hasNegative = vals.some((v) => v < 0);
    const hasPositive = vals.some((v) => v > 0);
    if (hasNegative) hasNegativeValues = true;

    const latestSharePct =
      config.series.length > 1 && latestColPositiveTotal > 0 && endValue >= 0
        ? (endValue / latestColPositiveTotal) * 100
        : null;

    return {
      name: s.name,
      unit: s.unit ?? unitLabel,
      startLabel: labels[0] ?? '',
      endLabel: labels[lastIdx] ?? '',
      startValue,
      endValue,
      absChange,
      pctChange,
      yoyChange,
      yoyPct,
      cagr,
      peak: { label: labels[peakIdx] ?? '', value: vals[peakIdx] ?? 0 },
      trough: { label: labels[troughIdx] ?? '', value: vals[troughIdx] ?? 0 },
      hasNegative,
      hasPositive,
      latestSharePct,
    };
  });

  const insights: GeneratedInsight[] = [];
  const fmtVal = (v: number, unit?: string) => {
    const u = unit ?? unitLabel;
    const formatted = formatViNumber(v, decimals);
    if (!u) return formatted;
    if (u === '%') return `${formatted}%`;
    return `${formatted} ${u}`;
  };
  const fmtSigned = (v: number, unit?: string) => {
    const sign = v > 0 ? '+' : v < 0 ? '−' : '';
    const u = unit ?? unitLabel;
    const formatted = formatViNumber(Math.abs(v), decimals);
    if (!u) return `${sign}${formatted}`;
    if (u === '%') return `${sign}${formatted} đ.%`;
    return `${sign}${formatted} ${u}`;
  };

  const primary = seriesStats[0];
  if (primary) {
    // 1. Waterfall / Bridge specific insight
    if (config.kind === 'waterfall' && labels.length >= 3) {
      const startVal = primary.startValue;
      const endVal = primary.endValue;
      const totalDelta = endVal - startVal;
      const steps = labels.slice(1, -1).map((lbl, i) => ({
        label: lbl,
        val: config.series[0].values[i + 1] ?? 0,
      }));
      const topDriver = steps.reduce(
        (best, cur) => (Math.abs(cur.val) > Math.abs(best.val) ? cur : best),
        steps[0]
      );
      insights.push({
        id: 'wf-total',
        tag: 'Xu hướng',
        label: `Biến động ${primary.startLabel} → ${primary.endLabel}`,
        value: fmtSigned(totalDelta, primary.unit),
        text: `Chuyển dịch từ ${fmtVal(startVal, primary.unit)} sang ${fmtVal(endVal, primary.unit)} (${totalDelta >= 0 ? '+' : '−'}${formatViNumber(Math.abs((totalDelta / (Math.abs(startVal) || 1)) * 100), 1)}%).`,
        accent: totalDelta >= 0 ? 'green' : 'orange',
      });
      if (topDriver) {
        const share = Math.abs(totalDelta) > 1e-9 ? (topDriver.val / totalDelta) * 100 : 0;
        insights.push({
          id: 'wf-driver',
          tag: 'Tỷ trọng',
          label: `Động lực lớn nhất: ${topDriver.label}`,
          value: fmtSigned(topDriver.val, primary.unit),
          text: `Đóng góp ${formatViNumber(share, 1)}% vào tổng mức thay đổi ròng trong kỳ phân tích.`,
          accent: 'blue',
        });
      }
    } else if (hasNegativeValues && primary.hasNegative && primary.hasPositive) {
      // 2. Diverging positive vs negative analysis (Cash flow / Sensitivity)
      const vals = config.series[0].values;
      const posCount = vals.filter((v) => v > 0).length;
      const negCount = vals.filter((v) => v < 0).length;
      insights.push({
        id: 'sign-peak',
        tag: 'Âm / Dương',
        label: `Tác động âm sâu nhất (${primary.trough.label})`,
        value: fmtVal(primary.trough.value, primary.unit),
        text: `Chuỗi ${primary.name} ghi nhận ${negCount} điểm âm và ${posCount} điểm dương; đáy ở ${primary.trough.label}.`,
        accent: 'orange',
      });
      insights.push({
        id: 'sign-max',
        tag: 'Đỉnh / Đáy',
        label: `Mức dương cao nhất (${primary.peak.label})`,
        value: fmtVal(primary.peak.value, primary.unit),
        text: `Đạt cực đại ${fmtVal(primary.peak.value, primary.unit)} tại ${primary.peak.label}, tạo độ lệch biên độ ${fmtVal(primary.peak.value - primary.trough.value, primary.unit)}.`,
        accent: 'green',
      });
    } else if (!isTimeSeries && config.series.length === 1) {
      // 3. Single-period category share / ranking analysis
      const totalAbs = config.series[0].values.reduce((sum, v) => sum + Math.abs(v), 0) || 1;
      const topShare = (Math.abs(primary.peak.value) / totalAbs) * 100;
      insights.push({
        id: 'cat-top',
        tag: 'Tỷ trọng',
        label: `Dẫn đầu: ${primary.peak.label}`,
        value: `${formatViNumber(topShare, 1)}%`,
        text: `${primary.peak.label} đạt ${fmtVal(primary.peak.value, primary.unit)}, chiếm ${formatViNumber(topShare, 1)}% tổng quy mô.`,
        accent: 'blue',
      });
      insights.push({
        id: 'cat-min',
        tag: 'Đỉnh / Đáy',
        label: `Thấp nhất: ${primary.trough.label}`,
        value: fmtVal(primary.trough.value, primary.unit),
        text: `Chênh lệch giữa nhóm cao nhất và thấp nhất đạt ${fmtVal(primary.peak.value - primary.trough.value, primary.unit)}.`,
        accent: 'orange',
      });
    } else {
      // 4. Time-series trend + CAGR + Peak/Trough
      const isPercentUnit = primary.unit === '%';
      insights.push({
        id: 'ts-trend',
        tag: 'Xu hướng',
        label: `${primary.name} (${primary.startLabel}–${primary.endLabel})`,
        value: isPercentUnit
          ? fmtSigned(primary.absChange, '%')
          : primary.pctChange !== null
            ? `${primary.pctChange >= 0 ? '+' : '−'}${formatViNumber(Math.abs(primary.pctChange), 1)}%`
            : fmtSigned(primary.absChange, primary.unit),
        text: `Thay đổi từ ${fmtVal(primary.startValue, primary.unit)} (${primary.startLabel}) lên ${fmtVal(primary.endValue, primary.unit)} (${primary.endLabel}), chênh lệch ${fmtSigned(primary.absChange, primary.unit)}.`,
        accent: primary.absChange >= 0 ? 'blue' : 'orange',
      });

      if (primary.cagr !== null && !isPercentUnit) {
        insights.push({
          id: 'ts-cagr',
          tag: 'CAGR',
          label: `Tăng trưởng kép CAGR (${primary.name})`,
          value: `${primary.cagr >= 0 ? '+' : '−'}${formatViNumber(Math.abs(primary.cagr), 1)}%/năm`,
          text:
            primary.yoyPct !== null
              ? `Tốc độ bình quân năm đạt ${formatViNumber(primary.cagr, 1)}%; riêng kỳ gần nhất (${primary.endLabel}) biến động ${primary.yoyPct >= 0 ? '+' : '−'}${formatViNumber(Math.abs(primary.yoyPct), 1)}%.`
              : `Tốc độ tăng trưởng kép bình quân năm đạt ${formatViNumber(primary.cagr, 1)}%.`,
          accent: primary.cagr >= 0 ? 'green' : 'orange',
        });
      }

      insights.push({
        id: 'ts-extrema',
        tag: 'Đỉnh / Đáy',
        label: `Đỉnh ${primary.peak.label} · Đáy ${primary.trough.label}`,
        value: fmtVal(primary.peak.value, primary.unit),
        text: `${primary.name} đạt đỉnh ${fmtVal(primary.peak.value, primary.unit)} vào ${primary.peak.label} và thấp nhất ${fmtVal(primary.trough.value, primary.unit)} vào ${primary.trough.label}.`,
        accent: 'orange',
      });
    }
  }

  // 5. Cross-series comparison insight when >= 2 series
  if (seriesStats.length >= 2) {
    const s1 = seriesStats[0];
    const s2 = seriesStats[1];
    if (sumsToHundred) {
      insights.push({
        id: 'share-latest',
        tag: 'Tỷ trọng',
        label: `Cơ cấu tại ${s1.endLabel}`,
        value: `${formatViNumber(s1.endValue, 1)}% / ${formatViNumber(s2.endValue, 1)}%`,
        text: `${s1.name} chiếm ${fmtVal(s1.endValue, '%')} và ${s2.name} chiếm ${fmtVal(s2.endValue, '%')} tại kỳ cuối ${s1.endLabel}.`,
        accent: 'green',
      });
    } else if (s1.cagr !== null && s2.cagr !== null && s1.unit !== '%') {
      const faster = s2.cagr > s1.cagr ? s2 : s1;
      const slower = s2.cagr > s1.cagr ? s1 : s2;
      insights.push({
        id: 'cross-cagr',
        tag: 'So sánh',
        label: `${faster.name} tăng nhanh hơn`,
        value: `CAGR ${formatViNumber(faster.cagr!, 1)}%`,
        text: `${faster.name} (CAGR ${formatViNumber(faster.cagr!, 1)}%/năm) mở rộng nhanh hơn ${slower.name} (${formatViNumber(slower.cagr!, 1)}%/năm), chênh lệch ${formatViNumber(Math.abs(faster.cagr! - slower.cagr!), 1)} đ.%.`,
        accent: 'green',
      });
    } else {
      const latestRatio =
        Math.abs(s1.endValue) > 1e-9 ? (s2.endValue / s1.endValue) * 100 : null;
      const diverging = s1.absChange * s2.absChange < 0;
      insights.push({
        id: 'cross-compare',
        tag: 'So sánh',
        label: diverging ? `Phân kỳ giữa ${s1.name} & ${s2.name}` : `Đối chiếu ${s2.name} tại ${s2.endLabel}`,
        value: fmtVal(s2.endValue, s2.unit),
        text: diverging
          ? `${s1.name} biến động ${fmtSigned(s1.absChange, s1.unit)} trong khi ${s2.name} đi ngược chiều ${fmtSigned(s2.absChange, s2.unit)}.`
          : latestRatio !== null && s1.unit === s2.unit && s1.unit !== '%'
            ? `${s2.name} đạt ${fmtVal(s2.endValue, s2.unit)}, tương đương ${formatViNumber(latestRatio, 1)}% so với ${s1.name} tại ${s2.endLabel}.`
            : `${s2.name} kết thúc kỳ ${s2.endLabel} ở mức ${fmtVal(s2.endValue, s2.unit)} (biến động ${fmtSigned(s2.absChange, s2.unit)}).`,
        accent: diverging ? 'orange' : 'green',
      });
    }
  }

  return {
    seriesStats,
    insights: insights.slice(0, 4),
    hasNegativeValues,
    isTimeSeries,
    sumsToHundred,
  };
}

/**
 * Extracts a live ChartConfig & statistical analysis directly from any MatrixTable.
 */
export function analyzeMatrixTable(
  table: MatrixTable
): { chartConfig: ChartConfig | null; analysis: DataAnalysisSummary | null } {
  const lines = [table.headers.join('\t'), ...table.rows.map((r) => r.join('\t'))].join('\n');
  const parsed = parseTabularPaste(lines);
  if (!parsed) return { chartConfig: null, analysis: null };
  return {
    chartConfig: parsed.chartConfig,
    analysis: analyzeFinancialData(parsed.chartConfig),
  };
}

/**
 * Recommends the top 2-3 most suitable chart types for the given data structure
 * so users can switch chart types with 1 click without losing data.
 */
export function recommendChartKinds(config: ChartConfig): ChartRecommendation[] {
  const labels = config.labels;
  const series = config.series;
  const allVals = series.flatMap((s) => s.values);
  const hasNeg = allVals.some((v) => v < 0);
  const hasPos = allVals.some((v) => v > 0);
  const isTime = labels.filter(isTimeLikeLabel).length >= Math.max(2, Math.ceil(labels.length * 0.5));
  const unitLower = (config.yAxisUnit || '').toLowerCase();
  const labelsLower = labels.join(' ').toLowerCase();

  let sumsTo100 = false;
  if (series.length >= 2 && !hasNeg && labels.length > 0) {
    const sums = labels.map((_, i) => series.reduce((acc, s) => acc + (s.values[i] ?? 0), 0));
    sumsTo100 = sums.every((sum) => Math.abs(sum - 100) <= 3);
  }

  // Detect Waterfall / Bridge structure (single series: positive start & end, mixed middle adjustments)
  const isBridgeLike =
    series.length === 1 &&
    labels.length >= 4 &&
    (series[0].values[0] ?? 0) > 0 &&
    (series[0].values[labels.length - 1] ?? 0) > 0 &&
    (config.kind === 'waterfall' ||
      /cầu nối|lntt|lãi thuần|chi phí|tác động/.test(`${series[0].name} ${labelsLower}`.toLowerCase()));

  // Detect Risk Sensitivity / Ranking horizontal bar structure
  const isSensitivityLike =
    series.length === 1 &&
    !isTime &&
    (hasNeg || labels.some((l) => l.length > 14)) &&
    !isBridgeLike;

  const candidates: ChartRecommendation[] = [];

  if (isBridgeLike) {
    candidates.push(
      {
        kind: 'waterfall',
        label: 'Thác nước (Waterfall)',
        badge: 'Phù hợp nhất',
        reason: 'Hiển thị trực quan cầu nối tăng/giảm từ kỳ gốc đến kỳ cuối.',
        score: 98,
      },
      {
        kind: 'grouped-bar',
        label: 'Cột âm – dương',
        badge: 'Đề xuất 2',
        reason: 'So sánh trực tiếp độ lớn từng khoản mục cấu thành.',
        score: 82,
      },
      {
        kind: 'horizontal-bar',
        label: 'Cột ngang xếp hạng',
        badge: 'Đề xuất 3',
        reason: 'Dễ đọc nhãn dài khi trình bày từng nhân tố tác động.',
        score: 76,
      }
    );
  } else if (isSensitivityLike) {
    candidates.push(
      {
        kind: 'horizontal-bar',
        label: 'Cột ngang độ nhạy',
        badge: 'Phù hợp nhất',
        reason: 'Tối ưu cho nhãn tình huống rủi ro dài và đối chiếu mức sốc âm – dương.',
        score: 97,
      },
      {
        kind: 'grouped-bar',
        label: 'Cột âm – dương',
        badge: 'Đề xuất 2',
        reason: 'Tách rõ chiều tác động thuận lợi và bất lợi qua trục 0.',
        score: 85,
      },
      {
        kind: 'waterfall',
        label: 'Thác nước (Waterfall)',
        badge: 'Đề xuất 3',
        reason: 'Xem tổng hợp cộng dồn các yếu tố tác động theo trình tự.',
        score: 70,
      }
    );
  } else if (hasNeg && hasPos) {
    // Cash flow or YoY diverging series
    candidates.push(
      {
        kind: 'grouped-bar',
        label: 'Cột âm – dương (Dòng tiền)',
        badge: 'Phù hợp nhất',
        reason: 'Phân tách sắc nét dòng tiền vào (+) và dòng tiền ra (−) qua từng năm.',
        score: 96,
      },
      {
        kind: 'line',
        label: 'Đường đa tuyến',
        badge: 'Đề xuất 2',
        reason: 'Theo dõi quỹ đạo đảo chiều và độ biến động qua thời gian.',
        score: 84,
      },
      {
        kind: 'horizontal-bar',
        label: 'Cột ngang âm – dương',
        badge: 'Đề xuất 3',
        reason: 'Nhấn mạnh chênh lệch biên độ của chuỗi chính.',
        score: 72,
      }
    );
  } else if (sumsTo100) {
    candidates.push(
      {
        kind: 'stacked-100',
        label: 'Cột chồng 100%',
        badge: 'Phù hợp nhất',
        reason: 'Chuẩn hóa tổng bằng 100% để làm nổi bật dịch chuyển cơ cấu tỷ trọng.',
        score: 98,
      },
      {
        kind: 'stacked-bar',
        label: 'Cột chồng tổng hợp',
        badge: 'Đề xuất 2',
        reason: 'Giữ nguyên giá trị cấu thành của từng thành phần qua các kỳ.',
        score: 88,
      },
      {
        kind: 'line',
        label: 'Đường đa tuyến',
        badge: 'Đề xuất 3',
        reason: 'Quan sát rõ xu hướng tăng/giảm của từng tỷ trọng riêng lẻ.',
        score: 79,
      }
    );
  } else if (!isTime && series.length === 1 && labels.length <= 7) {
    candidates.push(
      {
        kind: 'donut',
        label: 'Tròn Donut tỷ trọng',
        badge: 'Phù hợp nhất',
        reason: 'Hiển thị trực quan phần trăm đóng góp của từng khối/phân khúc.',
        score: 95,
      },
      {
        kind: 'horizontal-bar',
        label: 'Cột ngang so sánh',
        badge: 'Đề xuất 2',
        reason: 'So sánh chính xác độ lớn giữa các danh mục không bị sai lệch góc nhìn.',
        score: 90,
      },
      {
        kind: 'grouped-bar',
        label: 'Cột đứng cơ bản',
        badge: 'Đề xuất 3',
        reason: 'Trực quan khoảng cách quy mô theo chiều cao cột.',
        score: 80,
      }
    );
  } else if (
    isTime &&
    (unitLower.includes('%') ||
      unitLower.includes('lần') ||
      unitLower.includes('ngày') ||
      unitLower.includes('điểm') ||
      unitLower.includes('vòng'))
  ) {
    candidates.push(
      {
        kind: 'line',
        label: 'Đường đa tuyến',
        badge: 'Phù hợp nhất',
        reason: 'Lý tưởng cho tỷ suất tài chính, biên lợi nhuận, chu kỳ tiền và chỉ số định gốc.',
        score: 96,
      },
      {
        kind: 'grouped-bar',
        label: 'Cột nhóm đối chiếu',
        badge: 'Đề xuất 2',
        reason: 'Dễ so sánh trực diện giá trị giữa các chỉ tiêu trong cùng một năm.',
        score: 86,
      },
      {
        kind: 'stacked-bar',
        label: 'Cột chồng',
        badge: 'Đề xuất 3',
        reason: 'Tổng hợp đóng góp khi các chỉ tiêu mang tính cộng gộp.',
        score: 70,
      }
    );
  } else {
    candidates.push(
      {
        kind: 'grouped-bar',
        label: 'Cột nhóm quy mô',
        badge: 'Phù hợp nhất',
        reason: 'Trình bày sắc nét quy mô triệu đồng và đối chiếu tốc độ mở rộng theo năm.',
        score: 96,
      },
      {
        kind: 'line',
        label: 'Đường đa tuyến',
        badge: 'Đề xuất 2',
        reason: 'Nhấn mạnh độ dốc tăng trưởng và điểm uốn qua nhiều kỳ liên tiếp.',
        score: 87,
      },
      {
        kind: series.length >= 2 ? 'stacked-bar' : 'horizontal-bar',
        label: series.length >= 2 ? 'Cột chồng tổng hợp' : 'Cột ngang xếp hạng',
        badge: 'Đề xuất 3',
        reason:
          series.length >= 2
            ? 'Thể hiện đồng thời tổng quy mô và cơ cấu đóng góp của từng chuỗi.'
            : 'So sánh nhanh giá trị từng hạng mục theo trục ngang.',
        score: 78,
      }
    );
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, 3);
}

/**
 * Automatically detects whether the current slide is text-only, text + 1 image,
 * text + multiple images, or chart/data driven, and proposes balanced Mẫu 1 layouts.
 */
export function analyzeSlideComposition(slide: SlideData): SlideCompositionAnalysis {
  const visualImages = getSlideVisualImages(slide);
  const freeImages = (slide.freeBlocks ?? []).filter((b) => b.kind === 'image').length;
  const imageCount = visualImages.length + freeImages;
  const hasChart =
    Boolean(slide.chart) || Boolean((slide.freeBlocks ?? []).some((b) => b.kind === 'chart'));
  const hasTable = Boolean(slide.matrix?.table?.rows.length);

  const textItemCount =
    (slide.splitMedia?.bullets.length ?? 0) +
    (slide.kpis?.length ?? 0) +
    (slide.timeline?.steps.length ?? 0) +
    (slide.comparison?.columns.reduce((s, c) => s + c.rows.length, 0) ?? 0) +
    (slide.quote?.pillars.length ?? 0) +
    (slide.tabs?.length ?? 0) +
    (slide.bento?.cards.length ?? 0) +
    (slide.photoShowcase?.highlights.length ?? 0) +
    (slide.matrix?.summaryPoints.length ?? 0);

  let profile: SlideContentProfile;
  let profileLabel: string;
  let recommendations: LayoutRecommendation[];

  if (slide.layout === 'data-chart' || (hasChart && !hasTable)) {
    profile = 'data-visual';
    profileLabel = 'Slide Biểu đồ & Số liệu';
    recommendations = [
      {
        id: 'rec-chart',
        label: 'Biểu đồ động + 3 Nhận định',
        reason: 'Biểu đồ 8 cột nổi bật bên trái, 3 thẻ KPI giải thích bên phải.',
        layout: 'data-chart',
        badge: 'Chuẩn số liệu',
      },
      {
        id: 'rec-kpi',
        label: '4 Thẻ KPI cao bằng nhau',
        reason: 'Làm nổi bật các con số tổng kết quan trọng dạng thẻ đồng đều.',
        layout: 'big-kpi',
        badge: 'Nổi bật KPI',
      },
      {
        id: 'rec-comp',
        label: 'Lưới So sánh 2 cột',
        reason: 'Đối chiếu trực diện 2 giai đoạn hoặc 2 nhóm chỉ tiêu.',
        layout: 'comparison-grid',
        hideMediaStrip: true,
        badge: 'Đối chiếu',
      },
    ];
  } else if (imageCount >= 2) {
    profile = 'text-multi-image';
    profileLabel = `Slide Văn bản + Nhiều ảnh (${imageCount} ảnh)`;
    recommendations = [
      {
        id: 'rec-bento',
        label: 'Lưới Bento đa ảnh (không méo)',
        reason: 'Sắp xếp 2–3 ảnh tỷ lệ chuẩn cùng 3 thẻ nội dung đồng chiều cao.',
        layout: 'bento-gallery',
        badge: 'Khuyên dùng',
      },
      {
        id: 'rec-showcase',
        label: 'Bộ sưu tập 4 ảnh cân đối',
        reason: 'Trình bày đồng đều 4 khung ảnh ngang kèm 3 điểm nhấn bên dưới.',
        layout: 'photo-showcase',
        badge: 'Đa hình ảnh',
      },
      {
        id: 'rec-kpi-media',
        label: '4 Thẻ KPI + Dải 2 ảnh minh họa',
        reason: 'Cân bằng giữa thông số lớn ở nửa trên và 2 ảnh minh họa ở nửa dưới.',
        layout: 'big-kpi',
        hideMediaStrip: false,
        badge: 'Cân bằng',
      },
    ];
  } else if (imageCount === 1) {
    profile = 'text-single-image';
    profileLabel = 'Slide Văn bản + 1 Ảnh';
    recommendations = [
      {
        id: 'rec-split-right',
        label: 'Chữ trái – Ảnh phải (7:5)',
        reason: 'Bố cục đọc tự nhiên từ trái sang phải, khung ảnh tỷ lệ chuẩn.',
        layout: 'split-image',
        imagePosition: 'right',
        badge: 'Khuyên dùng',
      },
      {
        id: 'rec-split-left',
        label: 'Ảnh trái – Chữ phải (5:7)',
        reason: 'Đổi nhịp thị giác so với slide liền trước để tránh đơn điệu.',
        layout: 'split-image',
        imagePosition: 'left',
        badge: 'Đổi nhịp',
      },
      {
        id: 'rec-tabs',
        label: 'Tab tương tác + Khung ảnh',
        reason: 'Cô đọng nội dung nhiều nhánh thành các tab sạch, thoáng mắt.',
        layout: 'interactive-tabs',
        badge: 'Tương tác',
      },
      {
        id: 'rec-quote-img',
        label: 'Thông điệp + Ảnh & 3 Trụ cột',
        reason: 'Nổi bật luận điểm chính và 3 thẻ hành động đồng đều bên dưới.',
        layout: 'quote',
        hideMediaStrip: false,
        badge: 'Trọng tâm',
      },
    ];
  } else {
    profile = 'text-only';
    profileLabel = hasTable ? 'Slide Bảng dữ liệu / Thuần văn bản' : 'Slide Thuần văn bản';
    recommendations = [
      {
        id: 'rec-comp-clean',
        label: 'Lưới 2 cột cao bằng nhau',
        reason: 'Chia đôi cân xứng 2 nhóm luận điểm + thanh hàm ý quản trị phía dưới.',
        layout: 'comparison-grid',
        hideMediaStrip: true,
        badge: 'Khuyên dùng',
      },
      {
        id: 'rec-quote-clean',
        label: 'Thông điệp & 3 Thẻ bằng nhau',
        reason: 'Phân cấp rõ Tiêu đề → Luận điểm chính → 3 Trụ cột đồng đều.',
        layout: 'quote',
        hideMediaStrip: true,
        badge: '3 Trụ cột',
      },
      {
        id: 'rec-timeline-clean',
        label: 'Lưới 4–5 Thẻ tiến trình ngang',
        reason: 'Trải đều 4–5 ý chính theo chiều ngang, lấp đầy khung 16:9 thoáng đẹp.',
        layout: 'process-timeline',
        hideMediaStrip: true,
        badge: 'Tiến trình',
      },
      {
        id: 'rec-matrix-clean',
        label: 'Bảng ma trận chuẩn tài chính',
        reason: 'Căn phải số liệu, tô nhấn dòng tổng và kèm 3 nhận định súc tích.',
        layout: 'ecosystem-matrix',
        hideMediaStrip: true,
        badge: 'Ma trận',
      },
    ];
  }

  return {
    profile,
    profileLabel,
    imageCount,
    textItemCount,
    hasChart,
    hasTable,
    recommendations,
  };
}

/**
 * One-click Auto-Balance Layout:
 * - Resets drifted blockTransforms to snap strictly back to Corporate Clean 12-col grid
 * - Standardizes uneven inline textStyles back to harmonious typography hierarchy
 * - Enforces distortion-free image fit ('cover') across image slots
 * - Re-arranges any freeform blocks into tidy non-overlapping coordinates
 * - Sets optimal density ('compact' vs 'comfortable') so tables/cards fill 16:9 evenly
 */
export function autoBalanceSlideLayout(slide: SlideData): {
  balancedSlide: SlideData;
  summary: string;
} {
  const adjustments: string[] = [];
  const next: SlideData = JSON.parse(JSON.stringify(slide));

  if (next.blockTransforms && Object.keys(next.blockTransforms).length > 0) {
    next.blockTransforms = {};
    adjustments.push('căn thẳng lưới 12 cột');
  }

  if (next.textStyles && Object.keys(next.textStyles).length > 0) {
    next.textStyles = {};
    adjustments.push('đồng bộ cỡ chữ chuẩn KIDO');
  }

  // Normalize image fits so no photo stretches or distorts
  if (next.splitMedia && next.splitMedia.imageFit !== 'cover') {
    next.splitMedia.imageFit = 'cover';
    adjustments.push('chuẩn hóa tỷ lệ ảnh');
  }
  if (next.visualImages?.length) {
    next.visualImages = next.visualImages.map((slot) => ({ ...slot, fit: 'cover' }));
  }
  if (next.bento?.images.length) {
    next.bento.images = next.bento.images.map((slot) => ({ ...slot, fit: 'cover' }));
  }
  if (next.photoShowcase?.images.length) {
    next.photoShowcase.images = next.photoShowcase.images.map((slot) => ({ ...slot, fit: 'cover' }));
  }

  // Tidy freeform blocks into clean non-overlapping grid positions
  if (next.freeBlocks && next.freeBlocks.length > 0) {
    const count = next.freeBlocks.length;
    const cols = count === 1 ? 1 : 2;
    const cellW = cols === 1 ? 480 : 420;
    const cellH = 220;
    next.freeBlocks = next.freeBlocks.map((blk: FreeformBlock, idx: number) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      return {
        ...blk,
        x: 48 + col * (cellW + 24),
        y: 120 + row * (cellH + 24),
        width: Math.min(520, Math.max(260, blk.width)),
        height: Math.min(340, Math.max(120, blk.height)),
        imageFit: blk.kind === 'image' ? 'cover' : blk.imageFit,
      };
    });
    adjustments.push(`xếp gọn ${count} khối tự do`);
  }

  // Auto-select optimal density for tables/comparisons
  const tableRows = next.matrix?.table.rows.length ?? 0;
  const maxCompRows = next.comparison
    ? Math.max(...next.comparison.columns.map((c) => c.rows.length), 0)
    : 0;
  const desiredDensity: 'comfortable' | 'compact' =
    tableRows >= 8 || maxCompRows >= 5 ? 'compact' : 'comfortable';
  next.layoutDensity = desiredDensity;
  if (next.matrix?.table) {
    next.matrix.table.compact = tableRows >= 8;
  }

  // Cleanly align media strip visibility for dense table/comparison slides
  if (
    (next.layout === 'ecosystem-matrix' && tableRows >= 7) ||
    (next.layout === 'comparison-grid' && maxCompRows >= 5)
  ) {
    next.hideMediaStrip = true;
    adjustments.push('mở rộng tối đa vùng bảng số liệu');
  }

  const summary =
    adjustments.length > 0
      ? `Đã cân bằng bố cục: ${adjustments.join(', ')}.`
      : 'Đã chuẩn hóa khoảng cách, tỷ lệ ảnh và độ cao các cột đồng đều.';

  return { balancedSlide: next, summary };
}
