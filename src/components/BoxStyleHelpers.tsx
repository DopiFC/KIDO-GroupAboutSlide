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
    label: 'KPI Highlight Box',
    shortDesc: 'Thanh nhấn màu KIDO phía trên, số nổi bật kèm badge tăng/giảm ▲▼',
    previewAccent: '#C8102E',
  },
  {
    id: 'insight-callout',
    label: 'Insight / Callout Box',
    shortDesc: 'Nền kem ấm nhẹ, viền trái 4px nổi bật kèm icon nhận định',
    previewAccent: '#D99B26',
  },
  {
    id: 'structured-card',
    label: 'Structured Content Card',
    shortDesc: 'Bo góc 16px, bóng đổ đa tầng nhẹ, tiêu đề chuyển sắc tinh tế',
    previewAccent: '#5C3A21',
  },
  {
    id: 'comparison-risk',
    label: 'Comparison / Risk Card',
    shortDesc: 'Tương phản rõ Điểm mạnh vs Điểm cải tiến, Chuẩn đạt vs Sai lệch',
    previewAccent: '#D71920',
  },
  {
    id: 'financial-table',
    label: 'Data Table Box',
    shortDesc: 'Header đỏ KIDO #C8102E chữ trắng, sọc zebra, tabular-nums thẳng cột',
    previewAccent: '#C8102E',
  },
] as const;

export type BoxAccent = 'blue' | 'orange' | 'green' | 'navy';

export const ACCENT_HEX: Record<BoxAccent, string> = {
  blue: '#C8102E',
  orange: '#D99B26',
  green: '#15803D',
  navy: '#5C3A21',
};

const TINT_BG: Record<BoxAccent, string> = {
  blue: 'bg-rose-50/75',
  orange: 'bg-amber-50/80',
  green: 'bg-emerald-50/75',
  navy: 'bg-[#FAF6F0]',
};

const LEFT_BORDER: Record<BoxAccent, string> = {
  blue: 'border-l-4 border-l-[#C8102E]',
  orange: 'border-l-4 border-l-[#D99B26]',
  green: 'border-l-4 border-l-[#15803D]',
  navy: 'border-l-4 border-l-[#5C3A21]',
};

const HEADER_GRADIENT: Record<BoxAccent, string> = {
  blue: 'bg-gradient-to-r from-[#C8102E]/10 via-[#C8102E]/4 to-transparent',
  orange: 'bg-gradient-to-r from-[#D99B26]/14 via-[#D99B26]/5 to-transparent',
  green: 'bg-gradient-to-r from-[#15803D]/12 via-[#15803D]/4 to-transparent',
  navy: 'bg-gradient-to-r from-[#5C3A21]/10 via-[#5C3A21]/4 to-transparent',
};

const ICON_BADGE_BG: Record<BoxAccent, string> = {
  blue: 'bg-[#C8102E]/10 border border-[#C8102E]/20',
  orange: 'bg-[#D99B26]/14 border border-[#D99B26]/28',
  green: 'bg-[#15803D]/10 border border-[#15803D]/20',
  navy: 'bg-[#5C3A21]/10 border border-[#5C3A21]/20',
};

export interface ExecutiveBoxChrome {
  containerClass: string;
  showTopBar: boolean;
  headerBgClass: string;
  iconBadgeClass: string;
}

/**
 * Returns Tailwind classes implementing the 5 Corporate Clean executive Box styles
 * tailored to the KIDO Bakery light-mode identity.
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
          'rounded-2xl bg-white border border-[#E8E1D9] shadow-[0_2px_8px_rgba(92,58,33,0.05),0_1px_2px_rgba(30,41,59,0.04)] hover:shadow-[0_8px_20px_rgba(200,16,46,0.09)]',
        showTopBar: true,
        headerBgClass: '',
        iconBadgeClass: ICON_BADGE_BG[accent],
      };

    case 'insight-callout':
      return {
        containerClass: `rounded-2xl ${TINT_BG[accent]} border border-[#E8E1D9] ${LEFT_BORDER[accent]} shadow-xs`,
        showTopBar: false,
        headerBgClass: '',
        iconBadgeClass: 'bg-white shadow-xs border border-[#E8E1D9]',
      };

    case 'comparison-risk':
      return {
        containerClass:
          accent === 'orange'
            ? 'rounded-2xl bg-gradient-to-b from-amber-50/70 to-white border border-[#D99B26]/35 shadow-[0_3px_10px_rgba(217,155,38,0.08)]'
            : accent === 'green'
              ? 'rounded-2xl bg-gradient-to-b from-emerald-50/65 to-white border border-[#15803D]/30 shadow-[0_3px_10px_rgba(21,128,61,0.07)]'
              : accent === 'navy'
                ? 'rounded-2xl bg-gradient-to-b from-[#FAF6F0] to-white border border-[#5C3A21]/25 shadow-[0_3px_10px_rgba(92,58,33,0.07)]'
                : 'rounded-2xl bg-gradient-to-b from-rose-50/65 to-white border border-[#C8102E]/25 shadow-[0_3px_10px_rgba(200,16,46,0.07)]',
        showTopBar: true,
        headerBgClass: HEADER_GRADIENT[accent],
        iconBadgeClass: 'bg-white border border-[#E8E1D9] shadow-xs',
      };

    case 'financial-table':
      return {
        containerClass:
          'rounded-2xl bg-white border border-[#C8102E]/22 shadow-[0_4px_14px_rgba(92,58,33,0.06)]',
        showTopBar: true,
        headerBgClass: HEADER_GRADIENT[accent],
        iconBadgeClass: ICON_BADGE_BG[accent],
      };

    case 'structured-card':
    default:
      return {
        containerClass:
          'rounded-[16px] bg-white border border-[#E8E1D9] shadow-[0_1px_2px_rgba(30,41,59,0.04),0_6px_16px_rgba(92,58,33,0.045)] hover:shadow-[0_10px_24px_rgba(200,16,46,0.08)]',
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
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-[#15803D]/30 text-[#15803D] text-[11px] font-mono font-bold tabular-nums">
        {!alreadyHasArrow && <span aria-hidden="true">▲</span>}
        <span>{children ?? text}</span>
      </span>
    );
  }

  if (dir === 'down') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-[#C8102E]/30 text-[#C8102E] text-[11px] font-mono font-bold tabular-nums">
        {!alreadyHasArrow && <span aria-hidden="true">▼</span>}
        <span>{children ?? text}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF6F0] border border-[#E8E1D9] text-[#5C3A21] text-[11px] font-mono font-semibold tabular-nums">
      <span>{children ?? text}</span>
    </span>
  );
};
