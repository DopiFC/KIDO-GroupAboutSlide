import React from 'react';

interface FptLogoProps {
  customLogoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  onDark?: boolean;
  className?: string;
}

export const FptLogo: React.FC<FptLogoProps> = ({
  customLogoUrl,
  size = 'md',
  onDark = false,
  className = '',
}) => {
  const heightClass =
    size === 'lg' ? 'h-16' : size === 'sm' ? 'h-7' : 'h-9';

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

  const svgWidth = size === 'lg' ? 186 : size === 'sm' ? 92 : 124;
  const svgHeight = size === 'lg' ? 60 : size === 'sm' ? 30 : 40;
  const subTextColor = onDark ? '#FDE68A' : '#5C3A21';
  const wordmarkColor = onDark ? '#FFFFFF' : '#C8102E';

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox="0 0 186 60"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Logo Tập đoàn KIDO"
      >
        {/* KIDO Crimson Emblem Crest */}
        <rect x="2" y="6" width="46" height="46" rx="12" fill="#C8102E" />
        {/* Warm Golden Bakery Crust Arc */}
        <path
          d="M11 42.5C19 46.5 31 46.5 39 42.5"
          stroke="#D99B26"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Crisp Geometric K Monogram */}
        <path
          d="M16 17H21.8V26.4L31.4 17H38.8L27.9 27.6L39.6 38.5H31.8L23.5 30.6L21.8 32.2V38.5H16V17Z"
          fill="#FFFFFF"
        />

        {/* KIDO Corporate Wordmark */}
        <text
          x="58"
          y="33"
          fill={wordmarkColor}
          fontFamily="Plus Jakarta Sans, Be Vietnam Pro, sans-serif"
          fontWeight="800"
          fontSize="26"
          letterSpacing="1.5"
        >
          KIDO
        </text>
        {/* Golden Accent Rule & Group Subtitle */}
        <rect x="58" y="38" width="26" height="2.6" rx="1.3" fill="#D99B26" />
        <text
          x="89"
          y="43"
          fill={subTextColor}
          fontFamily="Plus Jakarta Sans, Be Vietnam Pro, sans-serif"
          fontWeight="700"
          fontSize="10.5"
          letterSpacing="2.2"
        >
          GROUP
        </text>
      </svg>
    </div>
  );
};

export const KidoLogo = FptLogo;
