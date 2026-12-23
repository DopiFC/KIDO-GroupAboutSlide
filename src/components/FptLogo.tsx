import React from 'react';

interface FptLogoProps {
  customLogoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  onDark?: boolean;
  className?: string;
}

const OFFICIAL_KIDO_LOGO_SRC = './images/kido_group_logo.png';

export const FptLogo: React.FC<FptLogoProps> = ({
  customLogoUrl,
  size = 'md',
  onDark = false,
  className = '',
}) => {
  const heightClass =
    size === 'lg' ? 'h-16' : size === 'sm' ? 'h-8' : 'h-10';

  if (customLogoUrl) {
    return (
      <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
        <img
          src={customLogoUrl}
          alt="Logo Tập đoàn KIDO"
          referrerPolicy="no-referrer"
          className={`${heightClass} w-auto max-w-[200px] object-contain`}
        />
      </div>
    );
  }

  const badgeSizeClass =
    size === 'lg'
      ? 'w-16 h-16 lg:w-[74px] lg:h-[74px] p-1'
      : size === 'sm'
        ? 'w-8 h-8 p-0.5'
        : 'w-11 h-11 p-0.5';

  const brandTitleClass =
    size === 'lg'
      ? 'text-lg lg:text-xl font-extrabold tracking-tight'
      : size === 'sm'
        ? 'text-[13px] font-extrabold tracking-tight'
        : 'text-sm font-extrabold tracking-tight';

  const subLabelClass =
    size === 'lg'
      ? 'text-[11px] lg:text-xs font-semibold tracking-wide'
      : 'text-[10px] font-semibold tracking-wide';

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}>
      <div
        className={`${badgeSizeClass} rounded-full bg-white flex items-center justify-center shrink-0 ${
          onDark
            ? 'ring-2 ring-white/25 shadow-[0_4px_14px_rgba(0,0,0,0.28)]'
            : 'ring-1 ring-[#E8E1D9] shadow-xs'
        }`}
      >
        <img
          src={OFFICIAL_KIDO_LOGO_SRC}
          alt="Logo chính thức KIDO GROUP"
          draggable={false}
          className="w-full h-full object-contain rounded-full"
        />
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`font-display ${brandTitleClass} ${
            onDark ? 'text-white' : 'text-[#C8102E]'
          }`}
        >
          KIDO GROUP
        </span>
        <span
          className={`mt-0.5 ${subLabelClass} ${
            onDark ? 'text-[#FCD34D]' : 'text-[#5C3A21]'
          }`}
        >
          {size === 'lg' ? "KIDO's Bakery · Nhà máy Tân Thới Hiệp" : "KIDO's Bakery"}
        </span>
      </div>
    </div>
  );
};

export const KidoLogo = FptLogo;
