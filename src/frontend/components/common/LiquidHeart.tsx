'use client';

import React, { useId } from 'react';

interface LiquidHeartProps {
  liked: boolean;
  className?: string;
  fillColor?: string;
  strokeColor?: string;
}

const HEART_PATH =
  'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z';

/**
 * SVG heart icon with a bottom-to-top liquid wave fill animation
 * and subtle ripple ring when liked.
 */
export default function LiquidHeart({
  liked,
  className = 'w-4 h-4',
  fillColor = '#C81E25',
  strokeColor = '#8E8980',
}: LiquidHeartProps) {
  const clipId = useId();

  return (
    <span className={`relative inline-flex items-center justify-center ${className}`}>
      {liked && (
        <span
          aria-hidden="true"
          style={{ borderColor: fillColor }}
          className="pointer-events-none absolute inset-0 rounded-full border opacity-0 animate-raftaar-ring-ping"
        />
      )}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={`w-full h-full overflow-visible transition-transform duration-300 ${
          liked ? 'animate-heart-squash' : ''
        }`}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={HEART_PATH} />
          </clipPath>
        </defs>

        {/* Liquid wave rising inside the heart */}
        <g clipPath={`url(#${clipId})`}>
          <g
            style={{
              transform: liked ? 'translateY(0px)' : 'translateY(24px)',
              transition: 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <path
              d="M0 3 Q6 0 12 3 T24 3 L24 26 L0 26 Z"
              fill={fillColor}
            />
          </g>
        </g>

        {/* Crisp outer heart stroke */}
        <path
          d={HEART_PATH}
          stroke={liked ? fillColor : strokeColor}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-colors duration-300"
        />
      </svg>
    </span>
  );
}
