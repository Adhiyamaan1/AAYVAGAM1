import React from 'react';
import { Link } from 'react-router-dom';

export const Logo: React.FC<{ size?: number; showText?: boolean; to?: string }> = ({
  size = 36,
  showText = true,
  to = '/',
}) => {
  const content = (
    <div className="flex items-center gap-2.5 select-none cursor-pointer group">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform group-hover:scale-105"
      >
        <rect width="40" height="40" rx="12" fill="#0B8F68" />
        <path
          d="M13 10C13 15 27 15 27 20C27 25 13 25 13 30"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M27 10C27 15 13 15 13 20C13 25 27 25 27 30"
          stroke="#A7F3D0"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line x1="15" y1="13" x2="25" y2="13" stroke="#D9F8E8" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="15" y1="20" x2="25" y2="20" stroke="#D9F8E8" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="15" y1="27" x2="25" y2="27" stroke="#D9F8E8" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      {showText && (
        <div className="leading-tight">
          <span className="font-heading font-extrabold text-lg tracking-tight text-[#17212B] block group-hover:text-[#0B8F68] transition-colors">
            AAYVAGAM
          </span>
          <span className="text-[11px] font-medium text-[#0B8F68] block -mt-0.5">
            Biotech Digital Lab
          </span>
        </div>
      )}
    </div>
  );

  return to ? <Link to={to} className="inline-block">{content}</Link> : content;
};
