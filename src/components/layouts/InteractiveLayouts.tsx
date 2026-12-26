import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { ImageAssetKey, SlideData, SlideImageSlot } from '../../types/presentation';
import { getSlideVisualImages } from '../../data/assets';
import { AnimatedChart } from '../AnimatedChart';
import { AnimatedNumber } from '../AnimatedNumber';
import { ACCENT_HEX, getExecutiveBoxChrome } from '../BoxStyleHelpers';
import { DraggableResizableBox, EditableText, useCanvasEditor } from '../CanvasEditorContext';
import { EditableImageFrame } from '../EditableImageFrame';
import { ExecutiveIcon, pickSemanticIconForText } from '../ExecutiveIcons';

const ACCENT_TOP_BAR = {
  blue: 'bg-[#C8102E]',
  orange: 'bg-[#D9A441]',
  green: 'bg-[#15803D]',
  navy: 'bg-[#C8102E]',
};

const ACCENT_TEXT = {
  blue: 'text-[#C8102E]',
  orange: 'text-[#9F7124]',
  green: 'text-[#15803D]',
  navy: 'text-[#C8102E]',
};

const ACCENT_BG_ACTIVE = {
  blue: 'bg-[#C8102E] text-white',
  orange: 'bg-[#D9A441] text-white',
  green: 'bg-[#15803D] text-white',
};

const SUMMARY_CALLOUT_STYLES = [
  'bg-[#F8F7F7] border-[#E9E2E3] border-t-2 border-t-[#C8102E]',
  'bg-[#F8F7F7] border-[#E9E2E3] border-t-2 border-t-[#D9A441]',
  'bg-[#F8F7F7] border-[#E9E2E3] border-t-2 border-t-[#15803D]',
] as const;

interface InteractiveMediaProps {
  slide: SlideData;
  customImages: Partial<Record<ImageAssetKey, string>>;
  onReplaceImage: (key: ImageAssetKey, dataUrl: string) => void;
  onResetImage: (key: ImageAssetKey) => void;
}

export const InteractiveTabsLayout: React.FC<InteractiveMediaProps> = ({
  slide,
  customImages,
}) => {
  const ctx = useCanvasEditor();
  const tabs = slide.tabs ?? [];
  const [activeId, setActiveId] = useState<string>(tabs[0]?.id ?? '');
  const activeIdx = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeId)
  );
  const activeTab = tabs[activeIdx] ?? tabs[0];

  if (!activeTab) return null;

  return (
    <div className="h-full flex flex-col justify-between gap-4">
      <div className="stagger-1">
        <div className="inline-flex items-center gap-2 mb-1">
          <span className="h-[1.5px] w-5 bg-[#D9A441] shrink-0" aria-hidden="true" />
          <EditableText
            as="p"
            styleKey="kicker"
            value={slide.kicker}
            onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C8102E]"
          />
        </div>
        <EditableText
          as="h2"
          styleKey="title"
          value={slide.title}
          onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
          className="font-display font-bold text-3xl lg:text-[36px] leading-[1.16] text-[#241D1E]"
        />
        {slide.subtitle && (
          <EditableText
            as="p"
            styleKey="subtitle"
            value={slide.subtitle}
            onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
            className="mt-1.5 text-base lg:text-lg text-[#71676A] leading-relaxed"
          />
        )}
      </div>

      {/* Functional Segmented Tab Bar */}
      <div
        role="tablist"
        aria-label={slide.title}
        className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#F8F7F7] border border-[#E9E2E3] w-fit stagger-2"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
                isActive
                  ? `${ACCENT_BG_ACTIVE[tab.accent]} shadow-xs`
                  : 'text-[#71676A] hover:text-[#241D1E] hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content Panel */}
      <DraggableResizableBox
        blockId="tabs-panel"
        label="Nội dung Tab"
        className="flex-1 min-h-0 stagger-3"
      >
        <div
          key={activeTab.id}
          role="tabpanel"
          className="h-full rounded-xl bg-white border border-[#E9E2E3] shadow-[0_8px_24px_-18px_rgba(35,25,23,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 anim-fade"
        >
          <div
            className={`${
              activeTab.imageKey ? 'lg:col-span-7' : 'lg:col-span-12'
            } p-6 lg:p-7 flex flex-col justify-between`}
          >
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-[#E9E2E3]/80">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#71676A]">{activeTab.metricLabel}</p>
                  <p
                    className={`mt-1 font-display font-bold text-3xl lg:text-4xl tabular-nums ${ACCENT_TEXT[activeTab.accent]}`}
                  >
                    <AnimatedNumber value={activeTab.metricValue} durationMs={560} />
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#241D1E]">
                  <ExecutiveIcon
                    iconKey={pickSemanticIconForText(activeTab.label)}
                    color={ACCENT_HEX[activeTab.accent]}
                    size={18}
                  />
                  {activeTab.label}
                </span>
              </div>

              <EditableText
                as="p"
                styleKey={`tab-sum-${activeTab.id}`}
                value={activeTab.summary}
                onCommit={(summary) => {
                  const nextTabs = tabs.map((t, i) => (i === activeIdx ? { ...t, summary } : t));
                  ctx?.onUpdateSlide({ ...slide, tabs: nextTabs });
                }}
                className="mt-4 text-lg font-medium text-[#241D1E] leading-relaxed"
              />
            </div>

            <ul className="mt-4 space-y-2.5">
              {activeTab.bullets.map((bullet, idx) => (
                <li
                  key={`${activeTab.id}-b-${idx}`}
                  className="flex items-start gap-3 text-[16px] lg:text-[17px] text-[#71676A] leading-relaxed tabular-nums"
                >
                  <span className={`font-display italic font-bold text-base mt-0.5 shrink-0 ${ACCENT_TEXT[activeTab.accent]}`}>
                    0{idx + 1}.
                  </span>
                  <EditableText
                    as="span"
                    styleKey={`tab-b-${activeTab.id}-${idx}`}
                    value={bullet}
                    onCommit={(val) => {
                      const nextTabs = tabs.map((t, i) => {
                        if (i !== activeIdx) return t;
                        const bullets = t.bullets.map((b, j) => (j === idx ? val : b));
                        return { ...t, bullets };
                      });
                      ctx?.onUpdateSlide({ ...slide, tabs: nextTabs });
                    }}
                  />
                </li>
              ))}
            </ul>
          </div>

          {activeTab.imageKey && (
            <div className="lg:col-span-5 p-4 bg-[#F8F7F7] border-t lg:border-t-0 lg:border-l border-[#E9E2E3]">
              <EditableImageFrame
                imageKey={activeTab.imageKey}
                customUrl={
                  activeTab.customImageUrl !== undefined
                    ? activeTab.customImageUrl
                    : customImages[activeTab.imageKey]
                }
                caption={`Minh họa ${activeTab.label} — Nhấp ảnh để thay ảnh thực tế`}
                onReplaceImage={(_, url) => {
                  const nextTabs = tabs.map((t, i) =>
                    i === activeIdx ? { ...t, customImageUrl: url } : t
                  );
                  ctx?.onUpdateSlide({ ...slide, tabs: nextTabs });
                }}
                onResetImage={() => {
                  const nextTabs = tabs.map((t, i) =>
                    i === activeIdx ? { ...t, customImageUrl: '' } : t
                  );
                  ctx?.onUpdateSlide({ ...slide, tabs: nextTabs });
                }}
                onChangeAssetKey={(imageKey) => {
                  const nextTabs = tabs.map((t, i) =>
                    i === activeIdx ? { ...t, imageKey, customImageUrl: '' } : t
                  );
                  ctx?.onUpdateSlide({ ...slide, tabs: nextTabs });
                }}
              />
            </div>
          )}
        </div>
      </DraggableResizableBox>
    </div>
  );
};

export const DataChartLayout: React.FC<InteractiveMediaProps> = ({
  slide,
  customImages,
}) => {
  const ctx = useCanvasEditor();
  const chartData = slide.chart;
  const slots = getSlideVisualImages(slide);
  if (!chartData) return null;

  const updateVisualSlot = (patch: Partial<SlideImageSlot>) => {
    if (!ctx) return;
    const base = slide.visualImages && slide.visualImages.length > 0 ? slide.visualImages : slots;
    if (!base[0]) return;
    const next = base.map((item, i) => (i === 0 ? { ...item, ...patch } : item));
    ctx.onUpdateSlide({ ...slide, visualImages: next });
  };

  return (
    <div className="h-full flex flex-col justify-between gap-2.5 min-h-0">
      <div className="stagger-1 shrink-0">
        <div className="inline-flex items-center gap-2 mb-0.5">
          <span className="h-[1.5px] w-5 bg-[#D9A441] shrink-0" aria-hidden="true" />
          <EditableText
            as="p"
            styleKey="kicker"
            value={slide.kicker}
            onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
            className="text-[11px] lg:text-xs font-semibold uppercase tracking-[0.14em] text-[#C8102E]"
          />
        </div>
        <EditableText
          as="h2"
          styleKey="title"
          value={slide.title}
          onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
          className="font-display font-bold text-xl lg:text-[29px] leading-[1.14] text-[#241D1E]"
        />
        {slide.subtitle && (
          <EditableText
            as="p"
            styleKey="subtitle"
            value={slide.subtitle}
            onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
            className="mt-0.5 text-xs lg:text-[14px] text-[#71676A] leading-snug"
          />
        )}
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left: Interactive Animated Chart */}
        <DraggableResizableBox
          blockId="chart-main"
          label="Biểu đồ chính"
          className="lg:col-span-8 h-full min-h-0 stagger-2"
        >
          <div className="h-full rounded-xl bg-white border border-[#E9E2E3] shadow-[0_8px_24px_-18px_rgba(35,25,23,0.12)] p-3 lg:p-3.5 flex flex-col justify-center min-h-0">
            <AnimatedChart
              config={chartData.config}
              isEditMode={Boolean(ctx?.isEditMode)}
              onUpdateConfig={(config) =>
                ctx?.onUpdateSlide({ ...slide, chart: { ...chartData, config } })
              }
            />
          </div>
        </DraggableResizableBox>

        {/* Right: Compact Thematic Photo + 3 Executive Insight Callout Cards */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-2 stagger-3 min-h-0">
          {slots[0] && (
            <div className="h-[64px] shrink-0 hidden 2xl:block">
              <EditableImageFrame
                imageKey={slots[0].imageKey}
                customUrl={
                  slots[0].customUrl !== undefined
                    ? slots[0].customUrl
                    : customImages[slots[0].imageKey]
                }
                caption=""
                fit={slots[0].fit}
                compact
                onReplaceImage={(_, url) => updateVisualSlot({ customUrl: url })}
                onResetImage={() => updateVisualSlot({ customUrl: '' })}
                onChangeFit={(fit) => updateVisualSlot({ fit })}
                onChangeAssetKey={(imageKey) =>
                  updateVisualSlot({ imageKey, customUrl: '' })
                }
                onRemoveSlot={
                  ctx?.isEditMode
                    ? () => ctx.onUpdateSlide({ ...slide, hideMediaStrip: true, visualImages: [] })
                    : undefined
                }
              />
            </div>
          )}

          {chartData.insights.map((insight, idx) => {
            const chrome = getExecutiveBoxChrome(slide.boxStyle, insight.accent, 'insight-callout');
            const iconKey = pickSemanticIconForText(`${insight.label} ${insight.text}`);
            return (
              <DraggableResizableBox
                key={`${insight.label}-${idx}`}
                blockId={`chart-insight-${idx}`}
                label={`Thẻ nhận định ${idx + 1}`}
                className="flex-1 min-h-0"
              >
                <div
                  className={`h-full overflow-hidden flex flex-col justify-center transition-all duration-200 hover:-translate-y-0.5 ${chrome.containerClass}`}
                >
                  {chrome.showTopBar && (
                    <div
                      className={`h-1 w-full kpi-bar-fill shrink-0 ${ACCENT_TOP_BAR[insight.accent]}`}
                      style={{ animationDelay: `${idx * 100 + 140}ms` }}
                    />
                  )}
                  <div className="px-3 py-2 lg:px-3.5 lg:py-2">
                    <div className="flex items-start justify-between gap-2">
                      <EditableText
                        as="p"
                        styleKey={`ins-l-${idx}`}
                        value={insight.label}
                        onCommit={(label) => {
                          const insights = chartData.insights.map((ins, i) =>
                            i === idx ? { ...ins, label } : ins
                          );
                          ctx?.onUpdateSlide({ ...slide, chart: { ...chartData, insights } });
                        }}
                        className="text-[11.5px] font-semibold text-[#71676A] leading-tight"
                      />
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${chrome.iconBadgeClass}`}
                      >
                        <ExecutiveIcon
                          iconKey={iconKey}
                          color={ACCENT_HEX[insight.accent]}
                          size={13}
                        />
                      </span>
                    </div>
                    <div
                      className={`mt-0.5 font-display font-bold text-[16px] lg:text-[18px] leading-tight tabular-nums ${ACCENT_TEXT[insight.accent]}`}
                    >
                      {ctx?.isEditMode ? (
                        <EditableText
                          as="span"
                          styleKey={`ins-v-${idx}`}
                          value={insight.value}
                          onCommit={(value) => {
                            const insights = chartData.insights.map((ins, i) =>
                              i === idx ? { ...ins, value } : ins
                            );
                            ctx?.onUpdateSlide({ ...slide, chart: { ...chartData, insights } });
                          }}
                        />
                      ) : (
                        <AnimatedNumber value={insight.value} delayMs={idx * 100 + 120} />
                      )}
                    </div>
                    <EditableText
                      as="p"
                      styleKey={`ins-t-${idx}`}
                      value={insight.text}
                      onCommit={(text) => {
                        const insights = chartData.insights.map((ins, i) =>
                          i === idx ? { ...ins, text } : ins
                        );
                        ctx?.onUpdateSlide({ ...slide, chart: { ...chartData, insights } });
                      }}
                      className="mt-0.5 text-[11.5px] lg:text-[12.5px] text-[#71676A] leading-snug tabular-nums"
                    />
                  </div>
                </div>
              </DraggableResizableBox>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ComparisonGridLayout: React.FC<InteractiveMediaProps> = ({
  slide,
  customImages,
}) => {
  const ctx = useCanvasEditor();
  const comp = slide.comparison;
  const slots = getSlideVisualImages(slide);
  if (!comp) return null;

  const updateVisualSlot = (patch: Partial<SlideImageSlot>) => {
    if (!ctx) return;
    const base = slide.visualImages && slide.visualImages.length > 0 ? slide.visualImages : slots;
    if (!base[0]) return;
    const next = base.map((item, i) => (i === 0 ? { ...item, ...patch } : item));
    ctx.onUpdateSlide({ ...slide, visualImages: next });
  };

  const isCompact =
    slide.layoutDensity === 'compact' ||
    comp.columns.some((c) => c.rows.length >= 4);

  return (
    <div className="h-full flex flex-col justify-between gap-2.5 min-h-0">
      <div className="flex items-start justify-between gap-6 stagger-1 shrink-0">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 mb-0.5">
            <span className="h-[1.5px] w-5 bg-[#D9A441] shrink-0" aria-hidden="true" />
            <EditableText
              as="p"
              styleKey="kicker"
              value={slide.kicker}
              onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
              className="text-[11px] lg:text-xs font-semibold uppercase tracking-[0.14em] text-[#C8102E]"
            />
          </div>
          <EditableText
            as="h2"
            styleKey="title"
            value={slide.title}
            onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
            className="font-display font-bold text-xl lg:text-[29px] leading-[1.14] text-[#241D1E]"
          />
          {slide.subtitle && (
            <EditableText
              as="p"
              styleKey="subtitle"
              value={slide.subtitle}
              onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
              className="mt-0.5 text-sm lg:text-[14.5px] text-[#71676A] leading-snug"
            />
          )}
        </div>
        {slots[0] && (
          <div className="hidden 2xl:block w-[200px] h-[76px] shrink-0">
            <EditableImageFrame
              imageKey={slots[0].imageKey}
              customUrl={
                slots[0].customUrl !== undefined
                  ? slots[0].customUrl
                  : customImages[slots[0].imageKey]
              }
              caption=""
              fit={slots[0].fit}
              compact
              onReplaceImage={(_, url) => updateVisualSlot({ customUrl: url })}
              onResetImage={() => updateVisualSlot({ customUrl: '' })}
              onChangeFit={(fit) => updateVisualSlot({ fit })}
              onChangeAssetKey={(imageKey) =>
                updateVisualSlot({ imageKey, customUrl: '' })
              }
              onRemoveSlot={
                ctx?.isEditMode
                  ? () => ctx.onUpdateSlide({ ...slide, hideMediaStrip: true, visualImages: [] })
                  : undefined
              }
            />
          </div>
        )}
      </div>

      <div
        className={`grid grid-cols-1 ${
          comp.columns.length >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
        } gap-3.5 flex-1 min-h-0 stagger-2`}
      >
        {comp.columns.map((col, colIdx) => {
          const chrome = getExecutiveBoxChrome(slide.boxStyle, col.accent, 'comparison-risk');
          const iconKey = pickSemanticIconForText(`${col.heading} ${col.subheading ?? ''}`);
          return (
            <DraggableResizableBox
              key={`${col.heading}-${colIdx}`}
              blockId={`comp-col-${colIdx}`}
              label={`Cột so sánh ${colIdx + 1}`}
              className="h-full min-h-0"
            >
              <div className={`h-full overflow-hidden flex flex-col ${chrome.containerClass}`}>
                {chrome.showTopBar && (
                  <div
                    className={`h-1 w-full kpi-bar-fill shrink-0 ${ACCENT_TOP_BAR[col.accent]}`}
                    style={{ animationDelay: `${colIdx * 110}ms` }}
                  />
                )}
                <div
                  className={`px-4 pt-2.5 pb-2 border-b border-[#E9E2E3]/80 shrink-0 flex items-start justify-between gap-2.5 ${chrome.headerBgClass}`}
                >
                  <div className="min-w-0">
                    <EditableText
                      as="h3"
                      styleKey={`comp-h-${colIdx}`}
                      value={col.heading}
                      onCommit={(heading) => {
                        const columns = comp.columns.map((c, i) =>
                          i === colIdx ? { ...c, heading } : c
                        );
                        ctx?.onUpdateSlide({ ...slide, comparison: { ...comp, columns } });
                      }}
                      className={`font-display font-bold text-base lg:text-lg leading-tight ${ACCENT_TEXT[col.accent]}`}
                    />
                    {col.subheading && (
                      <EditableText
                        as="p"
                        styleKey={`comp-sub-${colIdx}`}
                        value={col.subheading}
                        onCommit={(subheading) => {
                          const columns = comp.columns.map((c, i) =>
                            i === colIdx ? { ...c, subheading } : c
                          );
                          ctx?.onUpdateSlide({ ...slide, comparison: { ...comp, columns } });
                        }}
                        className="text-[11.5px] lg:text-xs text-[#71676A] mt-0.5"
                      />
                    )}
                  </div>
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${chrome.iconBadgeClass}`}
                  >
                    <ExecutiveIcon
                      iconKey={iconKey}
                      color={ACCENT_HEX[col.accent]}
                      size={16}
                    />
                  </span>
                </div>
                <div className="divide-y divide-[#E9E2E3]/70 px-4 flex-1 flex flex-col justify-around min-h-0">
                  {col.rows.map((row, rowIdx) => (
                    <div
                      key={`${row.label}-${rowIdx}`}
                      className={`${isCompact ? 'py-1.5' : 'py-2'} flex items-start justify-between gap-3`}
                    >
                      <div className="min-w-0 flex-1">
                        <EditableText
                          as="p"
                          styleKey={`comp-r-lbl-${colIdx}-${rowIdx}`}
                          value={row.label}
                          onCommit={(label) => {
                            const columns = comp.columns.map((c, i) => {
                              if (i !== colIdx) return c;
                              const rows = c.rows.map((r, j) =>
                                j === rowIdx ? { ...r, label } : r
                              );
                              return { ...c, rows };
                            });
                            ctx?.onUpdateSlide({ ...slide, comparison: { ...comp, columns } });
                          }}
                          className={`font-semibold text-[#241D1E] leading-snug ${
                            isCompact ? 'text-[13px]' : 'text-[14px]'
                          }`}
                        />
                        {row.note && (
                          <EditableText
                            as="p"
                            styleKey={`comp-r-note-${colIdx}-${rowIdx}`}
                            value={row.note}
                            onCommit={(note) => {
                              const columns = comp.columns.map((c, i) => {
                                if (i !== colIdx) return c;
                                const rows = c.rows.map((r, j) =>
                                  j === rowIdx ? { ...r, note } : r
                                );
                                return { ...c, rows };
                              });
                              ctx?.onUpdateSlide({ ...slide, comparison: { ...comp, columns } });
                            }}
                            className="text-[11.5px] lg:text-[12px] text-[#71676A] mt-0.5 leading-snug tabular-nums"
                          />
                        )}
                      </div>
                      <span
                        className={`font-mono font-bold tabular-nums shrink-0 text-right ${
                          isCompact ? 'text-[13px] lg:text-[14px]' : 'text-sm lg:text-[15.5px]'
                        } ${ACCENT_TEXT[col.accent]}`}
                      >
                        {ctx?.isEditMode ? (
                          <EditableText
                            as="span"
                            styleKey={`comp-r-val-${colIdx}-${rowIdx}`}
                            value={row.value}
                            onCommit={(value) => {
                              const columns = comp.columns.map((c, i) => {
                                if (i !== colIdx) return c;
                                const rows = c.rows.map((r, j) =>
                                  j === rowIdx ? { ...r, value } : r
                                );
                                return { ...c, rows };
                              });
                              ctx?.onUpdateSlide({ ...slide, comparison: { ...comp, columns } });
                            }}
                          />
                        ) : (
                          <AnimatedNumber
                            value={row.value}
                            delayMs={rowIdx * 65 + colIdx * 90}
                            durationMs={560}
                          />
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </DraggableResizableBox>
          );
        })}
      </div>

      <div className="rounded-xl bg-[#C8102E] border-t-2 border-t-[#D9A441] text-white px-4 py-2.5 text-xs lg:text-[14px] leading-snug stagger-3 shrink-0 flex items-center gap-2.5 shadow-xs">
        <span className="w-6 h-6 rounded-md bg-white/12 border border-[#FFE5A3]/45 flex items-center justify-center shrink-0">
          <ExecutiveIcon iconKey="target-goal" color="#FFE5A3" size={15} />
        </span>
        <div>
          <span className="font-bold text-[#FFE5A3] mr-1.5">Hàm ý quản trị:</span>
          <EditableText
            as="span"
            styleKey="comp-takeaway"
            value={comp.keyTakeaway}
            onCommit={(keyTakeaway) =>
              ctx?.onUpdateSlide({ ...slide, comparison: { ...comp, keyTakeaway } })
            }
          />
        </div>
      </div>
    </div>
  );
};

function isLikelyNumericCell(cell: string): boolean {
  const t = cell.trim();
  if (!t) return false;
  if (t === '–' || t === '-' || t === 'N/A') return true;
  return /^[+\-−≈~]?\d[\d.,\s/%()×x–-]*(\s*(%|đ\.%|lần|ngày|vòng|triệu đồng|triệu|đồng\/cp|\(ước\)|MW))?$/i.test(
    t
  );
}

function isNumericHeader(header: string): boolean {
  const h = header.trim();
  return /^(20\d{2}|10T|CAGR|Δ|Chênh lệch|%|Tỷ trọng|Bình quân)/i.test(h);
}

export const EcosystemMatrixLayout: React.FC<InteractiveMediaProps> = ({
  slide,
  customImages,
}) => {
  const ctx = useCanvasEditor();
  const mat = slide.matrix;
  const slots = getSlideVisualImages(slide);
  if (!mat) return null;

  const updateVisualSlot = (patch: Partial<SlideImageSlot>) => {
    if (!ctx) return;
    const base = slide.visualImages && slide.visualImages.length > 0 ? slide.visualImages : slots;
    if (!base[0]) return;
    const next = base.map((item, i) => (i === 0 ? { ...item, ...patch } : item));
    ctx.onUpdateSlide({ ...slide, visualImages: next });
  };

  const table = mat.table;
  const rowCount = table.rows.length;
  const isCompact =
    Boolean(table.compact) || slide.layoutDensity === 'compact' || rowCount >= 8;
  const isUltraCompact = rowCount >= 11;

  // Determine numeric columns either explicitly or via header/data inspection
  const numericColSet = new Set<number>(
    table.numericCols ??
      table.headers
        .map((h, cIdx) => ({ h, cIdx }))
        .filter(({ h, cIdx }) => {
          if (cIdx === 0) return false;
          if (isNumericHeader(h)) return true;
          const samples = table.rows.map((r) => r[cIdx] ?? '').filter(Boolean);
          if (samples.length === 0) return false;
          const numCount = samples.filter(isLikelyNumericCell).length;
          return numCount >= Math.ceil(samples.length * 0.6);
        })
        .map(({ cIdx }) => cIdx)
  );
  const highlightRowSet = new Set<number>(table.highlightRows ?? []);

  return (
    <div className="h-full flex flex-col justify-between gap-3 min-h-0">
      <div className="flex items-start justify-between gap-6 stagger-1 shrink-0">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 mb-0.5">
            <span className="h-[1.5px] w-5 bg-[#D9A441] shrink-0" aria-hidden="true" />
            <EditableText
              as="p"
              styleKey="kicker"
              value={slide.kicker}
              onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
              className="text-[11px] lg:text-xs font-semibold uppercase tracking-[0.14em] text-[#C8102E]"
            />
          </div>
          <EditableText
            as="h2"
            styleKey="title"
            value={slide.title}
            onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
            className="font-display font-bold text-2xl lg:text-[31px] leading-[1.15] text-[#241D1E]"
          />
          {slide.subtitle && (
            <EditableText
              as="p"
              styleKey="subtitle"
              value={slide.subtitle}
              onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
              className="mt-1 text-sm lg:text-[15px] text-[#71676A] leading-snug"
            />
          )}
        </div>
        {slots[0] && (
          <div className="hidden xl:block w-[200px] h-[82px] shrink-0">
            <EditableImageFrame
              imageKey={slots[0].imageKey}
              customUrl={
                slots[0].customUrl !== undefined
                  ? slots[0].customUrl
                  : customImages[slots[0].imageKey]
              }
              caption=""
              fit={slots[0].fit}
              compact
              onReplaceImage={(_, url) => updateVisualSlot({ customUrl: url })}
              onResetImage={() => updateVisualSlot({ customUrl: '' })}
              onChangeFit={(fit) => updateVisualSlot({ fit })}
              onChangeAssetKey={(imageKey) =>
                updateVisualSlot({ imageKey, customUrl: '' })
              }
              onRemoveSlot={
                ctx?.isEditMode
                  ? () => ctx.onUpdateSlide({ ...slide, hideMediaStrip: true, visualImages: [] })
                  : undefined
              }
            />
          </div>
        )}
      </div>

      {/* Editorial Data Table Box (#C8102E header, hairline cream borders, tabular-nums) */}
      <DraggableResizableBox
        blockId="matrix-table"
        label="Bảng số liệu"
        className="stagger-2 flex-1 min-h-0 flex flex-col justify-center"
      >
        <div className="rounded-xl bg-white border border-[#E9E2E3] shadow-[0_8px_24px_-18px_rgba(35,25,23,0.12)] overflow-hidden flex flex-col max-h-full">
          <div className="overflow-x-auto overflow-y-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#C8102E] text-white">
                  {table.headers.map((header, hIdx) => {
                    const isNum = numericColSet.has(hIdx);
                    const isFocusCol = table.highlightCol === hIdx;
                    return (
                      <th
                        key={`${header}-${hIdx}`}
                        className={`${
                          isUltraCompact
                            ? 'px-3 py-1.5 text-xs'
                            : isCompact
                              ? 'px-3.5 py-2 text-xs lg:text-[13px]'
                              : rowCount <= 4
                                ? 'px-5 py-3.5 text-xs lg:text-[14px]'
                                : 'px-4 py-2.5 text-xs lg:text-sm'
                        } font-bold tracking-wide whitespace-nowrap ${
                          isNum ? 'text-right font-mono tabular-nums' : 'text-left'
                        } ${
                          isFocusCol
                            ? 'bg-[#680B18] text-white border-b-2 border-b-[#D9A441]'
                            : 'border-b border-b-[#D9A441]/45'
                        }`}
                      >
                        <EditableText
                          as="span"
                          styleKey={`mat-h-${hIdx}`}
                          value={header}
                          onCommit={(val) => {
                            const headers = table.headers.map((h, i) => (i === hIdx ? val : h));
                            ctx?.onUpdateSlide({
                              ...slide,
                              matrix: { ...mat, table: { ...table, headers } },
                            });
                          }}
                        />
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody
                className={`divide-y divide-[#E9E2E3]/85 ${
                  isUltraCompact
                    ? 'text-[11.5px] lg:text-[12.5px]'
                    : isCompact
                      ? 'text-[12.5px] lg:text-[13.5px]'
                      : 'text-[13.5px] lg:text-[14.5px]'
                }`}
              >
                {table.rows.map((row, rowIdx) => {
                  const isHighlightRow = highlightRowSet.has(rowIdx);
                  return (
                    <tr
                      key={`${row[0]}-${rowIdx}`}
                      className={
                        isHighlightRow
                          ? 'bg-[#C8102E]/[0.07] font-bold'
                          : rowIdx % 2 === 0
                            ? 'bg-white hover:bg-[#F8F7F7]'
                            : 'bg-[#F8F7F7] hover:bg-[#F8F7F7]/60'
                      }
                    >
                      {row.map((cell, colIdx) => {
                        const isNum = numericColSet.has(colIdx);
                        const isFocusCol = table.highlightCol === colIdx;
                        const isNeg = isNum && /^[-−]/.test(cell.trim());
                        const isPos = isNum && /^\+/.test(cell.trim());

                        return (
                          <td
                            key={`${rowIdx}-${colIdx}`}
                            className={`${
                              isUltraCompact
                                ? 'px-3 py-1'
                                : isCompact
                                  ? 'px-3.5 py-1.5'
                                  : 'px-4 py-2'
                            } align-middle leading-snug ${
                              colIdx === 0
                                ? isHighlightRow
                                  ? 'font-bold text-[#241D1E]'
                                  : 'font-semibold text-[#241D1E]'
                                : isNum
                                  ? 'text-right font-mono tabular-nums whitespace-nowrap'
                                  : 'text-[#71676A]'
                            } ${
                              isFocusCol
                                ? isHighlightRow
                                  ? 'bg-[#C8102E]/[0.12] text-[#C8102E] font-extrabold'
                                  : 'bg-[#C8102E]/[0.05] text-[#C8102E] font-bold'
                                : isNeg
                                  ? 'text-[#C8102E] font-semibold'
                                  : isPos
                                    ? 'text-[#15803D] font-semibold'
                                    : ''
                            }`}
                          >
                            <EditableText
                              as="span"
                              styleKey={`mat-c-${rowIdx}-${colIdx}`}
                              value={cell}
                              onCommit={(val) => {
                                const rows = table.rows.map((r, rI) =>
                                  rI === rowIdx
                                    ? r.map((c, cI) => (cI === colIdx ? val : c))
                                    : r
                                );
                                ctx?.onUpdateSlide({
                                  ...slide,
                                  matrix: { ...mat, table: { ...table, rows } },
                                });
                              }}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {table.footnote && (
            <div className="px-4 py-1.5 bg-[#F8F7F7] border-t border-[#E9E2E3] text-[11px] text-[#71676A] leading-snug">
              {table.footnote}
            </div>
          )}
        </div>
      </DraggableResizableBox>

      {/* Editorial Insight Callout Strip */}
      {mat.summaryPoints.length > 0 && (
        <div
          className={`grid grid-cols-1 gap-3 stagger-3 shrink-0 ${
            mat.summaryPoints.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
          }`}
        >
          {mat.summaryPoints.map((point, idx) => (
            <div
              key={`${idx}-${point.slice(0, 20)}`}
              className={`rounded-xl border shadow-xs px-3.5 py-2.5 text-[13px] lg:text-[13.5px] text-[#71676A] leading-snug tabular-nums ${
                SUMMARY_CALLOUT_STYLES[idx % SUMMARY_CALLOUT_STYLES.length]
              }`}
            >
              <span className="font-display italic font-bold text-[#C8102E] mr-1.5">0{idx + 1}.</span>
              <EditableText
                as="span"
                styleKey={`mat-sum-${idx}`}
                value={point}
                onCommit={(val) => {
                  const summaryPoints = mat.summaryPoints.map((p, i) => (i === idx ? val : p));
                  ctx?.onUpdateSlide({ ...slide, matrix: { ...mat, summaryPoints } });
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AudienceQuizLayout: React.FC<{ slide: SlideData }> = ({ slide }) => {
  const ctx = useCanvasEditor();
  const quiz = slide.quiz;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  if (!quiz) return null;

  const isAnswered = selectedId !== null;
  const selectedOption = quiz.options.find((o) => o.id === selectedId);
  const totalVotes =
    quiz.options.reduce((sum, o) => sum + o.simulatedVotes, 0) + (isAnswered ? 1 : 0);

  return (
    <div className="min-h-full flex flex-col justify-start gap-4 pb-2">
      <div className="flex flex-wrap items-start justify-between gap-4 stagger-1">
        <div className="max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C8102E] mb-1 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#D9A441]" />
            <span>{slide.kicker}</span>
          </p>
          <EditableText
            as="h2"
            styleKey="title"
            value={slide.title}
            onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
            className="font-display font-bold text-2xl lg:text-[34px] leading-[1.18] text-[#241D1E]"
          />
        </div>

        {isAnswered && (
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F8F7F7] hover:bg-[#F8F7F7] border border-[#E9E2E3] text-[#C8102E] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Làm lại câu hỏi
          </button>
        )}
      </div>

      {/* Question Prompt */}
      <div className="rounded-xl bg-[#C8102E] border-t-2 border-t-[#D9A441] text-white px-6 py-5 stagger-2">
        <EditableText
          as="p"
          styleKey="quiz-prompt"
          value={quiz.prompt}
          onCommit={(prompt) => ctx?.onUpdateSlide({ ...slide, quiz: { ...quiz, prompt } })}
          className="font-display font-bold text-lg lg:text-[22px] leading-snug"
        />
        <p className="mt-1.5 text-sm text-white/80">{quiz.context}</p>
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 stagger-3">
        {quiz.options.map((opt) => {
          const isSelected = selectedId === opt.id;
          const votes = opt.simulatedVotes + (isSelected ? 1 : 0);
          const pct = Math.round((votes / totalVotes) * 100);

          let borderClass = 'border-[#E9E2E3] hover:border-[#C8102E] bg-white shadow-xs';
          if (isAnswered) {
            if (opt.isCorrect) {
              borderClass = 'border-[#15803D] bg-[#15803D]/[0.07]';
            } else if (isSelected && !opt.isCorrect) {
              borderClass = 'border-[#C8102E] bg-[#C8102E]/[0.07]';
            } else {
              borderClass = 'border-[#E9E2E3] bg-[#F8F7F7]/70 opacity-75';
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedId(opt.id)}
              aria-pressed={isSelected}
              className={`text-left rounded-xl border-2 p-4 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${borderClass}`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold text-[16px] lg:text-[17px] text-[#241D1E] leading-snug">
                  {opt.label}
                </p>
                {isAnswered && opt.isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                )}
                {isAnswered && isSelected && !opt.isCorrect && (
                  <XCircle className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
                )}
              </div>

              <p className="mt-1 text-sm text-[#71676A] leading-snug">{opt.detail}</p>

              {isAnswered && (
                <div className="mt-2.5">
                  <div className="flex items-center justify-between text-xs font-mono font-semibold text-[#71676A] tabular-nums mb-1">
                    <span>Tỷ lệ bình chọn tham khảo</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E9E2E3] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        opt.isCorrect ? 'bg-[#15803D]' : 'bg-[#D9A441]/80'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation Banner */}
      {isAnswered && (
        <div
          className={`rounded-xl border px-5 py-3.5 text-[16px] leading-relaxed tabular-nums ${
            selectedOption?.isCorrect
              ? 'bg-[#15803D]/10 border-[#15803D]/40 text-[#241D1E]'
              : 'bg-[#D9A441]/12 border-[#D9A441]/40 text-[#241D1E]'
          }`}
        >
          <span className="font-bold mr-2">
            {selectedOption?.isCorrect ? 'Chính xác!' : 'Góc nhìn chuẩn xác:'}
          </span>
          {quiz.explanation}
        </div>
      )}
    </div>
  );
};
