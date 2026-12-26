import React from 'react';
import { Quote as QuoteIcon } from 'lucide-react';
import type { ImageAssetKey, SlideData, SlideImageSlot } from '../../types/presentation';
import { getSlideVisualImages } from '../../data/assets';
import { AnimatedNumber } from '../AnimatedNumber';
import {
  ACCENT_HEX,
  getExecutiveBoxChrome,
  TrendDeltaBadge,
} from '../BoxStyleHelpers';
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
  orange: 'text-[#A67622]',
  green: 'text-[#15803D]',
  navy: 'text-[#C8102E]',
};

const BULLET_ACCENTS: ('blue' | 'orange' | 'green')[] = ['blue', 'orange', 'green'];

interface MediaCapableProps {
  slide: SlideData;
  customImages: Partial<Record<ImageAssetKey, string>>;
  onReplaceImage: (key: ImageAssetKey, dataUrl: string) => void;
  onResetImage: (key: ImageAssetKey) => void;
}

function useVisualStripUpdater(slide: SlideData) {
  const ctx = useCanvasEditor();
  const slots = getSlideVisualImages(slide);

  const updateSlot = (idx: number, patch: Partial<SlideImageSlot>) => {
    if (!ctx) return;
    const base = slide.visualImages && slide.visualImages.length > 0 ? slide.visualImages : slots;
    const next = base.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    ctx.onUpdateSlide({ ...slide, visualImages: next });
  };

  const removeSlot = (idx: number) => {
    if (!ctx) return;
    const base = slide.visualImages && slide.visualImages.length > 0 ? slide.visualImages : slots;
    const next = base.filter((_, i) => i !== idx);
    ctx.onUpdateSlide({
      ...slide,
      visualImages: next,
      hideMediaStrip: next.length === 0 ? true : slide.hideMediaStrip,
    });
  };

  return { slots, updateSlot, removeSlot };
}

export const BigKpiLayout: React.FC<MediaCapableProps> = ({
  slide,
  customImages,
}) => {
  const ctx = useCanvasEditor();
  const kpis = slide.kpis ?? [];
  const brief = slide.executiveBrief;
  const { slots, updateSlot, removeSlot } = useVisualStripUpdater(slide);
  const hiddenSet = new Set(slide.hiddenElements ?? []);
  const visibleMediaSlots = brief
    ? []
    : slots
        .slice(0, 2)
        .map((slot, idx) => ({ slot, idx }))
        .filter(({ idx }) => !hiddenSet.has(`kpi-media-${idx}`));

  return (
    <div className={`h-full flex flex-col ${brief ? 'gap-2.5' : 'gap-3.5'} min-h-0`}>
      <div className={`stagger-1 shrink-0 ${brief ? 'pb-1.5' : 'pb-2.5'} border-b border-[#E9E2E3]`}>
        <div className="flex items-center gap-2 mb-0.5">
          <span className="w-5 h-[1.5px] bg-[#D9A441]" aria-hidden="true" />
          <EditableText
            as="p"
            styleKey="kicker"
            value={slide.kicker}
            onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
            className="text-[11px] lg:text-xs font-bold uppercase tracking-[0.11em] text-[#C8102E]"
          />
        </div>
        <EditableText
          as="h2"
          styleKey="title"
          value={slide.title}
          onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
          className={`font-display font-bold ${
            brief ? 'text-xl lg:text-[26px]' : 'text-2xl lg:text-[32px]'
          } leading-[1.15] text-[#241D1E]`}
        />
        {slide.subtitle && (
          <EditableText
            as="p"
            styleKey="subtitle"
            value={slide.subtitle}
            onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
            className={`mt-0.5 ${brief ? 'text-xs lg:text-[13px]' : 'text-sm lg:text-[15px]'} text-[#71676A] max-w-4xl leading-snug`}
          />
        )}
      </div>

      {/* 4 Editorial KPI Cards */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 ${
          brief ? 'gap-2.5 shrink-0' : 'gap-3.5 flex-1 min-h-0'
        } stagger-2 ${!brief && visibleMediaSlots.length === 0 ? 'max-h-[420px] mt-1' : ''}`}
      >
        {kpis.map((kpi, idx) => {
          const chrome = getExecutiveBoxChrome(slide.boxStyle, kpi.accent, 'kpi-highlight');
          const iconKey = pickSemanticIconForText(`${kpi.label} ${kpi.detail}`);
          return (
            <DraggableResizableBox
              key={`${kpi.label}-${idx}`}
              blockId={`kpi-${idx}`}
              label={`Thẻ KPI ${idx + 1}`}
              className="h-full min-h-0"
            >
              <div
                className={`h-full overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${chrome.containerClass}`}
              >
                {chrome.showTopBar && (
                  <div
                    className={`h-[2px] w-full kpi-bar-fill shrink-0 ${ACCENT_TOP_BAR[kpi.accent]}`}
                    style={{ animationDelay: `${idx * 90}ms` }}
                  />
                )}
                <div
                  className={`${
                    brief ? 'p-3' : 'p-4'
                  } flex flex-col flex-1 justify-between min-h-0`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <EditableText
                        as="p"
                        styleKey={`kpi-label-${idx}`}
                        value={kpi.label}
                        onCommit={(label) => {
                          const nextKpis = kpis.map((k, i) => (i === idx ? { ...k, label } : k));
                          ctx?.onUpdateSlide({ ...slide, kpis: nextKpis });
                        }}
                        className={`${brief ? 'text-[11px]' : 'text-xs'} font-semibold text-[#71676A] leading-snug`}
                      />
                      <span
                        className={`${
                          brief ? 'w-6 h-6' : 'w-7 h-7'
                        } rounded-lg flex items-center justify-center shrink-0 ${chrome.iconBadgeClass}`}
                      >
                        <ExecutiveIcon
                          iconKey={iconKey}
                          color={ACCENT_HEX[kpi.accent]}
                          size={brief ? 13 : 15}
                        />
                      </span>
                    </div>
                    <div
                      className={`${
                        brief
                          ? 'mt-1 font-display font-bold text-xl xl:text-[22px]'
                          : 'mt-2 font-display font-bold text-2xl xl:text-[28px]'
                      } leading-tight tracking-tight tabular-nums ${ACCENT_TEXT[kpi.accent]}`}
                    >
                      {ctx?.isEditMode ? (
                        <EditableText
                          as="span"
                          styleKey={`kpi-val-${idx}`}
                          value={kpi.value}
                          onCommit={(value) => {
                            const nextKpis = kpis.map((k, i) => (i === idx ? { ...k, value } : k));
                            ctx?.onUpdateSlide({ ...slide, kpis: nextKpis });
                          }}
                        />
                      ) : (
                        <AnimatedNumber value={kpi.value} delayMs={idx * 90} />
                      )}
                    </div>
                    {kpi.delta && (
                      <div className={brief ? 'mt-1' : 'mt-2'}>
                        {ctx?.isEditMode ? (
                          <TrendDeltaBadge text={kpi.delta}>
                            <EditableText
                              as="span"
                              styleKey={`kpi-delta-${idx}`}
                              value={kpi.delta}
                              onCommit={(delta) => {
                                const nextKpis = kpis.map((k, i) =>
                                  i === idx ? { ...k, delta } : k
                                );
                                ctx?.onUpdateSlide({ ...slide, kpis: nextKpis });
                              }}
                            />
                          </TrendDeltaBadge>
                        ) : (
                          <TrendDeltaBadge text={kpi.delta}>
                            <AnimatedNumber
                              value={kpi.delta}
                              delayMs={idx * 90 + 120}
                              durationMs={520}
                            />
                          </TrendDeltaBadge>
                        )}
                      </div>
                    )}
                  </div>
                  <EditableText
                    as="p"
                    styleKey={`kpi-detail-${idx}`}
                    value={kpi.detail}
                    onCommit={(detail) => {
                      const nextKpis = kpis.map((k, i) => (i === idx ? { ...k, detail } : k));
                      ctx?.onUpdateSlide({ ...slide, kpis: nextKpis });
                    }}
                    className={`${
                      brief
                        ? 'mt-1.5 pt-1.5 text-[11.5px] leading-snug'
                        : 'mt-3 pt-2.5 text-[13.5px] lg:text-[14px] leading-relaxed'
                    } border-t border-[#E9E2E3] text-[#71676A]`}
                  />
                </div>
              </div>
            </DraggableResizableBox>
          );
        })}
      </div>

      {/* Executive Decisions + 2-Way Method + 4-Chapter Horizontal Structure (Slide 2) */}
      {brief && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-3 stagger-3">
          {/* 3 Core Decisions & 2-Way Comparison Method */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
            <DraggableResizableBox
              blockId="brief-decisions"
              label="3 quyết định quản trị"
              className="lg:col-span-8 h-full min-h-0"
            >
              <div className="h-full rounded-xl bg-white border border-[#E9E2E3] border-t-2 border-t-[#C8102E] px-4 py-3 flex flex-col justify-between gap-2 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.11em] text-[#C8102E]">
                    3 Quyết định quản trị cốt lõi
                  </p>
                  <span className="text-[10.5px] font-mono text-[#71676A]">
                    Trọng tâm nghiên cứu KIDO
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
                  {brief.decisions.map((decision, idx) => (
                    <div
                      key={`dec-${idx}`}
                      className="rounded-lg bg-[#FDFBF8] border border-[#E9E2E3] px-3 py-2.5 flex flex-col justify-center gap-1"
                    >
                      <span className="font-display italic font-bold text-base text-[#D9A441] leading-none">
                        0{idx + 1}.
                      </span>
                      <EditableText
                        as="p"
                        styleKey={`brief-dec-${idx}`}
                        value={decision}
                        onCommit={(val) => {
                          const decisions = brief.decisions.map((d, i) => (i === idx ? val : d));
                          ctx?.onUpdateSlide({
                            ...slide,
                            executiveBrief: { ...brief, decisions },
                          });
                        }}
                        className="text-[12.5px] text-[#241D1E] font-medium leading-snug"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </DraggableResizableBox>

            <DraggableResizableBox
              blockId="brief-method"
              label="Phương pháp đối chiếu 2 chiều"
              className="lg:col-span-4 h-full min-h-0"
            >
              <div className="h-full rounded-xl bg-[#8B1122] border-t-2 border-t-[#D9A441] text-white px-4 py-3.5 flex flex-col justify-center shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-[0.11em] text-[#F3D28B]">
                  Phương pháp đối chiếu 2 chiều
                </p>
                <EditableText
                  as="p"
                  styleKey="brief-method-note"
                  value={brief.methodNote}
                  onCommit={(methodNote) =>
                    ctx?.onUpdateSlide({
                      ...slide,
                      executiveBrief: { ...brief, methodNote },
                    })
                  }
                  className="mt-2 text-[13px] text-white/95 leading-relaxed"
                />
              </div>
            </DraggableResizableBox>
          </div>

          {/* 4 Horizontal Research Chapter Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
            {brief.chapters.map((ch, idx) => (
              <DraggableResizableBox
                key={`${ch.index}-${idx}`}
                blockId={`brief-ch-${idx}`}
                label={`Thẻ ${ch.index}`}
              >
                <div className="h-full rounded-xl bg-white border border-[#E9E2E3] overflow-hidden shadow-xs flex flex-col">
                  <div className={`h-[2.5px] w-full ${ACCENT_TOP_BAR[ch.accent]}`} />
                  <div className="px-3.5 py-2.5 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10.5px] font-bold uppercase tracking-[0.09em] ${ACCENT_TEXT[ch.accent]}`}
                      >
                        {ch.index}
                      </span>
                      <span className="font-display italic text-xs font-bold text-[#D9A441]">
                        0{idx + 1}
                      </span>
                    </div>
                    <EditableText
                      as="p"
                      styleKey={`brief-ch-t-${idx}`}
                      value={ch.title}
                      onCommit={(title) => {
                        const chapters = brief.chapters.map((c, i) =>
                          i === idx ? { ...c, title } : c
                        );
                        ctx?.onUpdateSlide({
                          ...slide,
                          executiveBrief: { ...brief, chapters },
                        });
                      }}
                      className="mt-1 font-display font-bold text-[13.5px] text-[#241D1E] leading-snug"
                    />
                    <EditableText
                      as="p"
                      styleKey={`brief-ch-s-${idx}`}
                      value={ch.scope}
                      onCommit={(scope) => {
                        const chapters = brief.chapters.map((c, i) =>
                          i === idx ? { ...c, scope } : c
                        );
                        ctx?.onUpdateSlide({
                          ...slide,
                          executiveBrief: { ...brief, chapters },
                        });
                      }}
                      className="mt-1 text-[11.5px] text-[#71676A] leading-snug"
                    />
                  </div>
                </div>
              </DraggableResizableBox>
            ))}
          </div>
        </div>
      )}

      {/* Curated KIDO Visual Photo Strip */}
      {visibleMediaSlots.length > 0 && (
        <div
          className={`grid grid-cols-1 ${
            visibleMediaSlots.length === 1 ? 'md:grid-cols-1' : 'md:grid-cols-2'
          } gap-3.5 h-[142px] lg:h-[164px] shrink-0 stagger-3`}
        >
          {visibleMediaSlots.map(({ slot, idx }) => (
            <DraggableResizableBox
              key={slot.id}
              blockId={`kpi-media-${idx}`}
              label={`Ảnh minh họa ${idx + 1}`}
              className="h-full min-h-0"
            >
              <EditableImageFrame
                imageKey={slot.imageKey}
                customUrl={slot.customUrl !== undefined ? slot.customUrl : customImages[slot.imageKey]}
                caption={slot.caption}
                fit={slot.fit}
                compact
                onReplaceImage={(_, url) => updateSlot(idx, { customUrl: url })}
                onResetImage={() => updateSlot(idx, { customUrl: '' })}
                onChangeFit={(fit) => updateSlot(idx, { fit })}
                onChangeAssetKey={(imageKey) =>
                  updateSlot(idx, { imageKey, customUrl: '' })
                }
                onRemoveSlot={ctx?.isEditMode ? () => removeSlot(idx) : undefined}
              />
            </DraggableResizableBox>
          ))}
        </div>
      )}
    </div>
  );
};

export const SplitImageLayout: React.FC<MediaCapableProps> = ({
  slide,
  customImages,
}) => {
  const ctx = useCanvasEditor();
  const media = slide.splitMedia;
  if (!media) return null;

  const isImageLeft = media.imagePosition === 'left';

  const imageBlock = (
    <DraggableResizableBox
      blockId="split-image-box"
      label="Khung hình ảnh"
      className="lg:col-span-5 h-full stagger-2"
    >
      <div className="h-full rounded-t-[28px] rounded-b-xl overflow-hidden border border-[#E9E2E3] bg-white p-1.5 shadow-[0_6px_22px_-12px_rgba(35,25,23,0.16)]">
        <EditableImageFrame
          imageKey={media.imageKey}
          customUrl={
            media.customImageUrl !== undefined ? media.customImageUrl : customImages[media.imageKey]
          }
          caption={media.imageCaption}
          fit={media.imageFit ?? 'cover'}
          onReplaceImage={(_, url) => {
            ctx?.onUpdateSlide({
              ...slide,
              splitMedia: { ...media, customImageUrl: url },
            });
          }}
          onResetImage={() => {
            ctx?.onUpdateSlide({
              ...slide,
              splitMedia: { ...media, customImageUrl: '' },
            });
          }}
          onChangeFit={(imageFit) =>
            ctx?.onUpdateSlide({ ...slide, splitMedia: { ...media, imageFit } })
          }
          onChangeAssetKey={(imageKey) =>
            ctx?.onUpdateSlide({
              ...slide,
              splitMedia: { ...media, imageKey, customImageUrl: '' },
            })
          }
        />
      </div>
    </DraggableResizableBox>
  );

  const textBlock = (
    <div className="lg:col-span-7 flex flex-col justify-between gap-2.5 min-h-0 stagger-1">
      <div className="shrink-0 pb-2 border-b border-[#E9E2E3]">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="w-5 h-[1.5px] bg-[#D9A441]" aria-hidden="true" />
          <EditableText
            as="p"
            styleKey="kicker"
            value={slide.kicker}
            onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
            className="text-[11px] lg:text-xs font-bold uppercase tracking-[0.1em] text-[#C8102E]"
          />
        </div>
        <EditableText
          as="h2"
          styleKey="title"
          value={slide.title}
          onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
          className="font-display font-bold text-2xl lg:text-[30px] leading-[1.16] text-[#241D1E]"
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

      <div className="space-y-2.5 my-auto min-h-0">
        {media.bullets.map((item, idx) => {
          const accent = BULLET_ACCENTS[idx % BULLET_ACCENTS.length];
          const chrome = getExecutiveBoxChrome(slide.boxStyle, accent, 'structured-card');
          const iconKey = pickSemanticIconForText(`${item.heading} ${item.text}`);
          return (
            <DraggableResizableBox
              key={`${item.heading}-${idx}`}
              blockId={`split-bullet-${idx}`}
              label={`Thẻ ý chính 0${idx + 1}`}
            >
              <div
                className={`overflow-hidden transition-all duration-200 hover:border-[#D9A441]/70 ${chrome.containerClass}`}
              >
                <div
                  className={`px-4 pt-2.5 pb-1.5 flex items-center justify-between gap-2.5 ${chrome.headerBgClass}`}
                >
                  <h3 className="font-display font-bold text-[15.5px] lg:text-[16.5px] text-[#241D1E] flex items-baseline gap-2.5">
                    <span className="font-display italic text-sm lg:text-[15px] font-bold text-[#D9A441] tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <EditableText
                      as="span"
                      styleKey={`bullet-h-${idx}`}
                      value={item.heading}
                      onCommit={(heading) => {
                        const bullets = media.bullets.map((b, i) =>
                          i === idx ? { ...b, heading } : b
                        );
                        ctx?.onUpdateSlide({ ...slide, splitMedia: { ...media, bullets } });
                      }}
                    />
                  </h3>
                  <span
                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${chrome.iconBadgeClass}`}
                  >
                    <ExecutiveIcon iconKey={iconKey} color={ACCENT_HEX[accent]} size={14} />
                  </span>
                </div>
                <div className="px-4 pb-2.5 pt-1.5">
                  <EditableText
                    as="p"
                    styleKey={`bullet-t-${idx}`}
                    value={item.text}
                    onCommit={(text) => {
                      const bullets = media.bullets.map((b, i) =>
                        i === idx ? { ...b, text } : b
                      );
                      ctx?.onUpdateSlide({ ...slide, splitMedia: { ...media, bullets } });
                    }}
                    className="text-[13.5px] lg:text-[14px] text-[#71676A] leading-snug tabular-nums"
                  />
                </div>
              </div>
            </DraggableResizableBox>
          );
        })}
      </div>

      {media.callout && (
        <DraggableResizableBox blockId="split-callout" label="Thanh điểm nhấn" className="shrink-0">
          <div className="rounded-xl bg-[#C8102E] border-t-2 border-t-[#D9A441] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-6 h-6 rounded-md bg-white/10 border border-[#D9A441]/40 flex items-center justify-center shrink-0">
                <ExecutiveIcon
                  iconKey={pickSemanticIconForText(media.callout.label)}
                  color="#E8C680"
                  size={15}
                />
              </span>
              <EditableText
                as="span"
                styleKey="callout-label"
                value={media.callout.label}
                onCommit={(label) =>
                  ctx?.onUpdateSlide({
                    ...slide,
                    splitMedia: { ...media, callout: { ...media.callout!, label } },
                  })
                }
                className="text-xs lg:text-sm font-medium text-white/95"
              />
            </div>
            <span className="font-mono font-bold text-base lg:text-lg text-[#E8C680] tabular-nums">
              {ctx?.isEditMode ? (
                <EditableText
                  as="span"
                  styleKey="callout-value"
                  value={media.callout.value}
                  onCommit={(value) =>
                    ctx?.onUpdateSlide({
                      ...slide,
                      splitMedia: { ...media, callout: { ...media.callout!, value } },
                    })
                  }
                />
              ) : (
                <AnimatedNumber value={media.callout.value} delayMs={150} />
              )}
            </span>
          </div>
        </DraggableResizableBox>
      )}
    </div>
  );

  return (
    <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
      {isImageLeft ? (
        <>
          {imageBlock}
          {textBlock}
        </>
      ) : (
        <>
          {textBlock}
          {imageBlock}
        </>
      )}
    </div>
  );
};

export const ProcessTimelineLayout: React.FC<MediaCapableProps> = ({
  slide,
  customImages,
}) => {
  const ctx = useCanvasEditor();
  const tl = slide.timeline;
  const { slots, updateSlot, removeSlot } = useVisualStripUpdater(slide);
  if (!tl) return null;

  return (
    <div className="min-h-full lg:h-full flex flex-col gap-3.5 min-h-0">
      {/* Crisp Editorial Magazine Masthead */}
      <div className="stagger-1 shrink-0 pb-2.5 border-b border-[#E9E2E3]">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-5 h-[1.5px] bg-[#D9A441]" aria-hidden="true" />
          <EditableText
            as="p"
            styleKey="kicker"
            value={slide.kicker}
            onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
            className="text-[11px] lg:text-xs font-bold uppercase tracking-[0.11em] text-[#C8102E]"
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
            className="mt-1 text-sm lg:text-[15px] text-[#71676A] max-w-4xl leading-snug"
          />
        )}
      </div>

      {/* Balanced Magazine Editorial Grid — well-proportioned cards with zero hollow stretching */}
      <div
        className={`${
          tl.teamList ? 'my-auto py-2' : 'flex-1 min-h-0'
        } grid grid-cols-1 gap-3.5 stagger-2 ${
          tl.steps.length === 5 ? 'md:grid-cols-5' : 'md:grid-cols-4'
        }`}
      >
        {tl.steps.map((step, idx) => {
          const chrome = getExecutiveBoxChrome(slide.boxStyle, step.accent, 'structured-card');
          const hasForms = Boolean(tl.formsSummary && tl.formsSummary.length > 0);
          return (
            <DraggableResizableBox
              key={`${step.marker}-${idx}`}
              blockId={`timeline-${idx}`}
              label={`Mốc tiến trình ${idx + 1}`}
              className="h-full min-h-0"
            >
              <div
                className={`h-full ${
                  tl.teamList ? 'min-h-[250px] lg:min-h-[285px]' : ''
                } overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${chrome.containerClass}`}
              >
                {chrome.showTopBar && (
                  <div
                    className={`h-[2px] w-full kpi-bar-fill shrink-0 ${ACCENT_TOP_BAR[step.accent]}`}
                    style={{ animationDelay: `${idx * 85}ms` }}
                  />
                )}
                <div
                  className={`${
                    hasForms ? 'px-3.5 pt-3 pb-2' : 'px-4 pt-4 pb-2.5'
                  } flex items-baseline justify-between gap-2 ${chrome.headerBgClass}`}
                >
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`font-display italic font-bold ${
                        hasForms ? 'text-xl lg:text-2xl' : 'text-2xl lg:text-[28px]'
                      } leading-none text-[#D9A441] tabular-nums`}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className={`text-[10.5px] font-bold uppercase tracking-[0.07em] ${ACCENT_TEXT[step.accent]}`}
                    >
                      {step.marker}
                    </span>
                  </div>
                  {step.metric ? (
                    <span className="text-[10px] font-semibold text-[#71676A] bg-[#F8F7F7] border border-[#E9E2E3] px-2 py-0.5 rounded-md tabular-nums shrink-0">
                      <AnimatedNumber
                        value={step.metric}
                        delayMs={idx * 85 + 100}
                        durationMs={540}
                      />
                    </span>
                  ) : (
                    <ExecutiveIcon
                      iconKey={pickSemanticIconForText(`${step.title} ${step.subtitle}`)}
                      color={ACCENT_HEX[step.accent]}
                      size={16}
                    />
                  )}
                </div>
                <div
                  className={`${
                    hasForms ? 'p-3.5 pt-2' : 'p-4 pt-3'
                  } flex flex-col flex-1 justify-between`}
                >
                  <div>
                    <EditableText
                      as="h3"
                      styleKey={`tl-title-${idx}`}
                      value={step.title}
                      onCommit={(title) => {
                        const steps = tl.steps.map((s, i) => (i === idx ? { ...s, title } : s));
                        ctx?.onUpdateSlide({ ...slide, timeline: { ...tl, steps } });
                      }}
                      className={`font-display font-bold ${
                        hasForms ? 'text-[15.5px] lg:text-[17px]' : 'text-[17px] lg:text-[19px]'
                      } text-[#241D1E] leading-snug`}
                    />
                    <div
                      className={`${hasForms ? 'my-2' : 'my-3'} h-px w-10 bg-[#D9A441]/65`}
                      aria-hidden="true"
                    />
                    <EditableText
                      as="p"
                      styleKey={`tl-sub-${idx}`}
                      value={step.subtitle}
                      onCommit={(subtitle) => {
                        const steps = tl.steps.map((s, i) =>
                          i === idx ? { ...s, subtitle } : s
                        );
                        ctx?.onUpdateSlide({ ...slide, timeline: { ...tl, steps } });
                      }}
                      className={`${
                        hasForms ? 'text-[12.5px] lg:text-[13.5px] leading-snug' : 'text-[14px] lg:text-[15px] leading-relaxed'
                      } text-[#71676A] tabular-nums`}
                    />
                  </div>
                  <div
                    className={`${
                      hasForms ? 'pt-2 mt-2.5' : 'pt-3 mt-4'
                    } border-t border-[#E9E2E3]/80 flex items-center justify-between text-[10px] font-mono text-[#71676A]/80`}
                  >
                    <span>GIAI ĐOẠN 0{idx + 1}</span>
                    <span className="text-[#D9A441]">PDCA · 90 NGÀY</span>
                  </div>
                </div>
              </div>
            </DraggableResizableBox>
          );
        })}
      </div>

      {/* Team Roster OR Operational Verification Forms OR Editorial Insight Footer */}
      {tl.teamList ? (
        <div className="rounded-xl bg-white border border-[#E9E2E3] shadow-xs px-5 py-4 stagger-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-[#E9E2E3]">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C8102E]">
              Danh sách {tl.teamList.length} thành viên Nhóm 6 thực hiện
            </p>
            <p className="text-[11.5px] text-[#71676A]">
              {ctx?.isEditMode
                ? 'Nhấp để chỉnh sửa hoặc chèn bảng danh sách nhóm trực tiếp'
                : 'Khoa Quản trị Kinh doanh · Trường Đại học Văn Lang'}
            </p>
          </div>
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              tl.teamList.length === 6 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
            } gap-x-4 gap-y-2.5 text-sm`}
          >
            {tl.teamList.map((member, i) => (
              <div
                key={`${member.name}-${i}`}
                className="flex items-center justify-between gap-2 rounded-lg bg-[#F8F7F7] border border-[#E9E2E3] px-3.5 py-2.5"
              >
                <span className="font-semibold text-[#241D1E] truncate text-[13px]">
                  <span className="font-display italic text-[#D9A441] mr-1.5">0{i + 1}.</span>
                  {member.name}
                </span>
                <span className="font-mono text-[11px] text-[#71676A] tabular-nums shrink-0">
                  {member.role || member.mssv}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : tl.formsSummary && tl.formsSummary.length > 0 ? (
        <div className="flex flex-col gap-2.5 stagger-3 shrink-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {tl.formsSummary.map((form, fIdx) => {
              const chrome = getExecutiveBoxChrome(slide.boxStyle, form.accent, 'insight-callout');
              const iconKey = pickSemanticIconForText(`${form.title} ${form.text}`);
              return (
                <DraggableResizableBox
                  key={`${form.title}-${fIdx}`}
                  blockId={`tl-form-${fIdx}`}
                  label={`Biểu mẫu vận hành ${fIdx + 1}`}
                >
                  <div className={`h-full overflow-hidden flex flex-col ${chrome.containerClass}`}>
                    {chrome.showTopBar && (
                      <div className={`h-[2.5px] w-full shrink-0 ${ACCENT_TOP_BAR[form.accent]}`} />
                    )}
                    <div className="px-4 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${chrome.iconBadgeClass}`}
                          >
                            <ExecutiveIcon
                              iconKey={iconKey}
                              color={ACCENT_HEX[form.accent]}
                              size={14}
                            />
                          </span>
                          <EditableText
                            as="h3"
                            styleKey={`tl-form-t-${fIdx}`}
                            value={form.title}
                            onCommit={(title) => {
                              const formsSummary = tl.formsSummary!.map((f, i) =>
                                i === fIdx ? { ...f, title } : f
                              );
                              ctx?.onUpdateSlide({ ...slide, timeline: { ...tl, formsSummary } });
                            }}
                            className="font-display font-bold text-[13.5px] lg:text-[14.5px] text-[#241D1E] leading-snug"
                          />
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full bg-[#FDFBF8] border border-[#E9E2E3] font-mono text-[10px] font-bold shrink-0 ${ACCENT_TEXT[form.accent]}`}
                        >
                          {form.badge}
                        </span>
                      </div>
                      <EditableText
                        as="p"
                        styleKey={`tl-form-txt-${fIdx}`}
                        value={form.text}
                        onCommit={(text) => {
                          const formsSummary = tl.formsSummary!.map((f, i) =>
                            i === fIdx ? { ...f, text } : f
                          );
                          ctx?.onUpdateSlide({ ...slide, timeline: { ...tl, formsSummary } });
                        }}
                        className="mt-1.5 text-[12px] lg:text-[12.5px] text-[#71676A] leading-snug tabular-nums"
                      />
                    </div>
                  </div>
                </DraggableResizableBox>
              );
            })}
          </div>
          {tl.footerNote && (
            <div className="rounded-xl bg-[#8B1122] border-t-2 border-t-[#D9A441] text-white px-4 py-2 text-[12px] lg:text-[12.5px] leading-snug flex items-center gap-2.5 shadow-xs">
              <ExecutiveIcon iconKey="shield-check" color="#F3D28B" size={15} />
              <EditableText
                as="span"
                styleKey="tl-footer"
                value={tl.footerNote}
                onCommit={(footerNote) =>
                  ctx?.onUpdateSlide({ ...slide, timeline: { ...tl, footerNote } })
                }
              />
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch stagger-3 shrink-0">
          {slots.length > 0 && (
            <div
              className={`${
                tl.footerNote ? 'lg:col-span-5' : 'lg:col-span-12'
              } grid grid-cols-2 gap-3 h-[112px]`}
            >
              {slots.slice(0, 2).map((slot, idx) => (
                <EditableImageFrame
                  key={slot.id}
                  imageKey={slot.imageKey}
                  customUrl={slot.customUrl !== undefined ? slot.customUrl : customImages[slot.imageKey]}
                  caption={slot.caption}
                  fit={slot.fit}
                  compact
                  onReplaceImage={(_, url) => updateSlot(idx, { customUrl: url })}
                  onResetImage={() => updateSlot(idx, { customUrl: '' })}
                  onChangeFit={(fit) => updateSlot(idx, { fit })}
                  onChangeAssetKey={(imageKey) =>
                    updateSlot(idx, { imageKey, customUrl: '' })
                  }
                  onRemoveSlot={ctx?.isEditMode ? () => removeSlot(idx) : undefined}
                />
              ))}
            </div>
          )}
          {tl.footerNote && (
            <div
              className={`${
                slots.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
              } rounded-xl bg-white border border-[#E9E2E3] border-t-2 border-t-[#C8102E] shadow-xs px-5 py-3.5 text-[14px] lg:text-[14.5px] text-[#241D1E] leading-relaxed tabular-nums flex items-center gap-3`}
            >
              <span className="w-8 h-8 rounded-lg bg-[#F8F7F7] border border-[#E9E2E3] flex items-center justify-center shrink-0">
                <ExecutiveIcon
                  iconKey={pickSemanticIconForText(tl.footerNote)}
                  color="#C8102E"
                  size={17}
                />
              </span>
              <div>
                <span className="font-bold text-[#C8102E] mr-1.5">Điểm nhấn phân tích:</span>
                <EditableText
                  as="span"
                  styleKey="tl-footer"
                  value={tl.footerNote}
                  onCommit={(footerNote) =>
                    ctx?.onUpdateSlide({ ...slide, timeline: { ...tl, footerNote } })
                  }
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const QuoteLayout: React.FC<MediaCapableProps> = ({
  slide,
  customImages,
}) => {
  const ctx = useCanvasEditor();
  const q = slide.quote;
  const { slots, updateSlot, removeSlot } = useVisualStripUpdater(slide);
  if (!q) return null;

  return (
    <div className="h-full flex flex-col justify-between gap-3.5 min-h-0">
      <div className="stagger-1 shrink-0 pb-2 border-b border-[#E9E2E3]">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="w-5 h-[1.5px] bg-[#D9A441]" aria-hidden="true" />
          <EditableText
            as="p"
            styleKey="kicker"
            value={slide.kicker}
            onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
            className="text-[11px] lg:text-xs font-bold uppercase tracking-[0.11em] text-[#C8102E]"
          />
        </div>
        <EditableText
          as="h2"
          styleKey="title"
          value={slide.title}
          onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
          className="font-display font-bold text-2xl lg:text-[30px] leading-[1.16] text-[#241D1E]"
        />
      </div>

      {/* Editorial Serif Pull Quote + Framed Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center my-auto min-h-0 stagger-2">
        <DraggableResizableBox
          blockId="quote-statement"
          label="Khối trích dẫn"
          className={slots.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'}
        >
          <blockquote className="rounded-xl bg-white border border-[#E9E2E3] border-t-2 border-t-[#D9A441] px-6 py-5 shadow-[0_6px_22px_-12px_rgba(35,25,23,0.1)]">
            <div className="flex items-start gap-4">
              <QuoteIcon className="w-8 h-8 text-[#D9A441] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <EditableText
                  as="p"
                  styleKey="quote-body"
                  value={q.statement}
                  onCommit={(statement) =>
                    ctx?.onUpdateSlide({ ...slide, quote: { ...q, statement } })
                  }
                  className="font-display italic font-semibold text-base lg:text-[21px] leading-[1.38] text-[#241D1E]"
                />
                <footer className="mt-3 pt-2.5 border-t border-[#E9E2E3] text-xs lg:text-sm font-medium text-[#C8102E]">
                  — {q.attribution}
                </footer>
              </div>
            </div>
          </blockquote>
        </DraggableResizableBox>

        {slots.length > 0 && (
          <div className="lg:col-span-4 grid grid-cols-1 gap-3 h-[182px]">
            <div className="h-full rounded-t-[24px] rounded-b-xl overflow-hidden border border-[#E9E2E3] bg-white p-1">
              <EditableImageFrame
                imageKey={slots[0].imageKey}
                customUrl={slots[0].customUrl !== undefined ? slots[0].customUrl : customImages[slots[0].imageKey]}
                caption={slots[0].caption}
                fit={slots[0].fit}
                compact
                onReplaceImage={(_, url) => updateSlot(0, { customUrl: url })}
                onResetImage={() => updateSlot(0, { customUrl: '' })}
                onChangeFit={(fit) => updateSlot(0, { fit })}
                onChangeAssetKey={(imageKey) =>
                  updateSlot(0, { imageKey, customUrl: '' })
                }
                onRemoveSlot={ctx?.isEditMode ? () => removeSlot(0) : undefined}
              />
            </div>
          </div>
        )}
      </div>

      {/* 3 Strategic Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 shrink-0 stagger-3">
        {q.pillars.map((pillar, idx) => {
          const chrome = getExecutiveBoxChrome(slide.boxStyle, pillar.accent, 'structured-card');
          return (
            <DraggableResizableBox
              key={`${pillar.title}-${idx}`}
              blockId={`quote-pillar-${idx}`}
              label={`Trụ cột ${idx + 1}`}
            >
              <div className={`h-full overflow-hidden flex flex-col ${chrome.containerClass}`}>
                {chrome.showTopBar && (
                  <div className={`h-[2px] w-full shrink-0 ${ACCENT_TOP_BAR[pillar.accent]}`} />
                )}
                <div className={`px-4 pt-2.5 pb-1.5 flex items-center justify-between gap-2 ${chrome.headerBgClass}`}>
                  <EditableText
                    as="h3"
                    styleKey={`qp-t-${idx}`}
                    value={pillar.title}
                    onCommit={(title) => {
                      const pillars = q.pillars.map((p, i) => (i === idx ? { ...p, title } : p));
                      ctx?.onUpdateSlide({ ...slide, quote: { ...q, pillars } });
                    }}
                    className={`font-display font-bold text-sm lg:text-[15.5px] leading-snug ${ACCENT_TEXT[pillar.accent]}`}
                  />
                  <span
                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${chrome.iconBadgeClass}`}
                  >
                    <ExecutiveIcon
                      iconKey={pickSemanticIconForText(`${pillar.title} ${pillar.detail}`)}
                      color={ACCENT_HEX[pillar.accent]}
                      size={14}
                    />
                  </span>
                </div>
                <div className="px-4 pb-3 pt-1.5 flex-1">
                  <EditableText
                    as="p"
                    styleKey={`qp-d-${idx}`}
                    value={pillar.detail}
                    onCommit={(detail) => {
                      const pillars = q.pillars.map((p, i) => (i === idx ? { ...p, detail } : p));
                      ctx?.onUpdateSlide({ ...slide, quote: { ...q, pillars } });
                    }}
                    className="text-[12.5px] lg:text-[13.5px] text-[#71676A] leading-snug tabular-nums"
                  />
                </div>
              </div>
            </DraggableResizableBox>
          );
        })}
      </div>
    </div>
  );
};
