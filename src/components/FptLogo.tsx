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
    size === 'lg' ? 'h-14 lg:h-16' : size === 'sm' ? 'h-8' : 'h-10';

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
      ? 'w-14 h-14 lg:w-16 lg:h-16 p-1'
      : size === 'sm'
        ? 'w-9 h-9 p-0.5'
        : 'w-10 h-10 p-0.5';

  const brandTitleClass =
    size === 'lg'
      ? 'text-lg lg:text-[21px] font-extrabold tracking-tight'
      : size === 'sm'
        ? 'text-[13px] font-extrabold tracking-tight'
        : 'text-[15px] font-extrabold tracking-tight';

  const subLabelClass =
    size === 'lg'
      ? 'text-[11px] lg:text-xs font-semibold tracking-[0.01em]'
      : 'text-[11px] font-medium tracking-[0.01em]';

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}>
      <div
        className={`${badgeSizeClass} rounded-full bg-white flex items-center justify-center shrink-0 ${
          onDark
            ? 'ring-2 ring-[#D9A441]/60 shadow-[0_6px_18px_rgba(36,29,30,0.32)]'
            : 'ring-1.5 ring-[#C8102E]/45 shadow-xs'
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
          className={`${brandTitleClass} ${
            onDark ? 'text-white' : 'text-[#C8102E]'
          }`}
        >
          KIDO GROUP
        </span>
        <span
          className={`mt-1 ${subLabelClass} ${
            onDark ? 'text-[#FCE8EC]' : 'text-[#241D1E]'
          }`}
        >
          {size === 'lg' ? "KIDO's Bakery · Nhà máy Tân Thới Hiệp" : "KIDO's Bakery"}
        </span>
      </div>
    </div>
  );
};

export const KidoLogo = FptLogo;
