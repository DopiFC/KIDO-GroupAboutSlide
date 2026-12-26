import React, { useContext, useEffect, useMemo, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import type { ChartConfig, ChartKind } from '../types/presentation';
import { computeChartScale, formatViNumber } from '../utils/presentation';
import { recommendChartKinds } from '../utils/smartSlideEngine';
import { ExportStaticContext } from './AnimatedNumber';

interface AnimatedChartProps {
  config: ChartConfig;
  isEditMode?: boolean;
  onUpdateConfig?: (next: ChartConfig) => void;
}

interface TooltipState {
  title: string;
  items: { name: string; value: string; delta?: string; deltaTone?: 'up' | 'down' | 'neutral'; color: string }[];
  xPercent: number;
  yPercent: number;
}

function buildDeltaInfo(
  values: number[],
  idx: number,
  unit?: string
): { delta?: string; deltaTone?: 'up' | 'down' | 'neutral' } {
  if (idx <= 0) return {};
  const curr = values[idx];
  const prev = values[idx - 1];
  if (curr === undefined || prev === undefined) return {};
  const diff = curr - prev;
  if (Math.abs(diff) < 1e-6) return {};
  const tone: 'up' | 'down' = diff > 0 ? 'up' : 'down';
  if (unit === '%' || unit === 'đ.%') {
    const sign = diff > 0 ? '+' : '';
    return {
      delta: `${diff > 0 ? '▲' : '▼'} ${sign}${formatViNumber(diff, 2)} đ.%`,
      deltaTone: tone,
    };
  }
  if (Math.abs(prev) > 1e-6) {
    const pct = (diff / Math.abs(prev)) * 100;
    const sign = pct > 0 ? '+' : '';
    return {
      delta: `${pct > 0 ? '▲' : '▼'} ${sign}${formatViNumber(pct, 1)}% YoY`,
      deltaTone: tone,
    };
  }
  return {};
}

const FPT_CHART_COLORS = ['#C8102E', '#D9A441', '#8F1026', '#15803D', '#64748B'] as const;

const CHART_KIND_OPTIONS: { kind: ChartKind; label: string }[] = [
  { kind: 'grouped-bar', label: 'Cột nhóm' },
  { kind: 'line', label: 'Đường' },
  { kind: 'stacked-bar', label: 'Cột chồng' },
  { kind: 'stacked-100', label: 'Chồng 100%' },
  { kind: 'horizontal-bar', label: 'Cột ngang' },
  { kind: 'donut', label: 'Donut' },
  { kind: 'waterfall', label: 'Thác nước' },
];

/** Synchronized count-up progress (0 -> 1) for lively bar-top numbers; immediately 1 in PDF static export */
function useChartCountUp(triggerKey: string, durationMs = 700): number {
  const isStaticExport = useContext(ExportStaticContext);
  const [progress, setProgress] = useState<number>(isStaticExport ? 1 : 0);

  useEffect(() => {
    if (isStaticExport) {
      setProgress(1);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setProgress(1);
      return;
    }

    let rafId = 0;
    let start: number | null = null;
    setProgress(0);

    const tick = (now: number) => {
      if (start === null) start = now;
      const raw = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - raw, 3);
      setProgress(eased);
      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [triggerKey, durationMs, isStaticExport]);

  return isStaticExport ? 1 : progress;
}

function formatTooltipVal(val: number, decimals: number, unit?: string, forceSign = false): string {
  const sign = forceSign && val > 0 ? '+' : '';
  const num = formatViNumber(val, decimals);
  if (!unit) return `${sign}${num}`;
  if (unit === '%') return `${sign}${num}%`;
  return `${sign}${num} ${unit}`;
}

export const AnimatedChart: React.FC<AnimatedChartProps> = ({
  config,
  isEditMode = false,
  onUpdateConfig,
}) => {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hiddenSeries, setHiddenSeries] = useState<Record<number, boolean>>({});
  const [replayKey, setReplayKey] = useState<number>(0);

  const decimals = config.decimals ?? 1;
  const width = 780;
  const height = 350;

  const isDonut = config.kind === 'donut' || config.kind === 'donut-bar';
  const isStacked = config.kind === 'stacked-bar' || config.kind === 'stacked-100';
  const isStacked100 = config.kind === 'stacked-100';

  const recommendedKinds = useMemo(() => {
    if (!isEditMode) return new Set<ChartKind>();
    return new Set(recommendChartKinds(config).slice(0, 2).map((r) => r.kind));
  }, [config, isEditMode]);

  const visibleSeries = useMemo(() => {
    if (config.kind === 'waterfall' || config.kind === 'horizontal-bar' || isDonut) {
      return config.series.map((s, idx) => ({ series: s, originalIdx: idx }));
    }
    const active = config.series
      .map((s, idx) => ({ series: s, originalIdx: idx }))
      .filter(({ originalIdx }) => !hiddenSeries[originalIdx]);
    return active.length > 0 ? active : [{ series: config.series[0], originalIdx: 0 }];
  }, [config.kind, config.series, hiddenSeries, isDonut]);

  const toggleSeries = (idx: number) => {
    setHiddenSeries((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      const remaining = config.series.filter((_, i) => !next[i]).length;
      if (remaining === 0) return prev;
      return next;
    });
  };

  const dataKey = useMemo(
    () =>
      `${replayKey}-${config.kind}-${visibleSeries
        .map((v) => v.originalIdx)
        .join(',')}-${config.labels.length}-${config.series.map((s) => s.values.join(',')).join('|')}`,
    [replayKey, config.kind, visibleSeries, config.labels.length, config.series]
  );

  const countUp = useChartCountUp(dataKey, 740);

  const editControlsBar =
    isEditMode && onUpdateConfig ? (
      <div className="mb-3 pb-2.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Đổi loại biểu đồ">
          {CHART_KIND_OPTIONS.map((opt) => {
            const active =
              config.kind === opt.kind ||
              (opt.kind === 'donut' && config.kind === 'donut-bar');
            const isRec = recommendedKinds.has(opt.kind);
            return (
              <button
                key={opt.kind}
                type="button"
                onClick={() => onUpdateConfig({ ...config, kind: opt.kind })}
                aria-pressed={active}
                title={isRec ? 'Đề xuất phù hợp nhất cho bộ số liệu này' : undefined}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C8102E] text-white'
                    : isRec
                      ? 'bg-[#C8102E]/10 text-[#C8102E] hover:bg-[#C8102E]/20 ring-1 ring-[#C8102E]/30'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isRec && !active && <Sparkles className="w-2.5 h-2.5 text-[#D9A441]" />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Series color quick cycler */}
        <div className="flex items-center gap-1.5">
          {config.series.slice(0, 3).map((s, sIdx) => (
            <div key={sIdx} className="inline-flex items-center gap-1">
              {FPT_CHART_COLORS.slice(0, 4).map((hex) => (
                <button
                  key={hex}
                  type="button"
                  title={`Đổi màu "${s.name}" sang ${hex}`}
                  aria-label={`Đổi màu chuỗi ${sIdx + 1} sang ${hex}`}
                  onClick={() => {
                    const nextSeries = config.series.map((item, i) =>
                      i === sIdx ? { ...item, color: hex } : item
                    );
                    onUpdateConfig({ ...config, series: nextSeries });
                  }}
                  className={`w-3.5 h-3.5 rounded-full cursor-pointer border-2 transition-transform hover:scale-110 ${
                    s.color.toUpperCase() === hex ? 'border-[#8F1026] scale-110' : 'border-white'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    ) : null;

  /* ---------------- DONUT CHART ---------------- */
  if (isDonut) {
    const primary = config.series[0];
    if (!primary) return null;
    const rawValues = config.labels.map((_, idx) => Math.abs(primary.values[idx] ?? 0));
    const total = rawValues.reduce((sum, v) => sum + v, 0) || 1;
    const cx = 225;
    const cy = 170;
    const r = 112;
    const circumference = 2 * Math.PI * r;

    let accOffset = 0;
    const slices = config.labels.map((label, idx) => {
      const value = rawValues[idx] ?? 0;
      const share = value / total;
      const segLen = share * circumference;
      const offset = accOffset;
      accOffset += segLen;
      const color = FPT_CHART_COLORS[idx % FPT_CHART_COLORS.length];
      return { label, idx, value, share, segLen, offset, color };
    });

    const activeSlice = hoveredIdx !== null ? slices[hoveredIdx] : null;
    const centerUnit = primary.unit ?? config.yAxisUnit;

    return (
      <div data-export-chart="true" className="relative w-full">
        {editControlsBar}
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="text-sm font-semibold text-slate-700">{primary.name}</span>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              Đơn vị: {config.yAxisUnit}
            </span>
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              aria-label="Chạy lại hiệu ứng biểu đồ"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 hover:text-[#C8102E] hover:bg-[#F8F7F7] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Chạy lại</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6">
            <svg
              key={dataKey}
              viewBox="0 0 450 340"
              className="w-full h-auto overflow-visible select-none"
              role="img"
              aria-label={`Biểu đồ tròn ${primary.name}`}
              onMouseLeave={() => {
                setTooltip(null);
                setHoveredIdx(null);
              }}
            >
              <g className="chart-donut-sweep">
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth={40}
                />
                {slices.map((sl) => {
                  const isActive = hoveredIdx === sl.idx;
                  const animatedLen = Math.max(0.5, sl.segLen * countUp);
                  return (
                    <circle
                      key={`${sl.label}-${sl.idx}`}
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill="none"
                      stroke={sl.color}
                      strokeWidth={isActive ? 48 : 40}
                      strokeDasharray={`${animatedLen} ${circumference}`}
                      strokeDashoffset={-sl.offset}
                      transform={`rotate(-90 ${cx} ${cy})`}
                      opacity={hoveredIdx !== null && !isActive ? 0.52 : 1}
                      style={{
                        transition: 'stroke-width 180ms ease, opacity 180ms ease, filter 180ms ease',
                        filter: isActive ? `drop-shadow(0 0 10px ${sl.color}66)` : undefined,
                      }}
                      className="cursor-pointer"
                      onMouseEnter={() => {
                        setHoveredIdx(sl.idx);
                        setTooltip({
                          title: sl.label,
                          items: [
                            {
                              name: primary.name,
                              value: `${formatTooltipVal(sl.value, decimals, centerUnit)} (${formatViNumber(sl.share * 100, 1)}%)`,
                              color: sl.color,
                            },
                          ],
                          xPercent: 50,
                          yPercent: 6,
                        });
                      }}
                    />
                  );
                })}
              </g>

              {/* Center Live Count-Up KPI */}
              <text
                x={cx}
                y={cy - 12}
                textAnchor="middle"
                className="fill-slate-500 text-[12px] font-semibold"
              >
                {activeSlice ? activeSlice.label : 'Tổng cộng'}
              </text>
              <text
                x={cx}
                y={cy + 16}
                textAnchor="middle"
                className="fill-[#1E293B] text-[20px] font-mono font-extrabold tabular-nums"
              >
                {activeSlice
                  ? `${formatViNumber(activeSlice.share * 100, 1)}%`
                  : formatViNumber(total * countUp, decimals > 1 ? 1 : decimals)}
              </text>
              <text
                x={cx}
                y={cy + 36}
                textAnchor="middle"
                className="fill-slate-500 text-[11px] font-mono tabular-nums"
              >
                {activeSlice
                  ? formatTooltipVal(activeSlice.value, decimals, centerUnit)
                  : config.yAxisUnit}
              </text>
            </svg>
          </div>

          {/* Interactive Donut Legend List */}
          <div className="md:col-span-6 space-y-2">
            {slices.map((sl) => {
              const isActive = hoveredIdx === sl.idx;
              return (
                <button
                  key={`${sl.label}-${sl.idx}`}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(sl.idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    isActive
                      ? 'border-[#C8102E] bg-[#C8102E]/5 shadow-xs'
                      : 'border-[#E9E2E3] bg-[#FFFFFF] hover:bg-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E293B] truncate">
                    <span
                      className="w-3 h-3 rounded-[3px] shrink-0"
                      style={{ backgroundColor: sl.color }}
                    />
                    <span className="truncate">{sl.label}</span>
                  </span>
                  <span className="font-mono text-xs font-bold tabular-nums text-[#1E293B] shrink-0">
                    {formatViNumber(sl.value * countUp, decimals)} ({formatViNumber(sl.share * 100, 1)}%)
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {config.footnote && (
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">{config.footnote}</p>
        )}
        {tooltip && <ChartTooltip tooltip={tooltip} />}
      </div>
    );
  }

  /* ---------------- HORIZONTAL BAR ---------------- */
  if (config.kind === 'horizontal-bar') {
    const series = config.series[0];
    if (!series) return null;
    const scale = computeChartScale(series.values, true);
    const maxLabelLen = Math.max(...config.labels.map((l) => l.length), 12);
    const maxValStrLen = Math.max(
      ...series.values.map((v) => formatViNumber(Math.abs(v), decimals).length + 2),
      6
    );
    const padL = Math.min(265, Math.max(165, Math.round(maxLabelLen * 6.8 + 20)));
    const padR = Math.min(130, Math.max(88, Math.round(maxValStrLen * 7.6 + 18)));
    const padT = 18;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const range = scale.max - scale.min || 1;
    const zeroX = padL + ((0 - scale.min) / range) * plotW;
    const rowStep = plotH / Math.max(1, config.labels.length);
    const barH = Math.min(28, rowStep * 0.56);
    const severeNegThreshold = scale.min < 0 ? scale.min * 0.65 : -Infinity;

    const hasNegative = series.values.some((v) => v < 0);
    const unitSuffix = (series.unit ?? config.yAxisUnit) === '%' ? '%' : '';
    const positivePalette = ['#C8102E', '#8B1122', '#C6923A', '#D9A441', '#15803D'] as const;

    return (
      <div data-export-chart="true" className="relative w-full">
        {editControlsBar}
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="text-sm font-semibold text-slate-700">{series.name}</span>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              Đơn vị: {config.yAxisUnit}
            </span>
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              aria-label="Chạy lại hiệu ứng biểu đồ"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 hover:text-[#C8102E] hover:bg-[#F8F7F7] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Chạy lại</span>
            </button>
          </div>
        </div>

        <svg
          key={dataKey}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[300px] overflow-visible select-none"
          role="img"
          aria-label={series.name}
          onMouseLeave={() => {
            setTooltip(null);
            setHoveredIdx(null);
          }}
        >
          {scale.ticks.map((tick) => {
            const x = padL + ((tick - scale.min) / range) * plotW;
            const isZero = Math.abs(tick) < 1e-6;
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={padT}
                  x2={x}
                  y2={padT + plotH}
                  stroke={isZero ? '#64748B' : '#E2E8F0'}
                  strokeWidth={isZero ? 1.5 : 1}
                  strokeDasharray={isZero ? undefined : '4 4'}
                />
                <text
                  x={x}
                  y={padT + plotH + 20}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px] font-mono tabular-nums"
                >
                  {`${formatViNumber(tick, 0)}${unitSuffix}`}
                </text>
              </g>
            );
          })}

          {config.labels.map((label, idx) => {
            const val = series.values[idx] ?? 0;
            const animVal = val * countUp;
            const yCenter = padT + rowStep * idx + rowStep / 2;
            const valX = padL + ((val - scale.min) / range) * plotW;
            const rectX = Math.min(zeroX, valX);
            const rectW = Math.max(4, Math.abs(valX - zeroX));
            const fill = hasNegative
              ? val >= 0
                ? '#15803D'
                : val <= severeNegThreshold
                  ? '#C8102E'
                  : '#D9A441'
              : positivePalette[idx % positivePalette.length];
            const isActive = hoveredIdx === idx;
            const formattedVal = hasNegative
              ? val > 0
                ? `+${formatViNumber(animVal, decimals)}${unitSuffix}`
                : `${formatViNumber(animVal, decimals)}${unitSuffix}`
              : `${formatViNumber(animVal, decimals)}${unitSuffix}`;

            // Prevent negative value text from colliding with left axis label
            const textOnRight = val >= 0 || rectX - padL < 86;
            const labelX = textOnRight
              ? (val >= 0 ? rectX + rectW + 8 : zeroX + 8)
              : rectX - 8;

            return (
              <g
                key={`${label}-${idx}`}
                className="cursor-pointer"
                onMouseEnter={() => {
                  setHoveredIdx(idx);
                  setTooltip({
                    title: label,
                    items: [
                      {
                        name: series.name,
                        value: formatTooltipVal(val, decimals, series.unit ?? config.yAxisUnit, hasNegative),
                        color: fill,
                      },
                    ],
                    xPercent: Math.min(82, Math.max(22, (valX / width) * 100)),
                    yPercent: Math.max(10, (yCenter / height) * 100 - 12),
                  });
                }}
              >
                <rect
                  x={padL}
                  y={padT + rowStep * idx + 2}
                  width={plotW}
                  height={Math.max(1, rowStep - 4)}
                  rx={6}
                  fill={isActive ? '#C8102E' : 'transparent'}
                  fillOpacity={isActive ? 0.06 : 0}
                />

                <text
                  x={padL - 10}
                  y={yCenter + 4}
                  textAnchor="end"
                  className={`text-[12.5px] transition-colors ${
                    isActive ? 'fill-[#1E293B] font-bold' : 'fill-slate-700 font-medium'
                  }`}
                >
                  {label}
                </text>
                <rect
                  x={rectX}
                  y={yCenter - barH / 2}
                  width={rectW}
                  height={barH}
                  rx={6}
                  fill={fill}
                  fillOpacity={hoveredIdx !== null && !isActive ? 0.5 : 1}
                  className="chart-bar-x transition-all duration-150"
                  style={{
                    transformOrigin: val >= 0 ? 'left center' : 'right center',
                    animationDelay: `${idx * 75}ms`,
                    filter: isActive ? `drop-shadow(0 0 8px ${fill}77)` : undefined,
                  }}
                />
                <text
                  x={labelX}
                  y={yCenter + 4}
                  textAnchor={textOnRight ? 'start' : 'end'}
                  style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 3 }}
                  className="fill-slate-900 text-[12px] font-mono font-bold tabular-nums"
                >
                  {formattedVal}
                </text>
              </g>
            );
          })}
        </svg>
        {config.footnote && (
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">{config.footnote}</p>
        )}
        {tooltip && <ChartTooltip tooltip={tooltip} />}
      </div>
    );
  }

  /* ---------------- VERTICAL COORDINATE CHARTS: grouped-bar, stacked-bar, stacked-100, line, waterfall ---------------- */
  let scaleValues: number[] = [];
  if (isStacked100) {
    scaleValues = [0, 100];
  } else if (config.kind === 'stacked-bar') {
    scaleValues = config.labels.map((_, idx) =>
      visibleSeries.reduce((sum, { series }) => sum + Math.max(0, series.values[idx] ?? 0), 0)
    );
  } else if (config.kind === 'waterfall') {
    const vals = config.series[0]?.values ?? [];
    let running = vals[0] ?? 0;
    scaleValues.push(0, running);
    for (let i = 1; i < vals.length - 1; i++) {
      running += vals[i] ?? 0;
      scaleValues.push(running);
    }
    scaleValues.push(vals[vals.length - 1] ?? 0);
  } else {
    scaleValues = visibleSeries.flatMap(({ series }) => series.values);
  }

  const hasNegValues = scaleValues.some((v) => v < 0);
  const includeZero =
    isStacked100 ||
    config.kind !== 'line' ||
    (scaleValues.length > 0 && Math.min(...scaleValues) < 25);
  const scale = isStacked100
    ? { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }
    : computeChartScale(scaleValues, includeZero);

  // Dynamically size padL so full Vietnamese triệu đồng ticks (e.g. "80.000.000") never clip
  const tickDecimals = scale.max < 5 && scale.min > -5 ? 1 : 0;
  const maxTickStrLen = Math.max(
    ...scale.ticks.map((t) => formatViNumber(t, tickDecimals).length + (isStacked100 ? 1 : 0)),
    4
  );
  const maxAbsVal = Math.max(...scaleValues.map((v) => Math.abs(v)), 0);
  const denseLargeLabels = maxAbsVal >= 1_000_000 && visibleSeries.length >= 2;
  const padL = Math.min(114, Math.max(62, Math.round(maxTickStrLen * 7.2 + 18)));
  const padR = denseLargeLabels ? 44 : 24;
  const padT = 34;
  const padB = hasNegValues ? 58 : 44;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const range = scale.max - scale.min || 1;
  const toY = (v: number) => padT + ((scale.max - v) / range) * plotH;
  const zeroY = toY(Math.max(scale.min, Math.min(scale.max, 0)));
  const slotW = plotW / Math.max(1, config.labels.length);

  return (
    <div data-export-chart="true" className="relative w-full">
      {editControlsBar}

      {/* Interactive Legend & Replay Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {config.kind !== 'waterfall' ? (
            config.series.map((s, idx) => {
              const isHidden = Boolean(hiddenSeries[idx]);
              const isToggleable = config.series.length > 1;
              return (
                <button
                  key={`${s.name}-${idx}`}
                  type="button"
                  disabled={!isToggleable}
                  onClick={() => isToggleable && toggleSeries(idx)}
                  aria-pressed={!isHidden}
                  title={isToggleable ? 'Nhấp để bật/tắt chuỗi dữ liệu' : undefined}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs lg:text-sm font-medium transition-all ${
                    isToggleable ? 'cursor-pointer hover:bg-slate-100' : 'cursor-default'
                  } ${isHidden ? 'opacity-40 line-through text-slate-400' : 'text-slate-700'}`}
                >
                  <span
                    className="inline-block w-3 h-3 rounded-[3px] shrink-0"
                    style={{ backgroundColor: s.color }}
                  />
                  <span>{s.name}</span>
                </button>
              );
            })
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center gap-1.5 text-xs lg:text-sm text-slate-700 font-medium">
                <span className="inline-block w-3 h-3 rounded-[3px] bg-[#8F1026]" />
                <span>Mốc đầu / cuối</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs lg:text-sm text-slate-700 font-medium">
                <span className="inline-block w-3 h-3 rounded-[3px] bg-[#15803D]" />
                <span>Tác động tăng (+)</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs lg:text-sm text-slate-700 font-medium">
                <span className="inline-block w-3 h-3 rounded-[3px] bg-[#C8102E]" />
                <span>Tác động giảm (−)</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            Đơn vị: {isStacked100 ? '% tổng cơ cấu' : config.yAxisUnit}
          </span>
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label="Chạy lại hiệu ứng biểu đồ"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 hover:text-[#C8102E] hover:bg-[#F8F7F7] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Chạy lại</span>
          </button>
        </div>
      </div>

      <svg
        key={dataKey}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-h-[300px] overflow-visible select-none"
        role="img"
        aria-label={`Biểu đồ ${config.yAxisUnit}`}
        onMouseLeave={() => {
          setTooltip(null);
          setHoveredIdx(null);
        }}
      >
        <defs>
          {visibleSeries.map(({ series, originalIdx }) => (
            <React.Fragment key={`grad-${originalIdx}`}>
              <linearGradient
                id={`line-area-${replayKey}-${originalIdx}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={series.color} stopOpacity="0.18" />
                <stop offset="100%" stopColor={series.color} stopOpacity="0.01" />
              </linearGradient>
              <linearGradient
                id={`bar-grad-${replayKey}-${originalIdx}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={series.color} stopOpacity="1" />
                <stop offset="100%" stopColor={series.color} stopOpacity="0.82" />
              </linearGradient>
            </React.Fragment>
          ))}
        </defs>

        {/* Horizontal gridlines & Y ticks */}
        {scale.ticks.map((tick) => {
          const y = toY(tick);
          const isZero = Math.abs(tick) < 1e-6;
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke={isZero ? '#64748B' : '#E2E8F0'}
                strokeWidth={isZero ? 1.5 : 1}
                strokeDasharray={isZero ? undefined : '4 4'}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 text-[11px] font-mono tabular-nums"
              >
                {formatViNumber(tick, tickDecimals)}
                {isStacked100 ? '%' : ''}
              </text>
            </g>
          );
        })}

        {/* Active vertical hover band */}
        {hoveredIdx !== null && (
          <rect
            x={padL + slotW * hoveredIdx + 4}
            y={padT}
            width={Math.max(8, slotW - 8)}
            height={plotH}
            rx={8}
            fill="#C8102E"
            fillOpacity={0.055}
            className="pointer-events-none"
          />
        )}

        {/* X Axis labels */}
        {config.labels.map((label, idx) => {
          const cx = padL + slotW * idx + slotW / 2;
          const isActive = hoveredIdx === idx;
          return (
            <text
              key={`${label}-${idx}`}
              x={cx}
              y={padT + plotH + (hasNegValues ? 36 : 24)}
              textAnchor="middle"
              className={`text-[12px] transition-colors ${
                isActive ? 'fill-[#C8102E] font-extrabold' : 'fill-slate-700 font-semibold'
              }`}
            >
              {label}
            </text>
          );
        })}

        {/* GROUPED BAR (including positive/negative diverging bars) */}
        {config.kind === 'grouped-bar' &&
          config.labels.map((label, idx) => {
            const count = visibleSeries.length;
            const groupW = Math.min(slotW * 0.78, count * 42);
            const barGap = count >= 3 ? 6 : 8;
            const barW = (groupW - barGap * (count - 1)) / Math.max(1, count);
            const startX = padL + slotW * idx + (slotW - groupW) / 2;
            const isColActive = hoveredIdx === idx;

            return (
              <g
                key={`${label}-${idx}`}
                className="cursor-pointer"
                onMouseEnter={() => {
                  setHoveredIdx(idx);
                  setTooltip({
                    title: label,
                    items: visibleSeries.map(({ series }) => {
                      const unit = series.unit ?? config.yAxisUnit;
                      const deltaInfo = buildDeltaInfo(series.values, idx, unit);
                      return {
                        name: series.name,
                        value: formatTooltipVal(series.values[idx] ?? 0, decimals, unit),
                        ...deltaInfo,
                        color: series.color,
                      };
                    }),
                    xPercent: Math.min(82, Math.max(18, ((startX + groupW / 2) / width) * 100)),
                    yPercent: 10,
                  });
                }}
              >
                <rect
                  x={padL + slotW * idx}
                  y={padT}
                  width={slotW}
                  height={plotH}
                  fill="transparent"
                />
                {visibleSeries.map(({ series, originalIdx }, sIdx) => {
                  const val = series.values[idx] ?? 0;
                  const animVal = val * countUp;
                  const x = startX + sIdx * (barW + barGap);
                  const valY = toY(val);
                  const rectY = Math.min(zeroY, valY);
                  const rectH = Math.max(2, Math.abs(valY - zeroY));
                  const delayMs = idx * 65 + sIdx * 45;

                  // Avoid touching adjacent taller/deeper bars when rendering wide Vietnamese triệu đồng labels
                  const leftVal = sIdx > 0 ? (visibleSeries[sIdx - 1]?.series.values[idx] ?? 0) : null;
                  const rightVal =
                    sIdx < count - 1 ? (visibleSeries[sIdx + 1]?.series.values[idx] ?? 0) : null;

                  const blockedOnLeft =
                    denseLargeLabels &&
                    leftVal !== null &&
                    ((val >= 0 && leftVal > val * 1.12) || (val < 0 && leftVal < val * 1.12));
                  const blockedOnRight =
                    denseLargeLabels &&
                    rightVal !== null &&
                    ((val >= 0 && rightVal > val * 1.12) || (val < 0 && rightVal < val * 1.12));

                  let labelX = x + barW / 2;
                  let textAnchor: 'start' | 'middle' | 'end' = 'middle';
                  if (blockedOnLeft && !blockedOnRight) {
                    labelX = x + 1;
                    textAnchor = 'start';
                  } else if (blockedOnRight && !blockedOnLeft) {
                    labelX = x + barW - 1;
                    textAnchor = 'end';
                  }

                  const staggerPos =
                    denseLargeLabels && !blockedOnLeft && !blockedOnRight && sIdx % 2 === 1 ? 12 : 0;
                  const staggerNeg =
                    denseLargeLabels && val < 0 && count >= 3 && sIdx === 2 ? 11 : 0;
                  const labelY =
                    val >= 0
                      ? Math.max(14, rectY - 6 - staggerPos)
                      : Math.min(padT + plotH + 17, rectY + rectH + 12 + staggerNeg);

                  return (
                    <g key={`${series.name}-${sIdx}`}>
                      <rect
                        x={x}
                        y={rectY}
                        width={barW}
                        height={rectH}
                        rx={6}
                        fill={`url(#bar-grad-${replayKey}-${originalIdx})`}
                        fillOpacity={hoveredIdx !== null && !isColActive ? 0.48 : 1}
                        className="chart-bar-y transition-all duration-150"
                        style={{
                          transformOrigin: val >= 0 ? 'center bottom' : 'center top',
                          animationDelay: `${delayMs}ms`,
                          filter: isColActive ? `drop-shadow(0 0 8px ${series.color}70)` : undefined,
                        }}
                      />
                      <text
                        x={labelX}
                        y={labelY}
                        textAnchor={textAnchor}
                        style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 3.5 }}
                        className={`${
                          denseLargeLabels
                            ? count >= 3
                              ? 'text-[8.6px]'
                              : 'text-[9px]'
                            : 'text-[11px]'
                        } font-mono tabular-nums ${
                          isColActive ? 'fill-[#1E293B] font-extrabold' : 'fill-slate-800 font-semibold'
                        }`}
                      >
                        {formatViNumber(animVal, decimals > 1 ? 1 : decimals)}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}

        {/* STACKED BAR & STACKED 100% */}
        {isStacked &&
          config.labels.map((label, idx) => {
            const barW = Math.min(76, slotW * 0.56);
            const x = padL + slotW * idx + (slotW - barW) / 2;
            const isColActive = hoveredIdx === idx;
            const colTotal =
              visibleSeries.reduce((s, { series }) => s + Math.max(0, series.values[idx] ?? 0), 0) ||
              1;
            let acc = 0;

            return (
              <g
                key={`${label}-${idx}`}
                className="cursor-pointer"
                onMouseEnter={() => {
                  setHoveredIdx(idx);
                  setTooltip({
                    title: label,
                    items: visibleSeries.map(({ series }) => {
                      const raw = series.values[idx] ?? 0;
                      const pct = (Math.max(0, raw) / colTotal) * 100;
                      const formattedRaw = formatTooltipVal(
                        raw,
                        decimals,
                        series.unit ?? config.yAxisUnit
                      );
                      return {
                        name: series.name,
                        value:
                          isStacked100 && (series.unit ?? config.yAxisUnit) !== '%'
                            ? `${formattedRaw} (${formatViNumber(pct, 1)}%)`
                            : formattedRaw,
                        color: series.color,
                      };
                    }),
                    xPercent: Math.min(82, Math.max(18, ((x + barW / 2) / width) * 100)),
                    yPercent: 12,
                  });
                }}
              >
                <rect
                  x={padL + slotW * idx}
                  y={padT}
                  width={slotW}
                  height={plotH}
                  fill="transparent"
                />
                {visibleSeries.map(({ series }, sIdx) => {
                  const rawVal = Math.max(0, series.values[idx] ?? 0);
                  const plotVal = isStacked100 ? (rawVal / colTotal) * 100 : rawVal;
                  const yBottom = toY(acc);
                  acc += plotVal;
                  const yTop = toY(acc);
                  const h = Math.max(1, yBottom - yTop);
                  const delayMs = idx * 70 + sIdx * 55;
                  const showPercent = isStacked100 || (series.unit ?? config.yAxisUnit) === '%';

                  return (
                    <g key={`${series.name}-${sIdx}`}>
                      <rect
                        x={x}
                        y={yTop}
                        width={barW}
                        height={h}
                        fill={series.color}
                        fillOpacity={hoveredIdx !== null && !isColActive ? 0.55 : 1}
                        stroke="#FFFFFF"
                        strokeWidth={1.5}
                        className="chart-bar-y transition-all duration-150"
                        style={{
                          transformOrigin: 'center bottom',
                          animationDelay: `${delayMs}ms`,
                          filter: isColActive ? `drop-shadow(0 0 6px ${series.color}66)` : undefined,
                        }}
                      />
                      {h >= 20 && (
                        <text
                          x={x + barW / 2}
                          y={yTop + h / 2 + 4}
                          textAnchor="middle"
                          className="fill-white text-[10.5px] font-mono font-bold tabular-nums"
                        >
                          {showPercent
                            ? `${formatViNumber(plotVal * countUp, decimals > 1 ? 1 : decimals)}%`
                            : formatViNumber(rawVal * countUp, 0)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

        {/* LINE CHART */}
        {config.kind === 'line' &&
          (() => {
            const allSeriesCoords = visibleSeries.map(({ series, originalIdx }, sOrder) => ({
              series,
              originalIdx,
              sOrder,
              coords: series.values.map((v, idx) => ({
                x: padL + slotW * idx + slotW / 2,
                y: toY(v),
                v,
              })),
            }));

            return (
              <>
                {allSeriesCoords.map(({ series, originalIdx, sOrder, coords }) => {
                  if (coords.length === 0) return null;
                  const linePath = coords
                    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
                    .join(' ');
                  const baselineY = padT + plotH;
                  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${baselineY} L ${coords[0].x} ${baselineY} Z`;

                  return (
                    <g key={`${series.name}-${originalIdx}`}>
                      {sOrder < 2 && coords.length > 1 && !hasNegValues && (
                        <path
                          d={areaPath}
                          fill={`url(#line-area-${replayKey}-${originalIdx})`}
                          className="chart-area-fade pointer-events-none"
                        />
                      )}

                      <path
                        d={linePath}
                        fill="none"
                        stroke={series.color}
                        strokeWidth={3}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        pathLength={1000}
                        className="chart-line-draw"
                        style={{ animationDelay: `${sOrder * 110}ms` }}
                      />

                      {coords.map((pt, idx) => {
                        const isPointActive = hoveredIdx === idx;
                        // Collision-aware label offset: place below if another series sits just above this point
                        const crowdedAbove = allSeriesCoords.some(
                          (other) =>
                            other.originalIdx !== originalIdx &&
                            other.coords[idx] &&
                            other.coords[idx].y < pt.y &&
                            pt.y - other.coords[idx].y < 24
                        );
                        const labelY = crowdedAbove
                          ? Math.min(padT + plotH - 4, pt.y + 18)
                          : Math.max(14, pt.y - 11);

                        return (
                          <g key={`${series.name}-${idx}`}>
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isPointActive ? 7 : 4.8}
                              fill={isPointActive ? series.color : '#FFFFFF'}
                              stroke={isPointActive ? '#FFFFFF' : series.color}
                              strokeWidth={isPointActive ? 2.5 : 2.8}
                              className="chart-dot-pop transition-all duration-150"
                              style={{
                                animationDelay: `${sOrder * 110 + idx * 75 + 160}ms`,
                                filter: isPointActive
                                  ? `drop-shadow(0 0 8px ${series.color}88)`
                                  : undefined,
                              }}
                            />
                            <text
                              x={pt.x}
                              y={labelY}
                              textAnchor="middle"
                              style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 3.5 }}
                              className={`${
                                visibleSeries.length >= 4 ? 'text-[9.5px]' : 'text-[10.5px]'
                              } font-mono tabular-nums ${
                                isPointActive
                                  ? 'fill-[#1E293B] font-extrabold'
                                  : 'fill-slate-800 font-semibold'
                              }`}
                            >
                              {formatViNumber(pt.v * countUp, decimals)}
                              {(series.unit ?? config.yAxisUnit) === '%' ? '%' : ''}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })}

                {config.labels.map((label, idx) => {
                  const cx = padL + slotW * idx + slotW / 2;
                  return (
                    <rect
                      key={`hit-${label}-${idx}`}
                      x={padL + slotW * idx}
                      y={padT}
                      width={slotW}
                      height={plotH}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => {
                        setHoveredIdx(idx);
                        setTooltip({
                          title: label,
                          items: visibleSeries.map(({ series }) => {
                            const unit = series.unit ?? config.yAxisUnit;
                            const deltaInfo = buildDeltaInfo(series.values, idx, unit);
                            return {
                              name: series.name,
                              value: formatTooltipVal(series.values[idx] ?? 0, decimals, unit),
                              ...deltaInfo,
                              color: series.color,
                            };
                          }),
                          xPercent: Math.min(82, Math.max(18, (cx / width) * 100)),
                          yPercent: 10,
                        });
                      }}
                    />
                  );
                })}
              </>
            );
          })()}

        {/* WATERFALL CHART */}
        {config.kind === 'waterfall' &&
          (() => {
            const vals = config.series[0]?.values ?? [];
            const unit = config.series[0]?.unit ?? config.yAxisUnit;
            const seriesName = config.series[0]?.name ?? 'Giá trị';
            const barW = Math.min(68, slotW * 0.56);
            let running = 0;

            const bars = config.labels.map((label, idx) => {
              const val = vals[idx] ?? 0;
              const isEndpoint = idx === 0 || idx === vals.length - 1;
              let startVal = 0;
              let endVal = val;

              if (!isEndpoint) {
                startVal = running;
                endVal = running + val;
                running = endVal;
              } else if (idx === 0) {
                running = val;
              }

              const x = padL + slotW * idx + (slotW - barW) / 2;
              const yTop = toY(Math.max(startVal, endVal));
              const yBottom = toY(Math.min(startVal, endVal));
              const h = Math.max(4, yBottom - yTop);
              const fill = isEndpoint ? '#8F1026' : val >= 0 ? '#15803D' : '#C8102E';
              const connectorY = toY(endVal);

              return { label, idx, val, isEndpoint, x, yTop, h, fill, connectorY };
            });

            return (
              <>
                {bars.map((b, idx) => {
                  const next = bars[idx + 1];
                  if (!next) return null;
                  return (
                    <line
                      key={`bridge-${idx}`}
                      x1={b.x + barW}
                      y1={b.connectorY}
                      x2={next.x}
                      y2={b.connectorY}
                      stroke="#94A3B8"
                      strokeWidth={1.25}
                      strokeDasharray="3 3"
                      className="chart-label-fade"
                      style={{ animationDelay: `${idx * 90 + 260}ms` }}
                    />
                  );
                })}

                {bars.map((b) => {
                  const isColActive = hoveredIdx === b.idx;
                  const animVal = b.val * countUp;
                  return (
                    <g
                      key={`${b.label}-${b.idx}`}
                      className="cursor-pointer"
                      onMouseEnter={() => {
                        setHoveredIdx(b.idx);
                        setTooltip({
                          title: b.label,
                          items: [
                            {
                              name: b.isEndpoint ? seriesName : 'Biến động tác động',
                              value: formatTooltipVal(b.val, decimals, unit, !b.isEndpoint),
                              color: b.fill,
                            },
                          ],
                          xPercent: Math.min(82, Math.max(18, ((b.x + barW / 2) / width) * 100)),
                          yPercent: 12,
                        });
                      }}
                    >
                      <rect
                        x={padL + slotW * b.idx}
                        y={padT}
                        width={slotW}
                        height={plotH}
                        fill="transparent"
                      />
                      <rect
                        x={b.x}
                        y={b.yTop}
                        width={barW}
                        height={b.h}
                        rx={6}
                        fill={b.fill}
                        fillOpacity={hoveredIdx !== null && !isColActive ? 0.55 : 1}
                        className="chart-bar-y transition-all duration-150"
                        style={{
                          transformOrigin:
                            b.val >= 0 || b.isEndpoint ? 'center bottom' : 'center top',
                          animationDelay: `${b.idx * 90}ms`,
                          filter: isColActive ? `drop-shadow(0 0 8px ${b.fill}70)` : undefined,
                        }}
                      />
                      <text
                        x={b.x + barW / 2}
                        y={Math.max(14, b.yTop - 8)}
                        textAnchor="middle"
                        style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 3 }}
                        className="fill-slate-900 text-[10.5px] font-mono font-bold tabular-nums"
                      >
                        {!b.isEndpoint && b.val > 0
                          ? `+${formatViNumber(animVal, decimals)}`
                          : formatViNumber(animVal, decimals)}
                      </text>
                    </g>
                  );
                })}
              </>
            );
          })()}
      </svg>

      {config.footnote && (
        <p className="mt-2 text-xs text-slate-500 leading-relaxed">{config.footnote}</p>
      )}
      {tooltip && <ChartTooltip tooltip={tooltip} />}
    </div>
  );
};

const ChartTooltip: React.FC<{ tooltip: TooltipState }> = ({ tooltip }) => (
  <div
    className="pointer-events-none absolute z-20 min-w-[230px] rounded-xl bg-[#2A1810]/95 backdrop-blur-xs text-white px-3.5 py-2.5 shadow-2xl border border-[#F3C669]/25 transition-all duration-150"
    style={{
      left: `${tooltip.xPercent}%`,
      top: `${tooltip.yPercent}%`,
      transform: 'translate(-50%, 0)',
    }}
  >
    <p className="text-xs font-bold text-[#F3C669] mb-1.5 border-b border-white/15 pb-1">
      {tooltip.title}
    </p>
    <div className="space-y-1.5">
      {tooltip.items.map((item) => (
        <div key={item.name} className="flex items-center justify-between gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-white/90">
            <span
              className="w-2.5 h-2.5 rounded-[3px] shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span>{item.name}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 shrink-0">
            <span className="font-mono font-bold tabular-nums text-white">{item.value}</span>
            {item.delta && (
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums ${
                  item.deltaTone === 'up'
                    ? 'bg-[#15803D]/30 text-[#4ADE80]'
                    : item.deltaTone === 'down'
                      ? 'bg-[#C8102E]/35 text-[#FDA4AF]'
                      : 'bg-white/10 text-white/80'
                }`}
              >
                {item.delta}
              </span>
            )}
          </span>
        </div>
      ))}
    </div>
  </div>
);
