import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ConstructionPhase, CONSTRUCTION_PHASES } from '@/lib/calculations';

interface ProgressTimelineProps {
  currentPhase: ConstructionPhase;
  progressPercentage: number;
}

export default function ProgressTimeline({ currentPhase, progressPercentage }: ProgressTimelineProps) {
  const phases = Object.entries(CONSTRUCTION_PHASES);
  const currentIndex = phases.findIndex(([key]) => key === currentPhase);

  return (
    <div className="relative">
      {/* Progress Line */}
      <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200">
        <div
          className="h-full bg-primary-500 transition-all duration-500"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Phase Nodes */}
      <div className="relative flex justify-between">
        {phases.map(([key, value], index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isFuture = index > currentIndex;

          return (
            <div key={key} className="flex flex-col items-center">
              {/* Node Circle */}
              <div
                className={cn(
                  'relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300',
                  isCompleted && 'bg-primary-500 text-white',
                  isCurrent && 'bg-primary-500 text-white animate-pulse',
                  isFuture && 'bg-gray-200 text-gray-400'
                )}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <span className="text-sm font-medium">{index + 1}</span>
                )}
              </div>

              {/* Phase Label */}
              <div className="mt-3 text-center">
                <p
                  className={cn(
                    'text-sm font-medium',
                    isCurrent && 'text-primary-600',
                    !isCurrent && 'text-gray-600'
                  )}
                >
                  {value.label}
                </p>
                <p className="text-xs text-gray-500 mt-1">{value.progress}%</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
