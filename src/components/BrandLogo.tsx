import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'light', size = 'md' }) => {
  const imgSize =
    size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';
  const titleColor = variant === 'light' ? 'text-[#FFFFFF]' : 'text-[#541E2B]';
  const subColor = variant === 'light' ? 'text-[#C5A46D]' : 'text-[#722F3E]';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${imgSize} shrink-0 overflow-hidden rounded-full border border-[#C5A46D]/70 bg-[#541E2B] shadow-md`}
      >
        <img
          src="/images/logo.jpg"
          alt="Just Eat Restaurant & Lounge Logo"
          className="h-full w-full object-cover scale-125"
        />
      </div>
      <div className="leading-none">
        <span
          className={`block font-serif text-lg sm:text-xl font-semibold tracking-[0.14em] uppercase ${titleColor}`}
        >
          JUST EAT
        </span>
        <span
          className={`mt-1 block text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase ${subColor}`}
        >
          Restaurant &amp; Lounge
        </span>
      </div>
    </div>
  );
};
