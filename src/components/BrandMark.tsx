import React from 'react';

interface BrandMarkProps {
  className?: string;
  variant?: 'light' | 'dark';
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'w-8 h-8',
  variant = 'dark',
}) => {
  const strokeColor = variant === 'light' ? '#D4B475' : '#B8934A';
  const fillColor = variant === 'light' ? '#FAF6EE' : '#1A3324';

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer subtle kolam diamond frame */}
      <rect
        x="20"
        y="3"
        width="24"
        height="24"
        rx="2"
        transform="rotate(45 20 3)"
        stroke={strokeColor}
        strokeWidth="1.25"
      />
      {/* Traditional South Indian brass lamp / lotus silhouette */}
      <path
        d="M20 9.5C21.8 12.2 22.8 14.3 22.8 16.1C22.8 17.7 21.5 19 20 19C18.5 19 17.2 17.7 17.2 16.1C17.2 14.3 18.2 12.2 20 9.5Z"
        stroke={strokeColor}
        strokeWidth="1.35"
        fill={fillColor}
        fillOpacity="0.15"
      />
      <path
        d="M12.5 22.5H27.5C26.2 25.4 23.4 27 20 27C16.6 27 13.8 25.4 12.5 22.5Z"
        stroke={strokeColor}
        strokeWidth="1.35"
      />
      <path d="M16 30.5H24" stroke={strokeColor} strokeWidth="1.35" strokeLinecap="round" />
      <path d="M20 27V30.5" stroke={strokeColor} strokeWidth="1.35" />
    </svg>
  );
};
