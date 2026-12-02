import React, { useState } from 'react';

export interface ChartSlice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  slices: ChartSlice[];
  onSelectSlice: (label: string) => void;
}

export const DonutChart: React.FC<DonutChartProps> = ({ slices, onSelectSlice }) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const total = slices.reduce((acc, s) => acc + s.value, 0) || 1;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;

  return (
    <div className="relative flex flex-col items-center" role="group" aria-label="Vendor expenditure chart">
      <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90 drop-shadow-sm">
        {slices.map((slice) => {
          const percent = slice.value / total;
          const dashLength = percent * circumference;
          const dashOffset = -cumulativePercent * circumference;
          cumulativePercent += percent;
          const isHovered = hovered === slice.label;

          return (
            <circle
              key={slice.label}
              cx="60"
              cy="60"
              r={radius}
              fill="transparent"
              stroke={slice.color}
              strokeWidth={isHovered ? 20 : 16}
              strokeDasharray={`${dashLength} ${circumference - dashLength}`}
              strokeDashoffset={dashOffset}
              className="cursor-pointer transition-all duration-200 focus:outline-none"
              role="button"
              tabIndex={0}
              aria-label={`Filter vouchers for ${slice.label}: ₹${slice.value.toLocaleString('en-IN')}`}
              onMouseEnter={() => setHovered(slice.label)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(slice.label)}
              onBlur={() => setHovered(null)}
              onClick={() => onSelectSlice(slice.label)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelectSlice(slice.label);
                }
              }}
            >
              <title>{`${slice.label}: ₹${slice.value.toLocaleString('en-IN')}`}</title>
            </circle>
          );
        })}
      </svg>
      {hovered && (
        <div className="mt-1 max-w-[170px] truncate rounded-md bg-stone-900 px-2 py-0.5 text-[11px] font-medium text-amber-100">
          {hovered.split('~')[0]}
        </div>
      )}
    </div>
  );
};