'use client';

import { useEffect, useState } from 'react';

interface ProgressCircleProps {
  percentage: number;
}

export default function ProgressCircle({ percentage }: ProgressCircleProps) {
  const [displayPercentage, setDisplayPercentage] = useState(0);

  useEffect(() => {
    // Animate the percentage
    const timer = setTimeout(() => {
      setDisplayPercentage(percentage);
    }, 100);

    return () => clearTimeout(timer);
  }, [percentage]);

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayPercentage / 100) * circumference;

  return (
    <div className="flex items-center justify-center">
      <div className="relative w-48 h-48">
        <svg className="transform -rotate-90 w-48 h-48">
          {/* Background circle */}
          <circle
            cx="96"
            cy="96"
            r={radius}
            stroke="#e5e7eb"
            strokeWidth="12"
            fill="none"
          />
          {/* Progress circle */}
          <circle
            cx="96"
            cy="96"
            r={radius}
            stroke="#3b82f6"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        {/* Percentage Text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <span className="text-4xl font-bold text-gray-900">{displayPercentage}%</span>
            <p className="text-sm text-gray-500 mt-1">Complete</p>
          </div>
        </div>
      </div>
    </div>
  );
}
