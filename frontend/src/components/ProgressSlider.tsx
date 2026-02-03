'use client';

import { useState, useEffect, useCallback } from 'react';

interface ProgressSliderProps {
  value: number;
  onChange: (value: number) => void;
  onSave?: (value: number) => Promise<void>;
  disabled?: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export default function ProgressSlider({
  value,
  onChange,
  onSave,
  disabled = false,
  showLabel = true,
  size = 'md',
}: ProgressSliderProps) {
  const [localValue, setLocalValue] = useState(value);
  const [saving, setSaving] = useState(false);

  // Sync local value when prop changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Get color based on progress
  const getColor = useCallback((progress: number) => {
    if (progress < 30) return { bg: 'bg-red-500', track: 'bg-red-100' };
    if (progress < 70) return { bg: 'bg-yellow-500', track: 'bg-yellow-100' };
    return { bg: 'bg-green-500', track: 'bg-green-100' };
  }, []);

  const colors = getColor(localValue);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value, 10);
    setLocalValue(newValue);
    onChange(newValue);
  };

  const handleMouseUp = async () => {
    if (onSave && localValue !== value) {
      setSaving(true);
      try {
        await onSave(localValue);
      } catch (error) {
        // Revert on error
        setLocalValue(value);
        console.error('Failed to save progress:', error);
      } finally {
        setSaving(false);
      }
    }
  };

  const sizeClasses = size === 'sm' ? 'h-2' : 'h-3';
  const thumbSizeClasses = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div className={showLabel ? 'space-y-2' : ''}>
      {showLabel && (
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700">진행률</span>
          <span
            className={`text-sm font-semibold ${
              localValue < 30
                ? 'text-red-600'
                : localValue < 70
                ? 'text-yellow-600'
                : 'text-green-600'
            }`}
          >
            {localValue}%
            {saving && (
              <span className="ml-2 text-gray-400 text-xs">저장중...</span>
            )}
          </span>
        </div>
      )}
      <div className="relative">
        {/* Track background */}
        <div
          className={`absolute inset-0 ${sizeClasses} ${colors.track} rounded-full my-auto`}
        />
        {/* Filled track */}
        <div
          className={`absolute inset-y-0 left-0 ${sizeClasses} ${colors.bg} rounded-full my-auto transition-all`}
          style={{ width: `${localValue}%` }}
        />
        {/* Range input */}
        <input
          type="range"
          min="0"
          max="100"
          value={localValue}
          onChange={handleChange}
          onMouseUp={handleMouseUp}
          onTouchEnd={handleMouseUp}
          disabled={disabled || saving}
          className={`
            relative w-full ${sizeClasses} appearance-none bg-transparent cursor-pointer
            disabled:cursor-not-allowed disabled:opacity-50
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:${thumbSizeClasses}
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-white
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-gray-300
            [&::-webkit-slider-thumb]:shadow-md
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-webkit-slider-thumb]:transition-all
            [&::-webkit-slider-thumb]:hover:border-gray-400
            [&::-webkit-slider-thumb]:hover:scale-110
            [&::-moz-range-thumb]:${thumbSizeClasses}
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-white
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-gray-300
            [&::-moz-range-thumb]:shadow-md
            [&::-moz-range-thumb]:cursor-pointer
          `}
          style={{
            // Inline styles for thumb since dynamic classes don't work well
            ['--tw-slider-thumb-size' as string]: size === 'sm' ? '16px' : '20px',
          }}
        />
      </div>
      {!showLabel && (
        <div className="flex justify-end mt-1">
          <span
            className={`text-xs font-medium ${
              localValue < 30
                ? 'text-red-600'
                : localValue < 70
                ? 'text-yellow-600'
                : 'text-green-600'
            }`}
          >
            {localValue}%
          </span>
        </div>
      )}
    </div>
  );
}
