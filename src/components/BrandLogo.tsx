import React from 'react';
import { SITE_NAME } from '../lib/seo';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
  textClassName?: string;
}

const SIZE_MAP = {
  sm: { img: 'h-7 w-7', text: 'text-lg' },
  md: { img: 'h-9 w-9', text: 'text-xl sm:text-[23px]' },
  lg: { img: 'h-12 w-12', text: 'text-3xl' },
  xl: { img: 'h-16 w-16', text: 'text-4xl' },
};

/** Crowned pomegranate, with the wordmark beside it when showText is set. */
export function BrandLogo({ size = 'md', showText = false, className = '', textClassName = '' }: BrandLogoProps) {
  const config = SIZE_MAP[size];
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src="/brand/mark.svg" alt={showText ? '' : SITE_NAME} width={48} height={48} className={`${config.img} shrink-0`} loading="eager" />
      {showText && (
        <span className={`brand-wordmark whitespace-nowrap font-bold leading-none text-text-primary ${config.text} ${textClassName}`}>
          {SITE_NAME}
        </span>
      )}
    </span>
  );
}
