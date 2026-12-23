import React from 'react';

/** Minimalist crowned Lord Ganesha line-art emblem matching the luxury stationery aesthetic */
export const GaneshaEmblem: React.FC<{ className?: string }> = ({ className = 'w-12 h-11' }) => (
  <svg
    viewBox="0 0 100 84"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Tiny auspicious tilak crown */}
    <path
      d="M40 20L43 10L50 15L57 10L60 20"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="50" cy="6.5" r="2" fill="currentColor" opacity="0.8" />
    {/* Crown base band */}
    <path
      d="M38 22.5C43 20 57 20 62 22.5"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    {/* Left & Right ornate ears */}
    <path
      d="M37 28C28 24 18 28 19 37C20 45 27 49 34 49C36 49 37.5 47 38.5 44"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M63 28C72 24 82 28 81 37C80 45 73 49 66 49C64 49 62.5 47 61.5 44"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Forehead & trunk sweeping gracefully right */}
    <path
      d="M38.5 29C42 25 58 25 61.5 29C64 34 61 42 56.5 46C54 48.5 52 53 53 59C54 64 59 68 65 65C69 63 70 57.5 66 55C63.5 53.5 61 55.5 62 58"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Left cheek contour */}
    <path
      d="M38.5 29C36 35 39 43 44.5 47.5C47 49.5 47.5 54 47 59C46 67 52 74 61 73C68 72 72 67 72.5 61"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.88"
    />
    {/* Delicate tilak mark */}
    <path
      d="M50 28.5V35.5"
      stroke="#9E3276"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.8"
    />
    <circle cx="50" cy="39" r="1.4" fill="#9E3276" opacity="0.85" />
    {/* Graceful lotus accent dots on ears */}
    <path
      d="M26 34C27.5 36 29 38.5 28.5 42"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.55"
    />
    <path
      d="M74 34C72.5 36 71 38.5 71.5 42"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.55"
    />
  </svg>
);

/** Delicate gold filigree & berry diamond divider */
export const FloralDivider: React.FC<{ className?: string }> = ({ className = 'w-48' }) => (
  <div className={`flex items-center justify-center gap-3 mx-auto ${className}`} aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C69F76]/70 to-[#C69F76]" />
    <svg viewBox="0 0 36 18" className="w-8 h-4 text-[#C69F76] shrink-0" fill="none">
      <path
        d="M18 2C20.5 6.5 23 9 27 9C23 9 20.5 11.5 18 16C15.5 11.5 13 9 9 9C13 9 15.5 6.5 18 2Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="rgba(198,159,118,0.18)"
      />
      <circle cx="18" cy="9" r="2.1" fill="#9E3276" opacity="0.85" />
      <circle cx="4" cy="9" r="1.3" fill="currentColor" />
      <circle cx="32" cy="9" r="1.3" fill="currentColor" />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C69F76]/70 to-[#C69F76]" />
  </div>
);

/** Minimalist white dove silhouette for gently soaring sky animation */
export const DoveIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-4' }) => (
  <svg viewBox="0 0 40 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M2 16C8 14 14 11 20 5C19 10 21 12 24 12C29 12 34 8 38 4C36 11 31 16 24 17C19 18 14 20 10 22C12 18 9 16 2 16Z"
      fill="rgba(255,255,255,0.88)"
      stroke="rgba(139,109,133,0.45)"
      strokeWidth="0.7"
    />
  </svg>
);

/** Delicate lotus ornament for timeline nodes */
export const LotusMark: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 28 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M14 2C17 7 17 13 14 18C11 13 11 7 14 2Z"
      fill="#B85693"
      opacity="0.88"
    />
    <path
      d="M14 18C10 15 6 12 6 7C9.5 8 12.5 11.5 14 18Z"
      fill="#D794BE"
      opacity="0.8"
    />
    <path
      d="M14 18C18 15 22 12 22 7C18.5 8 15.5 11.5 14 18Z"
      fill="#D794BE"
      opacity="0.8"
    />
    <path
      d="M4 15C8 15.5 11.5 17 14 19.5C16.5 17 20 15.5 24 15C21 19 17.5 21 14 21C10.5 21 7 19 4 15Z"
      fill="#C69F76"
      opacity="0.75"
    />
  </svg>
);
