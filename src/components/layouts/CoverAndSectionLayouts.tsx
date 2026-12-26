import React from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Clock,
  FileText,
  ImagePlus,
  PieChart,
  Sparkles,
  Table2,
  Type,
  Users,
} from 'lucide-react';
import type { ChartKind, ImageAssetKey, SlideData } from '../../types/presentation';
import { DEFAULT_IMAGE_ASSETS, getSlideVisualImages } from '../../data/assets';
import { FptLogo } from '../FptLogo';
import { DraggableResizableBox, EditableText, useCanvasEditor } from '../CanvasEditorContext';

interface LayoutBaseProps {
  slide: SlideData;
  customLogoUrl?: string | null;
  customImages?: Partial<Record<ImageAssetKey, string>>;
  slideNumber?: number;
  totalSlides?: number;
}

const ACCENT_TOP_BORDER = {
  blue: 'bg-[#C8102E]',
  orange: 'bg-[#D9A441]',
  green: 'bg-[#15803D]',
  navy: 'bg-[#8F1026]',
};

const ACCENT_TEXT_ON_DARK = {
  blue: 'text-[#FDA4AF]',
  orange: 'text-[#F3D28B]',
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

/**
 * Decorative KIDO Corporate Modern Red bottom sweeping waves & faint architectural skyline.
 * Strictly pointer-events-none and kept behind content for clean legibility.
 */
const CorporateWaveBackdrop: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-0 overflow-hidden">
    {/* Subtle Architectural Cityline Watermark */}
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      className="absolute bottom-0 left-0 w-full h-20 opacity-[0.14]"
    >
      <path
        d="M120 160 V112 H148 V96 H172 V160 M186 160 V82 H214 V160 M224 160 V102 H246 V74 H268 V160 M282 160 V58 H302 V40 H314 V58 H332 V160 M344 160 V90 H378 V160 M392 160 V68 H418 V160 M434 160 V104 H468 V160 M482 160 V32 L494 12 L506 32 V160 M520 160 V86 H554 V160 M570 160 V96 H610 V160 M624 160 V76 H654 V160"
        fill="none"
        stroke="#C8102E"
        strokeWidth="1.2"
      />
    </svg>

    {/* Sweeping Soft Pink + Deep Red Bottom Ribbons */}
    <svg
      viewBox="0 0 1440 140"
      preserveAspectRatio="none"
      className="absolute bottom-0 inset-x-0 w-full h-16"
    >
      <path
        d="M0 95 C 180 42, 340 128, 560 98 C 760 72, 920 18, 1140 88 C 1270 128, 1365 92, 1440 62 L 1440 140 L 0 140 Z"
        fill="#FCE8EC"
        opacity="0.85"
      />
      <path
        d="M0 78 C 130 62, 230 112, 340 140 L 0 140 Z"
        fill="#C8102E"
      />
      <path
        d="M0 108 C 90 102, 185 124, 275 140 L 0 140 Z"
        fill="#8F1026"
        opacity="0.72"
      />
      <path
        d="M1110 140 C 1230 106, 1345 64, 1440 36 L 1440 140 Z"
        fill="#C8102E"
      />
      <path
        d="M1235 140 C 1320 114, 1385 94, 1440 74 L 1440 140 Z"
        fill="#8F1026"
      />
    </svg>
  </div>
);

/**
 * Right-side Curved Red Swoosh Frame showcasing KIDO Bakery photography,
 * matching the KIDO Corporate Modern Red reference visual language.
 */
const CurvedHeroVisualPanel: React.FC<{
  imageUrl: string | null;
  alt: string;
  caption: string;
}> = ({ imageUrl, alt, caption }) => {
  const resolvedUrl = imageUrl || DEFAULT_IMAGE_ASSETS.aiFactory.src;
  const isProductLineup = resolvedUrl.includes('kido_cover_products');
  return (
    <div
      className={`relative h-full w-full min-h-[240px] lg:min-h-0 overflow-hidden select-none ${
        isProductLineup
          ? 'bg-gradient-to-br from-[#FBF5EE] via-[#FDFBF8] to-[#FCE8EC] flex flex-col items-center justify-center pl-6 pr-6 lg:pl-24 lg:pr-7 py-8'
          : ''
      }`}
    >
      {isProductLineup ? (
        <>
          {/* Soft warm radial glow behind KIDO product studio lineup */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-72 h-72 rounded-full bg-[#D9A441]/15 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 right-8 w-80 h-80 rounded-full bg-[#C8102E]/10 blur-2xl"
          />
          {/* Full Uncropped KIDO's Bakery Studio Product Showcase */}
          <div className="relative z-20 w-full max-w-[460px] rounded-2xl bg-white p-2.5 border border-[#E9D9C3]/90 shadow-[0_18px_42px_-16px_rgba(139,17,34,0.28)]">
            <div className="rounded-xl overflow-hidden bg-[#FDFBF8] aspect-[16/10] flex items-center justify-center">
              <img
                src={resolvedUrl}
                alt={alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="mt-2.5 px-2 pb-0.5 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 min-w-0">
                <Award className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />
                <span className="text-[11px] font-bold text-[#241D1E] truncate">{caption}</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#FCE8EC] text-[#C8102E] font-mono text-[10px] font-bold shrink-0">
                KIDO&apos;s Bakery
              </span>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Main High-Res Bakery Photograph */}
          <img
            src={resolvedUrl}
            alt={alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />

          {/* Subtle Warm Vignette for Crisp Caption Readability */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241D1E]/45 via-transparent to-transparent"
          />

          {/* Bottom Right Subtle Corporate Caption Chip */}
          <div className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/92 backdrop-blur-xs border border-white/80 shadow-md text-[11px] font-semibold text-[#241D1E]">
            <Award className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />
            <span className="truncate max-w-[260px]">{caption}</span>
          </div>
        </>
      )}

      {/* Left Curved Corporate White -> Blush -> KIDO Red Swoosh Arc */}
      <svg
        aria-hidden="true"
        viewBox="0 0 190 900"
        preserveAspectRatio="none"
        className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 h-full w-[125px] xl:w-[148px] z-10"
      >
        {/* Soft Blush Outer Halo */}
        <path
          d="M0 0 L176 0 C 132 230, 56 445, 76 690 C 86 785, 114 855, 148 900 L0 900 Z"
          fill="#FCE8EC"
          opacity="0.72"
        />
        {/* Signature Vibrant KIDO Red Sweeping Ribbon */}
        <path
          d="M0 0 L152 0 C 110 230, 38 448, 56 690 C 66 786, 94 856, 126 900 L0 900 Z"
          fill="#C8102E"
        />
        {/* Deep KIDO Red Inner Depth Curve */}
        <path
          d="M0 0 L132 0 C 92 230, 24 448, 42 690 C 52 786, 80 856, 110 900 L0 900 Z"
          fill="#8F1026"
          opacity="0.38"
        />
        {/* Pure White Seamless Merge into Left Slide Canvas */}
        <path
          d="M0 0 L114 0 C 76 232, 12 452, 32 694 C 42 788, 68 858, 96 900 L0 900 Z"
          fill="#FFFFFF"
        />
      </svg>
    </div>
  );
};

export const CoverLayout: React.FC<LayoutBaseProps> = ({ slide, customLogoUrl, customImages }) => {
  const ctx = useCanvasEditor();
  const meta = slide.coverMeta;
  const backdropUrl = resolveBackdropUrl(slide, customImages);

  const updateMeta = (patch: Partial<NonNullable<SlideData['coverMeta']>>) => {
    if (!ctx || !meta) return;
    ctx.onUpdateSlide({ ...slide, coverMeta: { ...meta, ...patch } });
  };

  const hasMembers = Boolean(meta?.members && meta.members.length > 0);

  return (
    <div className="relative min-h-full lg:h-full w-full grid grid-cols-1 lg:grid-cols-12 overflow-x-hidden lg:overflow-hidden bg-white text-[#241D1E]">
      {/* Bottom Corporate Wave & Architectural Skyline Watermark */}
      <CorporateWaveBackdrop />

      {/* Left Content Canvas (7 Columns) */}
      <div className="relative z-10 lg:col-span-7 flex flex-col justify-between px-6 sm:px-9 lg:pl-11 lg:pr-5 py-5 sm:py-6 lg:py-6">
        {/* Top Metadata & Official KIDO Group Logo Header */}
        <div className="flex flex-wrap items-center gap-3 stagger-1 shrink-0">
          <div className="px-2.5 py-1.5 rounded-2xl bg-[#FCE8EC]/65 border border-[#C8102E]/15 shrink-0">
            <FptLogo customLogoUrl={customLogoUrl} size="sm" onDark={false} />
          </div>

          <span className="hidden sm:inline-block h-9 w-[1.5px] bg-[#E9E2E3]" aria-hidden="true" />

          <div className="min-w-0 flex-1 space-y-1">
            <EditableText
              as="p"
              styleKey="kicker"
              value={slide.kicker}
              onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
              className="text-[10.5px] sm:text-[11px] font-extrabold tracking-[0.06em] uppercase text-[#241D1E] leading-snug"
            />
            {meta && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FCE8EC] text-[#C8102E] text-[10.5px] font-semibold">
                  <Calendar className="w-3 h-3" />
                  <EditableText
                    as="span"
                    styleKey="cover-date"
                    value={meta.date}
                    onCommit={(date) => updateMeta({ date })}
                  />
                </span>
                <EditableText
                  as="span"
                  styleKey="cover-ticker"
                  value={meta.ticker}
                  onCommit={(ticker) => updateMeta({ ticker })}
                  className="font-mono text-[10.5px] font-semibold text-[#71676A] tabular-nums"
                />
              </div>
            )}
          </div>
        </div>

        {/* Center: Bold Modern Red Corporate Headline */}
        <DraggableResizableBox
          blockId="cover-hero"
          label="Tiêu đề trang bìa"
          className={`my-auto ${hasMembers ? 'py-2.5 lg:py-3' : 'py-4 lg:py-5'} stagger-2`}
        >
          {meta && (
            <EditableText
              as="p"
              styleKey="cover-university"
              value={meta.university}
              onCommit={(university) => updateMeta({ university })}
              className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#C8102E] mb-1.5"
            />
          )}

          <EditableText
            as="h1"
            styleKey="title"
            value={slide.title}
            onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
            className={`font-extrabold leading-[1.15] tracking-[-0.02em] text-[#241D1E] ${
              hasMembers
                ? 'text-xl sm:text-2xl lg:text-[31px] xl:text-[34px]'
                : 'text-2xl sm:text-3xl lg:text-[36px] xl:text-[42px]'
            }`}
          />

          {/* Signature Dual Red + Gold Accent Bar */}
          <div className="my-3 lg:my-3.5 flex items-center gap-2.5" aria-hidden="true">
            <span className="h-[3.5px] w-16 rounded-full bg-[#C8102E]" />
            <span className="h-[3.5px] w-20 rounded-full bg-[#D9A441]" />
          </div>

          {slide.subtitle && (
            <EditableText
              as="p"
              styleKey="subtitle"
              value={slide.subtitle}
              onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
              className="text-xs sm:text-[14px] lg:text-[15px] text-[#71676A] leading-relaxed max-w-2xl"
            />
          )}
        </DraggableResizableBox>

        {/* Bottom: Clean Corporate Metadata Strip + Optional 6-Member Team Roster */}
        {meta && (
          <div className="space-y-2 stagger-3 shrink-0">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-sm">
              <div className="sm:col-span-5 rounded-xl bg-white/95 backdrop-blur-xs border border-[#E9E2E3] px-3 py-2 shadow-[0_2px_10px_rgba(36,29,30,0.03)]">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#C8102E] mb-0.5">
                  Học phần
                </p>
                <EditableText
                  as="p"
                  styleKey="cover-course"
                  value={meta.course}
                  onCommit={(course) => updateMeta({ course })}
                  className="font-bold text-[12px] text-[#241D1E] leading-snug"
                />
                <EditableText
                  as="p"
                  styleKey="cover-course-code"
                  value={meta.courseCode}
                  onCommit={(courseCode) => updateMeta({ courseCode })}
                  className="font-mono text-[10px] text-[#71676A] mt-0.5"
                />
              </div>

              <div className="sm:col-span-4 rounded-xl bg-white/95 backdrop-blur-xs border border-[#E9E2E3] px-3 py-2 shadow-[0_2px_10px_rgba(36,29,30,0.03)]">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#D9A441] mb-0.5">
                  Giảng viên hướng dẫn
                </p>
                <EditableText
                  as="p"
                  styleKey="cover-instructor"
                  value={meta.instructor}
                  onCommit={(instructor) => updateMeta({ instructor })}
                  className="font-bold text-[12px] text-[#241D1E] leading-snug"
                />
              </div>

              <div className="sm:col-span-3 rounded-xl bg-white/95 backdrop-blur-xs border border-[#E9E2E3] px-3 py-2 shadow-[0_2px_10px_rgba(36,29,30,0.03)]">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#C8102E] mb-0.5">
                  Thực hiện
                </p>
                <EditableText
                  as="p"
                  styleKey="cover-group"
                  value={meta.group}
                  onCommit={(group) => updateMeta({ group })}
                  className="font-bold text-[12px] text-[#8F1026] leading-snug"
                />
              </div>
            </div>

            {meta.members && meta.members.length > 0 && (
              <div className="rounded-xl bg-white/95 backdrop-blur-xs border border-[#E9E2E3] px-3.5 py-2 shadow-[0_2px_10px_rgba(36,29,30,0.03)]">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#C8102E]">
                    <Users className="w-3 h-3" />
                    Thành viên Nhóm 6 ({meta.members.length})
                  </span>
                  <span className="text-[10px] font-medium text-[#71676A]">
                    Khoa Quản trị Kinh doanh · ĐH Văn Lang
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1">
                  {meta.members.map((member, idx) => (
                    <div
                      key={`${member}-${idx}`}
                      className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#241D1E] truncate"
                    >
                      <span className="font-mono text-[10px] font-bold text-[#D9A441] tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span className="truncate">{member}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Curved Red Swoosh Photo Panel (5 Columns) */}
      <div className="relative z-10 lg:col-span-5 h-full">
        <CurvedHeroVisualPanel
          imageUrl={backdropUrl}
          alt="Bộ sản phẩm bánh tươi KIDO's Bakery"
          caption="Bộ sản phẩm KIDO's Bakery · Nhà máy Tân Thới Hiệp"
        />
      </div>
    </div>
  );
};

export const SectionDividerLayout: React.FC<LayoutBaseProps> = ({
  slide,
  customImages,
  slideNumber = 1,
  totalSlides = 1,
}) => {
  const ctx = useCanvasEditor();
  const meta = slide.sectionMeta;
  const backdropUrl = resolveBackdropUrl(slide, customImages);
  const progressPercent = Math.max(
    1,
    Math.min(100, Math.round((slideNumber / Math.max(1, totalSlides)) * 100))
  );

  return (
    <div className="relative min-h-full lg:h-full w-full grid grid-cols-1 lg:grid-cols-12 overflow-x-hidden lg:overflow-hidden bg-white text-[#241D1E]">
      {/* Bottom Corporate Wave & Skyline Watermark */}
      <CorporateWaveBackdrop />

      {/* Left Content Zone (7 Columns — Matches Reference Mockup Structure) */}
      <div className="relative z-10 lg:col-span-7 flex flex-col justify-between px-6 sm:px-10 lg:pl-14 lg:pr-6 py-6 sm:py-8 lg:py-9">
        {/* Top Chapter Number Card + Vertical Divider + Chapter Label */}
        <DraggableResizableBox
          blockId="section-left"
          label="Tiêu đề chương"
          className="flex flex-col gap-5 my-auto stagger-1"
        >
          <div className="flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#FCE8EC] border border-[#C8102E]/12 shadow-xs shrink-0">
              <div className="w-9 h-9 rounded-xl bg-white/85 flex items-center justify-center text-[#C8102E] shadow-2xs">
                <FileText className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-3xl lg:text-[42px] leading-none text-[#C8102E] tabular-nums select-none">
                {meta?.chapterIndex ?? String(slide.chapterNumber || 1).padStart(2, '0')}
              </span>
            </div>

            <span className="hidden sm:inline-block h-12 w-[1.5px] bg-[#E9E2E3]" aria-hidden="true" />

            <div className="min-w-0 flex-1 space-y-1.5">
              <EditableText
                as="p"
                styleKey="kicker"
                value={slide.kicker}
                onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
                className="text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.04em] text-[#241D1E] leading-snug"
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FCE8EC] text-[#C8102E] text-[11px] font-semibold">
                  <Clock className="w-3 h-3" />
                  <span>
                    {meta?.sectionBadge || `Chương ${slide.chapterNumber} · KIDO's Bakery`}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Monumental Bold Modern Title */}
          <div>
            <EditableText
              as="h2"
              styleKey="title"
              value={slide.title}
              onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
              className="font-extrabold text-2xl sm:text-3xl lg:text-[38px] xl:text-[44px] leading-[1.14] tracking-[-0.02em] text-[#241D1E]"
            />

            {/* Signature Dual Red + Gold Horizontal Bar */}
            <div className="mt-4 mb-4 flex items-center gap-2.5" aria-hidden="true">
              <span className="h-[4px] w-20 rounded-full bg-[#C8102E]" />
              <span className="h-[4px] w-24 rounded-full bg-[#D9A441]" />
            </div>

            {slide.subtitle && (
              <EditableText
                as="p"
                styleKey="subtitle"
                value={slide.subtitle}
                onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
                className="text-sm sm:text-[15.5px] lg:text-[16.5px] text-[#71676A] leading-relaxed max-w-xl"
              />
            )}
          </div>

          {/* Chapter Focus Roadmap (Clean Compact Cards) */}
          {meta && meta.topics.length > 0 && (
            <DraggableResizableBox
              blockId="section-roadmap"
              label="Lộ trình chương"
              className="stagger-2"
            >
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl">
                {meta.topics.map((topic, idx) => (
                  <li
                    key={`${topic}-${idx}`}
                    className="flex items-start gap-2.5 px-3 py-2 rounded-xl bg-[#F8F7F7]/90 border border-[#E9E2E3] text-xs sm:text-[13px] leading-snug text-[#241D1E]"
                  >
                    <span className="mt-0.5 w-6 h-6 rounded-lg bg-[#FCE8EC] text-[#C8102E] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                      0{idx + 1}
                    </span>
                    <EditableText
                      as="span"
                      styleKey={`sec-topic-${idx}`}
                      value={topic}
                      onCommit={(val) => {
                        const topics = meta.topics.map((t, i) => (i === idx ? val : t));
                        ctx?.onUpdateSlide({ ...slide, sectionMeta: { ...meta, topics } });
                      }}
                      className="font-medium text-[#241D1E]"
                    />
                  </li>
                ))}
              </ol>
            </DraggableResizableBox>
          )}
        </DraggableResizableBox>

        {/* Bottom Deck Progress Bar (Exact Mockup Detail — Real Progress %) */}
        <div className="pt-4 pb-4 flex items-center gap-3.5 max-w-md stagger-3 shrink-0">
          <div className="flex-1 h-2 rounded-full bg-[#E9E2E3] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#C8102E] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="font-mono text-sm font-extrabold text-[#241D1E] tabular-nums shrink-0">
            {progressPercent}%
          </span>
        </div>
      </div>

      {/* Right Curved Red Swoosh Photo Showcase (5 Columns) */}
      <div className="relative z-10 lg:col-span-5 h-full">
        <CurvedHeroVisualPanel
          imageUrl={backdropUrl}
          alt={slide.title}
          caption={`KIDO's Bakery · ${slide.chapterTitle}`}
        />
      </div>
    </div>
  );
};

export const ClosingQaLayout: React.FC<LayoutBaseProps> = ({ slide, customLogoUrl, customImages }) => {
  const ctx = useCanvasEditor();
  const closing = slide.closing;
  const backdropUrl = resolveBackdropUrl(slide, customImages);

  return (
    <div className="relative h-full w-full flex flex-col justify-between text-white p-5 lg:p-7 rounded-2xl overflow-hidden bg-[#8F1026]">
      {backdropUrl && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <img
            src={backdropUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-[0.12]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(155deg, rgba(200,16,46,0.92) 0%, rgba(143,16,38,0.96) 55%, rgba(98,10,26,0.98) 100%)',
            }}
          />
        </div>
      )}

      {/* Subtle Hairline Gold Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 border border-[#D9A441]/30 rounded-xl z-0"
      />

      {/* Top Banner */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2.5 border-b border-white/20 stagger-1 shrink-0">
        <div className="max-w-3xl">
          <EditableText
            as="p"
            styleKey="kicker"
            value={slide.kicker}
            onCommit={(kicker) => ctx?.onUpdateSlide({ ...slide, kicker })}
            className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F3D28B] mb-1"
          />
          <EditableText
            as="h2"
            styleKey="title"
            value={slide.title}
            onCommit={(title) => ctx?.onUpdateSlide({ ...slide, title })}
            className="font-extrabold text-2xl lg:text-[32px] leading-[1.15] tracking-tight text-white"
          />
          {slide.subtitle && (
            <EditableText
              as="p"
              styleKey="subtitle"
              value={slide.subtitle}
              onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
              className="mt-1 text-sm text-white/85 leading-snug"
            />
          )}
        </div>
        <FptLogo customLogoUrl={customLogoUrl} size="md" onDark />
      </div>

      {/* 3 or 4 Action Pillars / Management Lessons */}
      {closing && (
        <div
          className={`relative z-10 grid grid-cols-1 gap-3 my-2 stagger-2 shrink-0 ${
            closing.actionPillars.length === 4
              ? 'sm:grid-cols-2 lg:grid-cols-4'
              : 'md:grid-cols-3'
          }`}
        >
          {closing.actionPillars.map((pillar, idx) => (
            <DraggableResizableBox
              key={`${pillar.title}-${idx}`}
              blockId={`closing-pillar-${idx}`}
              label={`Trụ cột kết luận ${idx + 1}`}
            >
              <div className="h-full rounded-xl bg-white/[0.09] border border-white/20 overflow-hidden flex flex-col">
                <div className={`h-[3px] w-full ${ACCENT_TOP_BORDER[pillar.accent]}`} />
                <div className="px-3.5 py-2.5 flex-1">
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
                    className={`font-bold text-[13.5px] lg:text-[14.5px] leading-snug ${ACCENT_TEXT_ON_DARK[pillar.accent]}`}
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
                    className="mt-1 text-[11.5px] lg:text-[12px] text-white/90 leading-snug tabular-nums"
                  />
                </div>
              </div>
            </DraggableResizableBox>
          ))}
        </div>
      )}

      {/* Bottom: Core References & Q&A + Team */}
      {closing && (
        <div className="relative z-10 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2.5 border-t border-white/20 stagger-3 items-stretch">
          <div className="lg:col-span-8 min-h-0 flex flex-col justify-between gap-2">
            <div className="min-h-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F3D28B] mb-1.5 shrink-0">
                <BookOpen className="w-3.5 h-3.5 text-[#F3D28B]" />
                <span>Nguồn học thuật &amp; hồ sơ cốt lõi ({closing.references.length})</span>
              </div>
              <ul
                className={`grid gap-x-4 gap-y-1 text-white/90 ${
                  closing.references.length > 6
                    ? 'grid-cols-1 sm:grid-cols-2 text-[10.5px] lg:text-[11px] leading-snug'
                    : 'grid-cols-1 sm:grid-cols-2 text-xs leading-snug'
                }`}
              >
                {closing.references.map((ref, idx) => (
                  <li key={`${idx}-${ref}`} className="break-words">
                    <span className="text-[#F3D28B] font-mono mr-1">{idx + 1}.</span>
                    {ref}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-white/[0.08] border border-[#D9A441]/40 px-4 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <span className="text-xs lg:text-[13px] font-semibold text-white">
                Trân trọng cảm ơn TS. Nguyễn Lan Hương và Tập thể lớp — Mời đặt câu hỏi &amp; thảo luận (Q&amp;A)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D9A441] text-[#241D1E] font-mono text-[11px] font-extrabold uppercase tracking-wider shrink-0">
                Q&amp;A
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between bg-white/[0.08] rounded-xl p-3 border border-white/20">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F3D28B] mb-1.5">
                <Users className="w-3.5 h-3.5 text-[#F3D28B]" />
                <span>Nhóm 6 thực hiện ({closing.teamMembers.length} thành viên)</span>
              </div>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-white/95 leading-snug">
                {closing.teamMembers.map((member, idx) => (
                  <li key={idx} className="truncate">• {member}</li>
                ))}
              </ul>
            </div>
            <p className="mt-2 pt-1.5 border-t border-white/20 text-[10.5px] text-[#F3D28B] font-mono leading-snug">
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
            className="font-extrabold text-2xl lg:text-[32px] leading-[1.16] text-[#241D1E]"
          />
          {slide.subtitle ? (
            <EditableText
              as="p"
              styleKey="subtitle"
              value={slide.subtitle}
              onCommit={(subtitle) => ctx?.onUpdateSlide({ ...slide, subtitle })}
              className="mt-1 text-sm lg:text-base text-[#71676A] leading-snug"
            />
          ) : null}
        </DraggableResizableBox>
      )}

      {isEditMode && !hasBlocks && (
        <div
          data-testid="blank-slide-quick-insert"
          className="my-auto mx-auto w-full max-w-2xl rounded-2xl border border-dashed border-[#C8102E]/40 bg-white p-6 text-center shadow-xs"
        >
          <p className="font-bold text-lg text-[#241D1E]">
            Slide trắng tự do — Chọn phần tử để thêm ngay
          </p>
          <p className="mt-1 text-xs text-[#71676A]">
            Mọi phần tử sau khi chèn đều có thể kéo thả, đổi kích thước, sửa trực tiếp và hoàn tác bằng Ctrl+Z.
          </p>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              data-testid="blank-add-roster-table"
              onClick={() => onInsertTable?.('group-roster')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-[#F8F7F7] border border-[#E9E2E3] hover:border-[#C8102E] hover:bg-[#FCE8EC]/50 text-[#241D1E] transition-colors cursor-pointer"
            >
              <Table2 className="w-5 h-5 text-[#C8102E]" />
              <span className="text-xs font-semibold">Bảng Danh sách Nhóm</span>
            </button>

            <button
              type="button"
              data-testid="blank-add-custom-table"
              onClick={() => onInsertTable?.('blank')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-[#F8F7F7] border border-[#E9E2E3] hover:border-[#D9A441] hover:bg-amber-50/40 text-[#241D1E] transition-colors cursor-pointer"
            >
              <Table2 className="w-5 h-5 text-[#D9A441]" />
              <span className="text-xs font-semibold">Bảng trống tùy chỉnh</span>
            </button>

            <button
              type="button"
              data-testid="blank-add-bar-chart"
              onClick={() => onInsertChartPreset?.('grouped-bar')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-[#F8F7F7] border border-[#E9E2E3] hover:border-[#15803D] hover:bg-emerald-50/40 text-[#241D1E] transition-colors cursor-pointer"
            >
              <BarChart3 className="w-5 h-5 text-[#15803D]" />
              <span className="text-xs font-semibold">Biểu đồ Cột / Đường</span>
            </button>

            <button
              type="button"
              data-testid="blank-add-donut-chart"
              onClick={() => onInsertChartPreset?.('donut')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-[#F8F7F7] border border-[#E9E2E3] hover:border-[#C8102E] hover:bg-[#FCE8EC]/50 text-[#241D1E] transition-colors cursor-pointer"
            >
              <PieChart className="w-5 h-5 text-[#C8102E]" />
              <span className="text-xs font-semibold">Biểu đồ Donut tỷ trọng</span>
            </button>

            <button
              type="button"
              data-testid="blank-add-text"
              onClick={() => onInsertBlock?.('text')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-[#F8F7F7] border border-[#E9E2E3] hover:border-[#8F1026] hover:bg-[#FCE8EC]/40 text-[#241D1E] transition-colors cursor-pointer"
            >
              <Type className="w-5 h-5 text-[#8F1026]" />
              <span className="text-xs font-semibold">Ô văn bản mới</span>
            </button>

            <button
              type="button"
              data-testid="blank-add-image"
              onClick={() => onInsertBlock?.('image')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-[#F8F7F7] border border-[#E9E2E3] hover:border-[#D9A441] hover:bg-amber-50/40 text-[#241D1E] transition-colors cursor-pointer"
            >
              <ImagePlus className="w-5 h-5 text-[#D9A441]" />
              <span className="text-xs font-semibold">Khung hình ảnh</span>
            </button>
          </div>

          {onOpenIconGifPicker && (
            <button
              type="button"
              onClick={onOpenIconGifPicker}
              className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FCE8EC] hover:bg-[#C8102E] text-[#C8102E] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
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
