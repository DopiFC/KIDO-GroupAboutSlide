import React from 'react';
import type { ImageAssetKey, SlideData, SlideImageSlot } from '../../types/presentation';
import { AnimatedNumber } from '../AnimatedNumber';
import { ACCENT_HEX, getExecutiveBoxChrome } from '../BoxStyleHelpers';
import { DraggableResizableBox, EditableText, useCanvasEditor } from '../CanvasEditorContext';
import { EditableImageFrame } from '../EditableImageFrame';
import { ExecutiveIcon, pickSemanticIconForText } from '../ExecutiveIcons';

const ACCENT_TOP_BAR = {
  blue: 'bg-[#C8102E]',
  orange: 'bg-[#D9A441]',
  green: 'bg-[#15803D]',
};

const ACCENT_TEXT = {
  blue: 'text-[#C8102E]',
  orange: 'text-[#9F7124]',
  green: 'text-[#15803D]',
};

interface GalleryLayoutProps {
  slide: SlideData;
  customImages: Partial<Record<ImageAssetKey, string>>;
  onReplaceImage: (key: ImageAssetKey, dataUrl: string) => void;
  onResetImage: (key: ImageAssetKey) => void;
}

export const BentoGalleryLayout: React.FC<GalleryLayoutProps> = ({
  slide,
  customImages,
}) => {
  const ctx = useCanvasEditor();
  const bento = slide.bento;
  if (!bento) return null;

  const updateImageSlot = (idx: number, patch: Partial<SlideImageSlot>) => {
    if (!ctx) return;
    const images = bento.images.map((img, i) => (i === idx ? { ...img, ...patch } : img));
    ctx.onUpdateSlide({ ...slide, bento: { ...bento, images } });
  };

  return (
    <div className="h-full flex flex-col justify-between gap-3 min-h-0 overflow-hidden">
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

      {/* Bento Grid: 2–3 Editorial KIDO Photos + Equal-Height Executive Cards */}
      <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch stagger-2">
        <div className="lg:col-span-7 grid grid-cols-2 grid-rows-[minmax(0,1.25fr)_minmax(0,1fr)] gap-3 h-full min-h-0 overflow-hidden">
          {bento.images[0] && (
            <DraggableResizableBox
              blockId="bento-img-0"
              label="Ảnh Bento chính"
              className="col-span-2 row-span-1 h-full min-h-0 overflow-hidden"
            >
              <EditableImageFrame
                imageKey={bento.images[0].imageKey}
                customUrl={
                  bento.images[0].customUrl !== undefined
                    ? bento.images[0].customUrl
                    : customImages[bento.images[0].imageKey]
                }
                caption={bento.images[0].caption}
                fit={bento.images[0].fit}
                compact
                onReplaceImage={(_, url) => updateImageSlot(0, { customUrl: url })}
                onResetImage={() => updateImageSlot(0, { customUrl: '' })}
                onChangeFit={(fit) => updateImageSlot(0, { fit })}
                onChangeAssetKey={(imageKey) =>
                  updateImageSlot(0, { imageKey, customUrl: '' })
                }
              />
            </DraggableResizableBox>
          )}

          {bento.images.slice(1, 3).map((slot, i) => (
            <DraggableResizableBox
              key={slot.id}
              blockId={`bento-img-${i + 1}`}
              label={`Ảnh Bento ${i + 2}`}
              className="col-span-1 row-span-1 h-full min-h-0 overflow-hidden"
            >
              <EditableImageFrame
                imageKey={slot.imageKey}
                customUrl={
                  slot.customUrl !== undefined ? slot.customUrl : customImages[slot.imageKey]
                }
                caption={slot.caption}
                fit={slot.fit}
                compact
                onReplaceImage={(_, url) => updateImageSlot(i + 1, { customUrl: url })}
                onResetImage={() => updateImageSlot(i + 1, { customUrl: '' })}
                onChangeFit={(fit) => updateImageSlot(i + 1, { fit })}
                onChangeAssetKey={(imageKey) =>
                  updateImageSlot(i + 1, { imageKey, customUrl: '' })
                }
              />
            </DraggableResizableBox>
          ))}
        </div>

        <div
          className="lg:col-span-5 grid gap-2.5 h-full min-h-0 overflow-hidden"
          style={{
            gridTemplateRows: `repeat(${Math.max(1, bento.cards.length)}, minmax(0, 1fr))`,
          }}
        >
          {bento.cards.map((card, idx) => {
            const chrome = getExecutiveBoxChrome(slide.boxStyle, card.accent, 'structured-card');
            const iconKey = pickSemanticIconForText(`${card.title} ${card.text}`);
            return (
              <DraggableResizableBox
                key={`${card.title}-${idx}`}
                blockId={`bento-card-${idx}`}
                label={`Thẻ Bento ${idx + 1}`}
                className="h-full min-h-0 overflow-hidden"
              >
                <div className={`h-full overflow-hidden flex flex-col ${chrome.containerClass}`}>
                  {chrome.showTopBar && (
                    <div className={`h-1 w-full shrink-0 ${ACCENT_TOP_BAR[card.accent]}`} />
                  )}
                  <div
                    className={`px-3.5 pt-2.5 pb-1.5 flex items-center justify-between gap-2 shrink-0 ${chrome.headerBgClass}`}
                  >
                    <EditableText
                      as="h3"
                      styleKey={`bento-title-${idx}`}
                      value={card.title}
                      onCommit={(title) => {
                        const cards = bento.cards.map((c, i) => (i === idx ? { ...c, title } : c));
                        ctx?.onUpdateSlide({ ...slide, bento: { ...bento, cards } });
                      }}
                      className={`font-display font-bold text-sm lg:text-[15px] leading-snug ${ACCENT_TEXT[card.accent]}`}
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      {card.metric && (
                        <span
                          className={`font-mono font-extrabold text-sm lg:text-base tabular-nums ${ACCENT_TEXT[card.accent]}`}
                        >
                          <AnimatedNumber value={card.metric} delayMs={idx * 90} />
                        </span>
                      )}
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${chrome.iconBadgeClass}`}
                      >
                        <ExecutiveIcon
                          iconKey={iconKey}
                          color={ACCENT_HEX[card.accent]}
                          size={14}
                        />
                      </span>
                    </div>
                  </div>
                  <div className="px-3.5 pb-2.5 pt-1 flex-1 min-h-0 flex items-center">
                    <EditableText
                      as="p"
                      styleKey={`bento-text-${idx}`}
                      value={card.text}
                      onCommit={(text) => {
                        const cards = bento.cards.map((c, i) => (i === idx ? { ...c, text } : c));
                        ctx?.onUpdateSlide({ ...slide, bento: { ...bento, cards } });
                      }}
                      className="text-[12.5px] lg:text-[13.5px] text-[#71676A] leading-snug line-clamp-4 tabular-nums"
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

export const PhotoShowcaseLayout: React.FC<GalleryLayoutProps> = ({
  slide,
  customImages,
}) => {
  const ctx = useCanvasEditor();
  const showcase = slide.photoShowcase;
  if (!showcase) return null;

  const updateImageSlot = (idx: number, patch: Partial<SlideImageSlot>) => {
    if (!ctx) return;
    const images = showcase.images.map((img, i) => (i === idx ? { ...img, ...patch } : img));
    ctx.onUpdateSlide({ ...slide, photoShowcase: { ...showcase, images } });
  };

  return (
    <div className="h-full flex flex-col justify-between gap-3.5 min-h-0 overflow-hidden">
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
          className="font-display font-bold text-2xl lg:text-[31px] leading-[1.15] text-[#241D1E]"
        />
        {slide.subtitle && (
          <EditableText
            as="p"
            styleKey="subtitle"
            value={slide.subtitle}
            onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
            className="mt-1 text-sm lg:text-[15.5px] text-[#71676A] leading-snug"
          />
        )}
      </div>

      {/* 4-Photo Gallery Grid */}
      <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-2 lg:grid-cols-4 gap-3.5 stagger-2">
        {showcase.images.slice(0, 4).map((slot, idx) => (
          <DraggableResizableBox
            key={slot.id}
            blockId={`showcase-img-${idx}`}
            label={`Ảnh bộ sưu tập ${idx + 1}`}
            className="h-full min-h-0 overflow-hidden"
          >
            <EditableImageFrame
              imageKey={slot.imageKey}
              customUrl={slot.customUrl !== undefined ? slot.customUrl : customImages[slot.imageKey]}
              caption={slot.caption}
              fit={slot.fit}
              onReplaceImage={(_, url) => updateImageSlot(idx, { customUrl: url })}
              onResetImage={() => updateImageSlot(idx, { customUrl: '' })}
              onChangeFit={(fit) => updateImageSlot(idx, { fit })}
              onChangeAssetKey={(imageKey) =>
                updateImageSlot(idx, { imageKey, customUrl: '' })
              }
            />
          </DraggableResizableBox>
        ))}
      </div>

      {/* Bottom 3 Executive Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 shrink-0 stagger-3">
        {showcase.highlights.map((h, idx) => {
          const chrome = getExecutiveBoxChrome(slide.boxStyle, h.accent, 'insight-callout');
          return (
            <div key={`${h.label}-${idx}`} className={`overflow-hidden ${chrome.containerClass}`}>
              {chrome.showTopBar && (
                <div className={`h-1 w-full ${ACCENT_TOP_BAR[h.accent]}`} />
              )}
              <div className="p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <EditableText
                    as="p"
                    styleKey={`ps-h-lbl-${idx}`}
                    value={h.label}
                    onCommit={(label) => {
                      const highlights = showcase.highlights.map((item, i) =>
                        i === idx ? { ...item, label } : item
                      );
                      ctx?.onUpdateSlide({ ...slide, photoShowcase: { ...showcase, highlights } });
                    }}
                    className={`text-sm font-bold ${ACCENT_TEXT[h.accent]}`}
                  />
                  <ExecutiveIcon
                    iconKey={pickSemanticIconForText(`${h.label} ${h.text}`)}
                    color={ACCENT_HEX[h.accent]}
                    size={15}
                  />
                </div>
                <EditableText
                  as="p"
                  styleKey={`ps-h-txt-${idx}`}
                  value={h.text}
                  onCommit={(text) => {
                    const highlights = showcase.highlights.map((item, i) =>
                      i === idx ? { ...item, text } : item
                    );
                    ctx?.onUpdateSlide({ ...slide, photoShowcase: { ...showcase, highlights } });
                  }}
                  className="mt-1 text-xs lg:text-[13.5px] text-[#71676A] leading-snug"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
