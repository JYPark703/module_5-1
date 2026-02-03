'use client';

interface ProgressBarProps {
  progress: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

/**
 * Reusable progress bar component with color coding
 * - Red: < 30%
 * - Yellow: 30-70%
 * - Green: > 70%
 */
export default function ProgressBar({
  progress,
  size = 'md',
  showLabel = true,
}: ProgressBarProps) {
  // Ensure progress is within bounds
  const normalizedProgress = Math.max(0, Math.min(100, progress));

  // Get color based on progress percentage
  const getColor = (value: number) => {
    if (value < 30) return { bg: 'bg-red-500', text: 'text-red-600' };
    if (value < 70) return { bg: 'bg-yellow-500', text: 'text-yellow-600' };
    return { bg: 'bg-green-500', text: 'text-green-600' };
  };

  const colors = getColor(normalizedProgress);

  // Size classes
  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  };

  const labelSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className={`${labelSizeClasses[size]} text-gray-500`}>
            진행률
          </span>
          <span className={`${labelSizeClasses[size]} font-semibold ${colors.text}`}>
            {normalizedProgress}%
          </span>
        </div>
      )}
      <div className={`w-full ${sizeClasses[size]} bg-gray-100 rounded-full overflow-hidden`}>
        <div
          className={`${sizeClasses[size]} ${colors.bg} rounded-full transition-all duration-300 ease-out`}
          style={{ width: `${normalizedProgress}%` }}
        />
      </div>
    </div>
  );
}
