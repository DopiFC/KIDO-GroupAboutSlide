import React, { useContext } from 'react';
import type { ExecutiveIconKey } from '../types/presentation';
import { ExportStaticContext } from './AnimatedNumber';

export interface ExecutiveIconMeta {
  key: ExecutiveIconKey;
  label: string;
  category: string;
  defaultColor: string;
  description: string;
}

export const EXECUTIVE_ICON_CATALOG: readonly ExecutiveIconMeta[] = [
  {
    key: 'growth-trend',
    label: 'Tăng trưởng & Năng suất',
    category: 'Hiệu quả',
    defaultColor: '#15803D',
    description: 'Biểu trưng cải tiến chất lượng, năng suất và tăng trưởng ổn định',
  },
  {
    key: 'bar-chart',
    label: 'Biểu đồ KPI',
    category: 'Đo lường',
    defaultColor: '#C8102E',
    description: 'Phân tích chỉ số chất lượng, tỷ lệ đạt chuẩn và hiệu suất chuỗi cung ứng',
  },
  {
    key: 'risk-alert',
    label: 'Cảnh báo rủi ro',
    category: 'Kiểm soát',
    defaultColor: '#D99B26',
    description: 'Điểm kiểm soát tới hạn CCP, lỗi quy trình và cảnh báo tồn kho',
  },
  {
    key: 'ai-chip',
    label: 'Công nghệ & Tự động hóa',
    category: 'Vận hành',
    defaultColor: '#C8102E',
    description: 'Dây chuyền sản xuất bánh tự động, cảm biến nhiệt độ & truy xuất nguồn gốc',
  },
  {
    key: 'globe-network',
    label: 'Mạng lưới cung ứng',
    category: 'Chuỗi cung ứng',
    defaultColor: '#5C3A21',
    description: 'Kết nối nhà cung cấp nguyên liệu, kho lạnh và hệ thống phân phối',
  },
  {
    key: 'shield-check',
    label: 'An toàn & Chuẩn QC',
    category: 'Chất lượng',
    defaultColor: '#15803D',
    description: 'Chứng nhận ISO 22000, HACCP, vệ sinh an toàn thực phẩm và kiểm định',
  },
  {
    key: 'cash-flow',
    label: 'Luân chuyển & Tồn kho',
    category: 'Chuỗi cung ứng',
    defaultColor: '#D99B26',
    description: 'Vòng quay nguyên liệu, tồn kho FEFO/FIFO và tối ưu chi phí chất lượng',
  },
  {
    key: 'target-goal',
    label: 'Mục tiêu & Giải pháp',
    category: 'Chiến lược',
    defaultColor: '#C8102E',
    description: 'KPI trọng tâm, chuẩn hóa quy trình và giải pháp cải tiến liên tục',
  },
  {
    key: 'building-corp',
    label: 'Tập đoàn KIDO',
    category: 'Doanh nghiệp',
    defaultColor: '#5C3A21',
    description: 'Hệ thống nhà máy, trung tâm phân phối và vận hành ngành hàng bánh',
  },
  {
    key: 'award-star',
    label: 'Chuẩn mực thương hiệu',
    category: 'Điểm nhấn',
    defaultColor: '#D99B26',
    description: 'Uy tín thương hiệu thực phẩm, chất lượng sản phẩm và sự hài lòng khách hàng',
  },
] as const;

export const FPT_ICON_COLORS = [
  { label: 'Đỏ KIDO', hex: '#C8102E' },
  { label: 'Vàng Bánh Nướng', hex: '#D99B26' },
  { label: 'Nâu Cacao', hex: '#5C3A21' },
  { label: 'Xanh Đạt Chuẩn', hex: '#15803D' },
] as const;

export const KIDO_ICON_COLORS = FPT_ICON_COLORS;

/** Auto-pick the most relevant executive icon based on Vietnamese supply chain & quality keywords */
export function pickSemanticIconForText(text: string): ExecutiveIconKey {
  const lower = text.toLowerCase();
  if (/rủi ro|cảnh báo|áp lực|suy giảm|thách thức|lỗi|hỏng|\bccp\b|hết hạn|biến động|giảm/.test(lower)) {
    return 'risk-alert';
  }
  if (/dây chuyền|tự động|công nghệ|cảm biến|truy xuất|mã qr|số hóa|erp|thiết bị/.test(lower)) {
    return 'ai-chip';
  }
  if (/tồn kho|luân chuyển|fifo|fefo|chi phí|vòng quay|dòng chảy|vận chuyển/.test(lower)) {
    return 'cash-flow';
  }
  if (/chuỗi cung ứng|phân phối|nhà cung cấp|logistics|mạng lưới|đại lý|xuất khẩu/.test(lower)) {
    return 'globe-network';
  }
  if (/an toàn|chất lượng|haccp|iso|qc|qa|kiểm định|kiểm soát|vệ sinh|đạt chuẩn|bảo quản/.test(lower)) {
    return 'shield-check';
  }
  if (/mục tiêu|kế hoạch|khuyến nghị|giải pháp|cải tiến|chiến lược|đề xuất/.test(lower)) {
    return 'target-goal';
  }
  if (/tăng trưởng|năng suất|hiệu suất|vượt|tỷ lệ|hiệu quả|doanh thu/.test(lower)) {
    return 'growth-trend';
  }
  if (/nhà máy|tập đoàn|kido|cơ cấu|hệ thống|vận hành|ngành hàng bánh/.test(lower)) {
    return 'building-corp';
  }
  if (/dẫn đầu|vị thế|uy tín|thành tựu|thương hiệu|kết luận|khách hàng/.test(lower)) {
    return 'award-star';
  }
  return 'bar-chart';
}

interface ExecutiveIconProps {
  iconKey: ExecutiveIconKey;
  color?: string;
  size?: number;
  animated?: boolean;
  className?: string;
}

export const ExecutiveIcon: React.FC<ExecutiveIconProps> = ({
  iconKey,
  color,
  size = 24,
  animated = true,
  className = '',
}) => {
  const isStaticExport = useContext(ExportStaticContext);
  const shouldAnimate = animated && !isStaticExport;
  const meta = EXECUTIVE_ICON_CATALOG.find((i) => i.key === iconKey) ?? EXECUTIVE_ICON_CATALOG[0];
  const strokeColor = color || meta.defaultColor;

  const renderGlyph = () => {
    switch (iconKey) {
      case 'growth-trend':
        return (
          <>
            <path
              d="M4 19.5H20"
              stroke={strokeColor}
              strokeWidth="1.75"
              strokeLinecap="round"
              opacity="0.35"
            />
            <path
              d="M5 15.5L9.5 11L13 13.5L19 7"
              stroke={strokeColor}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={shouldAnimate ? 'icon-anim-float' : ''}
            />
            <path
              d="M15 7H19V11"
              stroke={strokeColor}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={shouldAnimate ? 'icon-anim-float' : ''}
            />
            <circle
              cx="19"
              cy="7"
              r="2"
              fill={strokeColor}
              className={shouldAnimate ? 'icon-anim-pulse' : ''}
            />
          </>
        );

      case 'bar-chart':
        return (
          <>
            <line
              x1="3.5"
              y1="20"
              x2="20.5"
              y2="20"
              stroke={strokeColor}
              strokeWidth="1.75"
              strokeLinecap="round"
              opacity="0.35"
            />
            <rect
              x="5"
              y="12"
              width="3.2"
              height="7"
              rx="1.2"
              fill={strokeColor}
              opacity="0.55"
              className={shouldAnimate ? 'icon-anim-bar-1' : ''}
            />
            <rect
              x="10.4"
              y="8.5"
              width="3.2"
              height="10.5"
              rx="1.2"
              fill={strokeColor}
              opacity="0.8"
              className={shouldAnimate ? 'icon-anim-bar-2' : ''}
            />
            <rect
              x="15.8"
              y="5"
              width="3.2"
              height="14"
              rx="1.2"
              fill={strokeColor}
              className={shouldAnimate ? 'icon-anim-bar-3' : ''}
            />
          </>
        );

      case 'risk-alert':
        return (
          <>
            <path
              d="M12 3.8L20.4 18.8C20.8 19.5 20.3 20.3 19.5 20.3H4.5C3.7 20.3 3.2 19.5 3.6 18.8L12 3.8Z"
              fill={strokeColor}
              fillOpacity="0.12"
              stroke={strokeColor}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <line
              x1="12"
              y1="9.5"
              x2="12"
              y2="14.2"
              stroke={strokeColor}
              strokeWidth="2.1"
              strokeLinecap="round"
              className={shouldAnimate ? 'icon-anim-pulse' : ''}
            />
            <circle
              cx="12"
              cy="17.2"
              r="1.2"
              fill={strokeColor}
              className={shouldAnimate ? 'icon-anim-pulse' : ''}
            />
          </>
        );

      case 'ai-chip':
        return (
          <>
            <rect
              x="7"
              y="7"
              width="10"
              height="10"
              rx="2.2"
              fill={strokeColor}
              fillOpacity="0.12"
              stroke={strokeColor}
              strokeWidth="1.9"
            />
            <rect
              x="10"
              y="10"
              width="4"
              height="4"
              rx="0.8"
              fill={strokeColor}
              className={shouldAnimate ? 'icon-anim-pulse' : ''}
            />
            <path
              d="M9.5 3.5V6.5M14.5 3.5V6.5M9.5 17.5V20.5M14.5 17.5V20.5M3.5 9.5H6.5M3.5 14.5H6.5M17.5 9.5H20.5M17.5 14.5H20.5"
              stroke={strokeColor}
              strokeWidth="1.75"
              strokeLinecap="round"
              opacity="0.8"
            />
          </>
        );

      case 'globe-network':
        return (
          <g className={shouldAnimate ? 'icon-anim-float' : ''}>
            <circle
              cx="12"
              cy="12"
              r="8.2"
              fill={strokeColor}
              fillOpacity="0.08"
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            <ellipse
              cx="12"
              cy="12"
              rx="3.8"
              ry="8.2"
              stroke={strokeColor}
              strokeWidth="1.5"
              opacity="0.8"
            />
            <path
              d="M4.2 9.5H19.8M4.2 14.5H19.8"
              stroke={strokeColor}
              strokeWidth="1.4"
              opacity="0.7"
            />
            <circle
              cx="18.2"
              cy="6.8"
              r="1.8"
              fill={strokeColor}
              className={shouldAnimate ? 'icon-anim-pulse' : ''}
            />
          </g>
        );

      case 'shield-check':
        return (
          <>
            <path
              d="M12 3.2L19.2 6.2V11.6C19.2 16.1 16.2 19.6 12 21C7.8 19.6 4.8 16.1 4.8 11.6V6.2L12 3.2Z"
              fill={strokeColor}
              fillOpacity="0.12"
              stroke={strokeColor}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M8.8 12.2L11 14.5L15.6 9.8"
              stroke={strokeColor}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={shouldAnimate ? 'icon-anim-pulse' : ''}
            />
          </>
        );

      case 'cash-flow':
        return (
          <>
            <path
              d="M4.5 9.5C5.6 6.4 8.6 4.5 12 4.5C15.5 4.5 18.4 6.6 19.3 9.8"
              stroke={strokeColor}
              strokeWidth="1.9"
              strokeLinecap="round"
              className={shouldAnimate ? 'icon-anim-pulse' : ''}
            />
            <path
              d="M17.2 8.2L19.5 10L20.7 7.3"
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M19.5 14.5C18.4 17.6 15.4 19.5 12 19.5C8.5 19.5 5.6 17.4 4.7 14.2"
              stroke={strokeColor}
              strokeWidth="1.9"
              strokeLinecap="round"
              opacity="0.75"
            />
            <path
              d="M6.8 15.8L4.5 14L3.3 16.7"
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.75"
            />
            <circle cx="12" cy="12" r="3.4" fill={strokeColor} fillOpacity="0.16" stroke={strokeColor} strokeWidth="1.6" />
          </>
        );

      case 'target-goal':
        return (
          <>
            <circle
              cx="12"
              cy="12"
              r="8.2"
              stroke={strokeColor}
              strokeWidth="1.7"
              opacity="0.35"
            />
            <circle
              cx="12"
              cy="12"
              r="5.2"
              stroke={strokeColor}
              strokeWidth="1.8"
              opacity="0.75"
            />
            <circle
              cx="12"
              cy="12"
              r="2.2"
              fill={strokeColor}
              className={shouldAnimate ? 'icon-anim-pulse' : ''}
            />
            <path
              d="M15.8 8.2L20 4M20 4H16.8M20 4V7.2"
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={shouldAnimate ? 'icon-anim-float' : ''}
            />
          </>
        );

      case 'building-corp':
        return (
          <>
            <rect
              x="4.5"
              y="4"
              width="9.5"
              height="16.5"
              rx="1.6"
              fill={strokeColor}
              fillOpacity="0.1"
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            <path
              d="M14 9.5H19.5V20.5H14"
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M7.5 8H11M7.5 11.5H11M7.5 15H11M16.5 13H17.5M16.5 16.5H17.5"
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinecap="round"
              className={shouldAnimate ? 'icon-anim-pulse' : ''}
            />
          </>
        );

      case 'award-star':
        return (
          <g className={shouldAnimate ? 'icon-anim-float' : ''}>
            <circle
              cx="12"
              cy="9.5"
              r="5.6"
              fill={strokeColor}
              fillOpacity="0.14"
              stroke={strokeColor}
              strokeWidth="1.9"
            />
            <path
              d="M12 6.6L12.9 8.5L15 8.8L13.5 10.2L13.9 12.2L12 11.2L10.1 12.2L10.5 10.2L9 8.8L11.1 8.5L12 6.6Z"
              fill={strokeColor}
            />
            <path
              d="M8.8 14.3L7.6 20.5L12 18.3L16.4 20.5L15.2 14.3"
              stroke={strokeColor}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {renderGlyph()}
    </svg>
  );
};
