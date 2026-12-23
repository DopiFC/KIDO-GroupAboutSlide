import React from 'react';
import { BarChart3, BookOpen, ImagePlus, Layers, PieChart, Sparkles, Table2, Type, Users } from 'lucide-react';
import type { ChartKind, ImageAssetKey, SlideData } from '../../types/presentation';
import { DEFAULT_IMAGE_ASSETS, getSlideVisualImages } from '../../data/assets';
import { FptLogo } from '../FptLogo';
import { ExecutiveIcon, pickSemanticIconForText } from '../ExecutiveIcons';
import { DraggableResizableBox, EditableText, useCanvasEditor } from '../CanvasEditorContext';

interface LayoutBaseProps {
  slide: SlideData;
  customLogoUrl?: string | null;
  customImages?: Partial<Record<ImageAssetKey, string>>;
}

const ACCENT_TOP_BORDER = {
  blue: 'bg-[#C8102E]',
  orange: 'bg-[#D99B26]',
  green: 'bg-[#15803D]',
  navy: 'bg-[#5C3A21]',
};

const ACCENT_TEXT_ON_DARK = {
  blue: 'text-[#FDA4AF]',
  orange: 'text-[#FCD34D]',
  green: 'text-[#86EFAC]',
  navy: 'text-white',
};

function resolveBackdropUrl(
  slide: SlideData,
  customImages?: Partial<Record<ImageAssetKey, string>>
): string | null {
  const slots = getSlideVisualImages(slide);
  const first = slots[0];
  if (!first) return null;
  return first.customUrl || customImages?.[first.imageKey] || DEFAULT_IMAGE_ASSETS[first.imageKey]?.src || null;
}

export const CoverLayout: React.FC<LayoutBaseProps> = ({ slide, customLogoUrl, customImages }) => {
  const ctx = useCanvasEditor();
  const meta = slide.coverMeta;
  const backdropUrl = resolveBackdropUrl(slide, customImages);
  const isDark = slide.theme === 'dark';

  const updateMeta = (patch: Partial<NonNullable<SlideData['coverMeta']>>) => {
    if (!ctx || !meta) return;
    ctx.onUpdateSlide({ ...slide, coverMeta: { ...meta, ...patch } });
  };

  return (
    <div
      className={`relative min-h-full lg:h-full w-full flex flex-col justify-between gap-3 p-5 sm:p-7 lg:px-10 lg:py-7 xl:px-12 xl:py-9 overflow-x-hidden lg:overflow-hidden ${
        isDark ? 'bg-[#2A1810] text-white' : 'bg-[#FFFDF9] text-[#1E293B]'
      }`}
    >
      {/* Top KIDO Brand Accent Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-1.5 z-20"
        style={{
          background: 'linear-gradient(90deg, #C8102E 0%, #D71920 50%, #D99B26 85%, #5C3A21 100%)',
        }}
      />

      {/* Subtle Editorial Bakery Backdrop with High-Contrast Light Ivory or Warm Espresso Scrim */}
      {backdropUrl && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <img
            src={backdropUrl}
            alt=""
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover scale-105 ${isDark ? 'opacity-20' : 'opacity-[0.13]'}`}
          />
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? 'linear-gradient(110deg, rgba(42,24,16,0.96) 0%, rgba(42,24,16,0.88) 55%, rgba(200,16,46,0.45) 100%)'
                : 'linear-gradient(108deg, rgba(255,253,249,0.98) 0%, rgba(255,253,249,0.94) 58%, rgba(250,243,232,0.78) 100%)',
            }}
          />
        </div>
      )}

      {/* Subtle Decorative Warm Geometric Corner Accent */}
      {!isDark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 w-[420px] h-[420px] rounded-full opacity-35 z-0"
          style={{
            background: 'radial-gradient(circle, rgba(217,155,38,0.22) 0%, rgba(200,16,46,0.06) 48%, transparent 72%)',
          }}
        />
      )}

      {/* Top Row: Editable KIDO Logo & Institutional Context */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-6 stagger-1 shrink-0">
        <FptLogo customLogoUrl={customLogoUrl} size="lg" onDark={isDark} />
        <div
          className={`text-left sm:text-right text-xs sm:text-sm leading-snug ${
            isDark ? 'text-white/80' : 'text-[#475569]'
          }`}
        >
          {meta && (
            <>
              <EditableText
                as="p"
                styleKey="cover-university"
                value={meta.university}
                onCommit={(university) => updateMeta({ university })}
                className={`font-semibold tracking-wide ${isDark ? 'text-white' : 'text-[#1E293B]'}`}
              />
              <EditableText
                as="p"
                styleKey="cover-ticker"
                value={meta.ticker}
                onCommit={(ticker) => updateMeta({ ticker })}
                className={`font-mono text-[11px] sm:text-xs tabular-nums mt-0.5 ${
                  isDark ? 'text-[#FDE68A]' : 'text-[#5C3A21]'
                }`}
              />
            </>
          )}
        </div>
      </div>

      {/* Main Title Block */}
      <DraggableResizableBox
        blockId="cover-hero"
        label="Tiêu đề trang bìa"
        className="relative z-10 max-w-5xl my-auto py-1.5 lg:py-2 stagger-2"
      >
        <EditableText
          as="p"
          styleKey="kicker"
          value={slide.kicker}
          onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
          className={`text-[11px] sm:text-xs lg:text-[13px] font-bold tracking-[0.07em] uppercase mb-2.5 lg:mb-3 ${
            isDark ? 'text-[#FCD34D]' : 'text-[#C8102E]'
          }`}
        />
        <EditableText
          as="h1"
          styleKey="title"
          value={slide.title}
          onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
          className={`font-display font-extrabold text-2xl sm:text-3xl lg:text-[34px] xl:text-[40px] leading-[1.2] tracking-[-0.015em] ${
            isDark ? 'text-white' : 'text-[#1E293B]'
          }`}
        />
        {slide.subtitle && (
          <EditableText
            as="p"
            styleKey="subtitle"
            value={slide.subtitle}
            onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
            className={`mt-3 lg:mt-3.5 text-sm sm:text-[15px] lg:text-base font-normal leading-relaxed max-w-4xl ${
              isDark ? 'text-white/85' : 'text-[#475569]'
            }`}
          />
        )}

        {/* KIDO Brand Divider Ribbon */}
        <div className="mt-4 lg:mt-5 flex items-center gap-2 max-w-sm" aria-hidden="true">
          <span className="h-1.5 flex-[2] rounded-full bg-[#C8102E]" />
          <span className="h-1.5 flex-1 rounded-full bg-[#D99B26]" />
          <span className="h-1.5 w-10 rounded-full bg-[#5C3A21]" />
        </div>
      </DraggableResizableBox>

      {/* Bottom Presenter & Academic Metadata Strip */}
      {meta && (
        <div
          className={`relative z-10 pt-3.5 border-t grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 lg:gap-5 text-sm stagger-3 shrink-0 ${
            isDark ? 'border-white/15' : 'border-[#E8E1D9]'
          }`}
        >
          <div className="lg:col-span-4">
            <p className={`text-[11px] font-medium mb-0.5 ${isDark ? 'text-white/60' : 'text-[#64748B]'}`}>
              Học phần / Chuyên đề
            </p>
            <EditableText
              as="p"
              styleKey="cover-course"
              value={meta.course}
              onCommit={(course) => updateMeta({ course })}
              className={`font-semibold text-sm leading-snug ${
                isDark ? 'text-white' : 'text-[#1E293B]'
              }`}
            />
            <EditableText
              as="p"
              styleKey="cover-course-code"
              value={meta.courseCode}
              onCommit={(courseCode) => updateMeta({ courseCode })}
              className={`font-mono text-[11px] mt-0.5 ${isDark ? 'text-white/65' : 'text-[#5C3A21]'}`}
            />
          </div>
          <div className="lg:col-span-3">
            <p className={`text-[11px] font-medium mb-0.5 ${isDark ? 'text-white/60' : 'text-[#64748B]'}`}>
              Giảng viên hướng dẫn
            </p>
            <EditableText
              as="p"
              styleKey="cover-instructor"
              value={meta.instructor}
              onCommit={(instructor) => updateMeta({ instructor })}
              className={`font-semibold text-sm ${
                isDark ? 'text-white' : 'text-[#1E293B]'
              }`}
            />
          </div>
          <div className="lg:col-span-2">
            <p className={`text-[11px] font-medium mb-0.5 ${isDark ? 'text-white/60' : 'text-[#64748B]'}`}>
              Nhóm thực hiện
            </p>
            <EditableText
              as="p"
              styleKey="cover-group"
              value={meta.group}
              onCommit={(group) => updateMeta({ group })}
              className={`font-semibold text-sm ${
                isDark ? 'text-white' : 'text-[#1E293B]'
              }`}
            />
          </div>
          <div className="lg:col-span-3">
            <p className={`text-[11px] font-medium mb-0.5 ${isDark ? 'text-white/60' : 'text-[#64748B]'}`}>
              Địa điểm &amp; Thời gian
            </p>
            <EditableText
              as="p"
              styleKey="cover-date"
              value={meta.date}
              onCommit={(date) => updateMeta({ date })}
              className={`font-semibold text-sm tabular-nums ${
                isDark ? 'text-white' : 'text-[#1E293B]'
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export const SectionDividerLayout: React.FC<LayoutBaseProps> = ({ slide, customImages }) => {
  const ctx = useCanvasEditor();
  const meta = slide.sectionMeta;
  const backdropUrl = resolveBackdropUrl(slide, customImages);
  const isDark = slide.theme === 'dark';

  return (
    <div
      className={`relative h-full w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${
        isDark ? 'text-white' : 'text-[#1E293B]'
      }`}
    >
      {/* Subtle atmospheric bakery image backdrop for chapter divider */}
      {backdropUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl z-0 overflow-hidden"
        >
          <img
            src={backdropUrl}
            alt=""
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${isDark ? 'opacity-20' : 'opacity-10'}`}
          />
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? 'linear-gradient(95deg, rgba(42,24,16,0.96) 0%, rgba(42,24,16,0.88) 55%, rgba(200,16,46,0.45) 100%)'
                : 'linear-gradient(95deg, rgba(255,253,249,0.97) 0%, rgba(255,253,249,0.92) 58%, rgba(250,246,240,0.82) 100%)',
            }}
          />
        </div>
      )}

      {/* Left: Chapter Number & Title */}
      <DraggableResizableBox
        blockId="section-left"
        label="Tiêu đề chương"
        className="relative z-10 lg:col-span-7 flex flex-col justify-center stagger-1 p-2"
      >
        <div className="flex items-center gap-4 mb-5">
          <div
            className={`w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 shadow-xs ${
              isDark
                ? 'bg-white/10 border-white/20'
                : 'bg-[#C8102E]/10 border-[#C8102E]/20'
            }`}
          >
            <ExecutiveIcon
              iconKey={pickSemanticIconForText(`${slide.chapterTitle} ${slide.title}`)}
              color={isDark ? '#FCD34D' : '#C8102E'}
              size={30}
              animated
            />
          </div>
          <span className="font-mono font-bold text-6xl lg:text-7xl text-[#C8102E] tabular-nums leading-none">
            {meta?.chapterIndex}
          </span>
          <div
            className={`h-12 w-px ${isDark ? 'bg-white/20' : 'bg-[#E8E1D9]'}`}
            aria-hidden="true"
          />
          <div className={`text-sm space-y-1 ${isDark ? 'text-white/80' : 'text-[#475569]'}`}>
            <EditableText
              as="p"
              styleKey="kicker"
              value={slide.kicker}
              onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
              className={`font-semibold ${isDark ? 'text-white' : 'text-[#1E293B]'}`}
            />
            {meta && (
              <p className="inline-flex items-center gap-1.5 font-mono text-xs">
                <Layers className="w-3.5 h-3.5 text-[#D99B26]" />
                {meta.sectionBadge || `${meta.topics.length} nội dung trọng tâm`}
              </p>
            )}
          </div>
        </div>

        <EditableText
          as="h2"
          styleKey="title"
          value={slide.title}
          onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
          className={`font-display font-extrabold text-3xl lg:text-[42px] leading-[1.15] tracking-tight ${
            isDark ? 'text-white' : 'text-[#1E293B]'
          }`}
        />
        {slide.subtitle && (
          <EditableText
            as="p"
            styleKey="subtitle"
            value={slide.subtitle}
            onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
            className={`mt-5 text-lg lg:text-xl leading-relaxed max-w-2xl ${
              isDark ? 'text-white/85' : 'text-[#475569]'
            }`}
          />
        )}

        <div className="mt-8 flex items-center gap-2 max-w-xs" aria-hidden="true">
          <span className="h-1 flex-[2] rounded-full bg-[#C8102E]" />
          <span className="h-1 flex-1 rounded-full bg-[#D99B26]" />
          <span className="h-1 w-8 rounded-full bg-[#5C3A21]" />
        </div>
      </DraggableResizableBox>

      {/* Right: Chapter Roadmap */}
      {meta && (
        <DraggableResizableBox
          blockId="section-roadmap"
          label="Lộ trình chương"
          className="relative z-10 lg:col-span-5 stagger-2"
        >
          <div
            className={`rounded-2xl border p-7 lg:p-8 shadow-sm ${
              isDark
                ? 'bg-[#3A2218]/85 backdrop-blur-sm border-white/15'
                : 'bg-white border-[#E8E1D9]'
            }`}
          >
            <p
              className={`text-xs font-bold tracking-wider uppercase mb-5 ${
                isDark ? 'text-[#FCD34D]' : 'text-[#C8102E]'
              }`}
            >
              Nội dung trọng tâm của phần
            </p>
            <ol className="space-y-4">
              {meta.topics.map((topic, idx) => (
                <li
                  key={`${topic}-${idx}`}
                  className={`flex items-start gap-3.5 text-base lg:text-[17px] leading-snug ${
                    isDark ? 'text-white/95' : 'text-[#1E293B]'
                  }`}
                >
                  <span className="font-mono text-sm font-bold text-[#D99B26] tabular-nums mt-0.5 shrink-0">
                    0{idx + 1}.
                  </span>
                  <EditableText
                    as="span"
                    styleKey={`sec-topic-${idx}`}
                    value={topic}
                    onCommit={(val) => {
                      const topics = meta.topics.map((t, i) => (i === idx ? val : t));
                      ctx?.onUpdateSlide({ ...slide, sectionMeta: { ...meta, topics } });
                    }}
                  />
                </li>
              ))}
            </ol>
          </div>
        </DraggableResizableBox>
      )}
    </div>
  );
};

export const ClosingQaLayout: React.FC<LayoutBaseProps> = ({ slide, customLogoUrl, customImages }) => {
  const ctx = useCanvasEditor();
  const closing = slide.closing;
  const backdropUrl = resolveBackdropUrl(slide, customImages);

  return (
    <div className="relative h-full w-full flex flex-col justify-between text-white p-2">
      {backdropUrl && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl z-0 overflow-hidden">
          <img
            src={backdropUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-15"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(42,24,16,0.92) 0%, rgba(42,24,16,0.97) 100%)',
            }}
          />
        </div>
      )}

      {/* Top Banner */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 stagger-1 shrink-0">
        <div className="max-w-3xl">
          <EditableText
            as="p"
            styleKey="kicker"
            value={slide.kicker}
            onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
            className="text-xs font-semibold text-[#FCD34D] mb-1"
          />
          <EditableText
            as="h2"
            styleKey="title"
            value={slide.title}
            onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
            className="font-display font-extrabold text-2xl lg:text-[34px] leading-[1.14] tracking-tight text-white"
          />
          {slide.subtitle && (
            <EditableText
              as="p"
              styleKey="subtitle"
              value={slide.subtitle}
              onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
              className="mt-1.5 text-sm lg:text-[15px] text-white/85 leading-snug"
            />
          )}
        </div>
        <FptLogo customLogoUrl={customLogoUrl} size="md" onDark />
      </div>

      {/* 3 Action Pillars */}
      {closing && (
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-3.5 my-2 stagger-2 shrink-0">
          {closing.actionPillars.map((pillar, idx) => (
            <DraggableResizableBox
              key={`${pillar.title}-${idx}`}
              blockId={`closing-pillar-${idx}`}
              label={`Trụ cột kết luận ${idx + 1}`}
            >
              <div className="h-full rounded-2xl bg-white/[0.07] border border-white/15 overflow-hidden flex flex-col">
                <div className={`h-1 w-full ${ACCENT_TOP_BORDER[pillar.accent]}`} />
                <div className="px-3.5 py-2.5">
                  <EditableText
                    as="h3"
                    styleKey={`closing-title-${idx}`}
                    value={pillar.title}
                    onCommit={(title) => {
                      const actionPillars = closing.actionPillars.map((p, i) =>
                        i === idx ? { ...p, title } : p
                      );
                      ctx?.onUpdateSlide({ ...slide, closing: { ...closing, actionPillars } });
                    }}
                    className={`font-display font-bold text-sm lg:text-[15px] ${ACCENT_TEXT_ON_DARK[pillar.accent]}`}
                  />
                  <EditableText
                    as="p"
                    styleKey={`closing-detail-${idx}`}
                    value={pillar.detail}
                    onCommit={(detail) => {
                      const actionPillars = closing.actionPillars.map((p, i) =>
                        i === idx ? { ...p, detail } : p
                      );
                      ctx?.onUpdateSlide({ ...slide, closing: { ...closing, actionPillars } });
                    }}
                    className="mt-0.5 text-[12.5px] lg:text-[13px] text-white/85 leading-snug tabular-nums"
                  />
                </div>
              </div>
            </DraggableResizableBox>
          ))}
        </div>
      )}

      {/* Bottom: References & Team */}
      {closing && (
        <div className="relative z-10 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2.5 border-t border-white/15 stagger-3 items-stretch">
          <div className="lg:col-span-9 min-h-0 flex flex-col">
            <div className="flex items-center gap-2 text-xs font-semibold text-white/75 mb-1 shrink-0">
              <BookOpen className="w-3.5 h-3.5 text-[#FCD34D]" />
              <span>Tài liệu tham khảo ({closing.references.length} nguồn)</span>
            </div>
            <ul
              className={`grid gap-x-4 gap-y-0.5 text-white/85 ${
                closing.references.length > 8
                  ? 'grid-cols-1 sm:grid-cols-2 text-[9.5px] lg:text-[10px] leading-[1.24]'
                  : 'grid-cols-1 text-sm leading-snug'
              }`}
            >
              {closing.references.map((ref, idx) => (
                <li key={`${idx}-${ref}`} className="break-words">
                  <span className="text-[#FCD34D] font-mono mr-1">{idx + 1}.</span>
                  {ref}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 flex flex-col justify-between bg-white/[0.04] rounded-xl p-2.5 border border-white/10">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-white/75 mb-1">
                <Users className="w-3.5 h-3.5 text-[#86EFAC]" />
                <span>Nhóm thực hiện ({closing.teamMembers.length})</span>
              </div>
              <ul className="space-y-0.5 text-[10.5px] text-white/90 leading-snug">
                {closing.teamMembers.map((member, idx) => (
                  <li key={idx}>• {member}</li>
                ))}
              </ul>
            </div>
            <p className="mt-1.5 pt-1.5 border-t border-white/10 text-[10px] text-[#FCD34D] font-mono leading-snug">
              {closing.contactNote}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

interface BlankCanvasLayoutProps {
  slide: SlideData;
  onInsertBlock?: (kind: 'text' | 'image' | 'chart') => void;
  onInsertTable?: (preset: 'group-roster' | 'blank') => void;
  onInsertChartPreset?: (kind: ChartKind) => void;
  onOpenIconGifPicker?: () => void;
}

export const BlankCanvasLayout: React.FC<BlankCanvasLayoutProps> = ({
  slide,
  onInsertBlock,
  onInsertTable,
  onInsertChartPreset,
  onOpenIconGifPicker,
}) => {
  const ctx = useCanvasEditor();
  const hasBlocks = (slide.freeBlocks?.length ?? 0) > 0;
  const isEditMode = Boolean(ctx?.isEditMode);

  return (
    <div
      data-testid="blank-slide-canvas"
      className="h-full w-full flex flex-col justify-between min-h-0"
    >
      {/* Optional Editable Title (deletable via hover Trash button) */}
      {(isEditMode || (slide.title && slide.title !== 'Slide trắng mới')) && (
        <DraggableResizableBox
          blockId="blank-header"
          label="Tiêu đề trang trắng"
          className="shrink-0 max-w-4xl"
        >
          <EditableText
            as="h2"
            styleKey="title"
            value={slide.title || 'Slide trắng mới'}
            onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
            className="font-display font-extrabold text-2xl lg:text-[32px] leading-[1.16] text-[#1E293B]"
          />
          {slide.subtitle ? (
            <EditableText
              as="p"
              styleKey="subtitle"
              value={slide.subtitle}
              onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
              className="mt-1 text-sm lg:text-base text-[#475569] leading-snug"
            />
          ) : null}
        </DraggableResizableBox>
      )}

      {/* Quick-Insert Starter Panel when Blank Slide is empty in Edit Mode */}
      {isEditMode && !hasBlocks && (
        <div
          data-testid="blank-slide-quick-insert"
          className="my-auto mx-auto w-full max-w-2xl rounded-2xl border-2 border-dashed border-[#C8102E]/30 bg-[#FFFDF9]/95 p-6 text-center shadow-xs"
        >
          <p className="font-display font-bold text-lg text-[#1E293B]">
            Slide trắng tự do — Chọn phần tử để thêm ngay
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Mọi phần tử sau khi chèn đều có thể kéo thả, đổi kích thước, sửa trực tiếp và hoàn tác bằng Ctrl+Z.
          </p>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              data-testid="blank-add-roster-table"
              onClick={() => onInsertTable?.('group-roster')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-[#C8102E]/30 hover:border-[#C8102E] hover:bg-rose-50/40 text-[#1E293B] transition-colors cursor-pointer"
            >
              <Table2 className="w-5 h-5 text-[#C8102E]" />
              <span className="text-xs font-bold">Bảng Danh sách Nhóm</span>
            </button>

            <button
              type="button"
              data-testid="blank-add-custom-table"
              onClick={() => onInsertTable?.('blank')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-[#E8E1D9] hover:border-[#D99B26] hover:bg-amber-50/40 text-[#1E293B] transition-colors cursor-pointer"
            >
              <Table2 className="w-5 h-5 text-[#D99B26]" />
              <span className="text-xs font-bold">Bảng trống tùy chỉnh</span>
            </button>

            <button
              type="button"
              data-testid="blank-add-bar-chart"
              onClick={() => onInsertChartPreset?.('grouped-bar')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-[#E8E1D9] hover:border-[#15803D] hover:bg-emerald-50/40 text-[#1E293B] transition-colors cursor-pointer"
            >
              <BarChart3 className="w-5 h-5 text-[#15803D]" />
              <span className="text-xs font-bold">Biểu đồ Cột / Đường</span>
            </button>

            <button
              type="button"
              data-testid="blank-add-donut-chart"
              onClick={() => onInsertChartPreset?.('donut')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-[#E8E1D9] hover:border-[#C8102E] hover:bg-rose-50/40 text-[#1E293B] transition-colors cursor-pointer"
            >
              <PieChart className="w-5 h-5 text-[#C8102E]" />
              <span className="text-xs font-bold">Biểu đồ Donut tỷ trọng</span>
            </button>

            <button
              type="button"
              data-testid="blank-add-text"
              onClick={() => onInsertBlock?.('text')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-[#E8E1D9] hover:border-[#5C3A21] hover:bg-[#FAF6F0] text-[#1E293B] transition-colors cursor-pointer"
            >
              <Type className="w-5 h-5 text-[#5C3A21]" />
              <span className="text-xs font-bold">Ô văn bản mới</span>
            </button>

            <button
              type="button"
              data-testid="blank-add-image"
              onClick={() => onInsertBlock?.('image')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-[#E8E1D9] hover:border-[#D99B26] hover:bg-amber-50/40 text-[#1E293B] transition-colors cursor-pointer"
            >
              <ImagePlus className="w-5 h-5 text-[#D99B26]" />
              <span className="text-xs font-bold">Khung hình ảnh</span>
            </button>
          </div>

          {onOpenIconGifPicker && (
            <button
              type="button"
              onClick={onOpenIconGifPicker}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D99B26]/14 hover:bg-[#D99B26] text-[#5C3A21] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hoặc chèn Icon doanh nghiệp / Ảnh GIF</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
