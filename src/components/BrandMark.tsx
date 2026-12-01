import React from 'react';

export function BrandMark({
  className = 'w-8 h-8',
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="40"
        height="40"
        rx="11"
        fill={inverted ? '#FFFFFF' : '#4C1D95'}
      />
      <path
        d="M12 29V11H21.5C25.09 11 27.5 13.15 27.5 16.4C27.5 19.05 25.85 20.9 23.15 21.55L28 29H23.6L19.35 22.05H15.8V29H12ZM15.8 18.85H21.05C22.7 18.85 23.7 17.95 23.7 16.5C23.7 15.05 22.7 14.15 21.05 14.15H15.8V18.85Z"
        fill={inverted ? '#4C1D95' : '#FFFFFF'}
      />
      <circle
        cx="30"
        cy="11"
        r="3"
        fill={inverted ? '#7C3AED' : '#C4B5FD'}
      />
    </svg>
  );
}
