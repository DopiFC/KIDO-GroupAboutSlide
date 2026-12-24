import React from 'react';
import type { BoxStyleVariant } from '../types/presentation';

export interface BoxStyleOption {
  id: BoxStyleVariant;
  label: string;
  shortDesc: string;
  previewAccent: string;
}

export const BOX_STYLE_OPTIONS: readonly BoxStyleOption[] = [
  {
    id: 'kpi-highlight',
    label: 'KPI Corporate Card',
    shortDesc: 'Đường nhấn Đỏ KIDO trên đầu thẻ, số nổi bật kèm con dấu tăng/giảm ▲▼',
    previewAccent: '#C8102E',
  },
  {
    id: 'insight-callout',
    label: 'Insight Callout Box',
    shortDesc: 'Nền xám sáng #F8F7F7, đường nhấn Vàng Gold trên đỉnh kèm biểu tượng nhận định',
    previewAccent: '#D9A441',
  },
  {
    id: 'structured-card',
    label: 'Structured White Card',
    shortDesc: 'Thẻ trắng sắc nét #FFFFFF, viền mỏng #E9E2E3 thanh lịch chuẩn doanh nghiệp',
    previewAccent: '#8F1026',
  },
  {
    id: 'comparison-risk',
    label: 'Comparison / Risk Card',
    shortDesc: 'Tương phản rõ Điểm mạnh vs Điểm cải tiến, Chuẩn đạt vs Sai lệch',
    previewAccent: '#C8102E',
  },
  {
    id: 'financial-table',
    label: 'Data Table Box',
    shortDesc: 'Header Đỏ Đậm KIDO #8F1026 chữ trắng, đường kẻ mảnh #E9E2E3, số thẳng cột',
    previewAccent: '#8F1026',
  },
] as const;

export type BoxAccent = 'blue' | 'orange' | 'green' | 'navy';

export const ACCENT_HEX: Record<BoxAccent, string> = {
  blue: '#C8102E',
  orange: '#D9A441',
  green: '#15803D',
  navy: '#8F1026',
};

const TINT_BG: Record<BoxAccent, string> = {
  blue: 'bg-[#F8F7F7]',
  orange: 'bg-[#F8F7F7]',
  green: 'bg-[#F6FBF8]',
  navy: 'bg-[#F8F7F7]',
};

const TOP_HAIRLINE: Record<BoxAccent, string> = {
  blue: 'border-t-2 border-t-[#C8102E]',
  orange: 'border-t-2 border-t-[#D9A441]',
  green: 'border-t-2 border-t-[#15803D]',
  navy: 'border-t-2 border-t-[#8F1026]',
};

const HEADER_GRADIENT: Record<BoxAccent, string> = {
  blue: 'bg-gradient-to-r from-[#FCE8EC]/70 via-transparent to-transparent border-b border-[#E9E2E3]',
  orange: 'bg-gradient-to-r from-[#D9A441]/[0.12] via-transparent to-transparent border-b border-[#E9E2E3]',
  green: 'bg-gradient-to-r from-[#15803D]/[0.07] via-transparent to-transparent border-b border-[#E9E2E3]',
  navy: 'bg-gradient-to-r from-[#8F1026]/[0.07] via-transparent to-transparent border-b border-[#E9E2E3]',
};

const ICON_BADGE_BG: Record<BoxAccent, string> = {
  blue: 'bg-[#FCE8EC] border border-[#C8102E]/20',
  orange: 'bg-[#D9A441]/15 border border-[#D9A441]/30',
  green: 'bg-[#15803D]/[0.08] border border-[#15803D]/20',
  navy: 'bg-[#FCE8EC] border border-[#8F1026]/20',
};

export interface ExecutiveBoxChrome {
  containerClass: string;
  showTopBar: boolean;
  headerBgClass: string;
  iconBadgeClass: string;
}

/**
 * Returns Tailwind classes implementing the 5 KIDO Corporate Modern Red Box styles.
 */
export function getExecutiveBoxChrome(
  boxStyle: BoxStyleVariant | undefined,
  accent: BoxAccent,
  defaultVariant: BoxStyleVariant = 'structured-card'
): ExecutiveBoxChrome {
  const effective = boxStyle ?? defaultVariant;

  switch (effective) {
    case 'kpi-highlight':
      return {
        containerClass:
          'rounded-2xl bg-white border border-[#E9E2E3] shadow-[0_2px_10px_rgba(36,29,30,0.04)] hover:shadow-[0_10px_24px_-10px_rgba(200,16,46,0.14)]',
        showTopBar: true,
        headerBgClass: '',
        iconBadgeClass: ICON_BADGE_BG[accent],
      };

    case 'insight-callout':
      return {
        containerClass: `rounded-2xl ${TINT_BG[accent]} border border-[#E9E2E3] ${TOP_HAIRLINE[accent]} shadow-[0_1px_4px_rgba(36,29,30,0.03)]`,
        showTopBar: false,
        headerBgClass: '',
        iconBadgeClass: 'bg-white border border-[#E9E2E3]',
      };

    case 'comparison-risk':
      return {
        containerClass:
          accent === 'orange'
            ? 'rounded-2xl bg-white border border-[#D9A441]/45 shadow-[0_3px_12px_rgba(217,164,65,0.08)]'
            : accent === 'green'
              ? 'rounded-2xl bg-white border border-[#15803D]/30 shadow-[0_3px_12px_rgba(21,128,61,0.06)]'
              : accent === 'navy'
                ? 'rounded-2xl bg-white border border-[#8F1026]/30 shadow-[0_3px_12px_rgba(143,16,38,0.07)]'
                : 'rounded-2xl bg-white border border-[#C8102E]/30 shadow-[0_3px_12px_rgba(200,16,46,0.07)]',
        showTopBar: true,
        headerBgClass: HEADER_GRADIENT[accent],
        iconBadgeClass: 'bg-[#F8F7F7] border border-[#E9E2E3]',
      };

    case 'financial-table':
      return {
        containerClass:
          'rounded-2xl bg-white border border-[#E9E2E3] shadow-[0_3px_14px_rgba(36,29,30,0.05)]',
        showTopBar: true,
        headerBgClass: HEADER_GRADIENT[accent],
        iconBadgeClass: ICON_BADGE_BG[accent],
      };

    case 'structured-card':
    default:
      return {
        containerClass:
          'rounded-2xl bg-white border border-[#E9E2E3] shadow-[0_1px_3px_rgba(36,29,30,0.03),0_8px_20px_-12px_rgba(36,29,30,0.08)] hover:shadow-[0_12px_24px_-12px_rgba(200,16,46,0.12)]',
        showTopBar: true,
        headerBgClass: HEADER_GRADIENT[accent],
        iconBadgeClass: ICON_BADGE_BG[accent],
      };
  }
}

export function classifyTrendDirection(rawText: string): 'up' | 'down' | 'neutral' {
  const t = rawText.trim();
  if (!t) return 'neutral';
  if (/^[▲↑+]|\s\+\d|tăng\s*\+?\d|cagr\s*\+/i.test(t)) return 'up';
  if (/^[▼↓\-−]|\s[\-−]\d|giảm\s*[\-−]?\d|âm\s|co hẹp/i.test(t)) return 'down';
  return 'neutral';
}

interface TrendDeltaBadgeProps {
  text: string;
  children?: React.ReactNode;
}

export const TrendDeltaBadge: React.FC<TrendDeltaBadgeProps> = ({ text, children }) => {
  const dir = classifyTrendDirection(text);
  const alreadyHasArrow = /^[▲▼↑↓]/.test(text.trim());

  if (dir === 'up') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-[#15803D]/25 text-[#15803D] text-[11px] font-mono font-semibold tabular-nums">
        {!alreadyHasArrow && <span aria-hidden="true">▲</span>}
        <span>{children ?? text}</span>
      </span>
    );
  }

  if (dir === 'down') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FCE8EC] border border-[#C8102E]/25 text-[#C8102E] text-[11px] font-mono font-semibold tabular-nums">
        {!alreadyHasArrow && <span aria-hidden="true">▼</span>}
        <span>{children ?? text}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F8F7F7] border border-[#D9A441]/45 text-[#71676A] text-[11px] font-mono font-medium tabular-nums">
      <span>{children ?? text}</span>
    </span>
  );
};
