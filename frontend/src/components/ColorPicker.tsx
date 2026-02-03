'use client';

import { useState } from 'react';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  disabled?: boolean;
}

// Preset colors for quick selection
const PRESET_COLORS = [
  '#EF4444', // Red
  '#F97316', // Orange
  '#EAB308', // Yellow
  '#22C55E', // Green
  '#14B8A6', // Teal
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#6B7280', // Gray
  '#1F2937', // Dark Gray
  '#0EA5E9', // Sky Blue
  '#10B981', // Emerald
];

export default function ColorPicker({
  value,
  onChange,
  disabled = false,
}: ColorPickerProps) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customColor, setCustomColor] = useState(value);

  const handlePresetClick = (color: string) => {
    if (disabled) return;
    onChange(color);
    setCustomColor(color);
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    setCustomColor(newColor);
    // Validate hex color format
    if (/^#[0-9A-Fa-f]{6}$/.test(newColor)) {
      onChange(newColor);
    }
  };

  const handleColorInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    onChange(newColor);
    setCustomColor(newColor);
  };

  return (
    <div className="space-y-3">
      {/* Preset Colors Grid */}
      <div className="grid grid-cols-6 gap-2">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => handlePresetClick(color)}
            disabled={disabled}
            className={`w-8 h-8 rounded-lg border-2 transition-all ${
              value === color
                ? 'border-indigo-500 ring-2 ring-indigo-200 scale-110'
                : 'border-gray-200 hover:border-gray-400'
            } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>

      {/* Custom Color Section */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setShowCustomInput(!showCustomInput)}
          disabled={disabled}
          className={`text-sm text-indigo-600 hover:text-indigo-700 ${
            disabled ? 'cursor-not-allowed opacity-50' : ''
          }`}
        >
          {showCustomInput ? '사용자 정의 색상 숨기기' : '사용자 정의 색상'}
        </button>
      </div>

      {showCustomInput && (
        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
          {/* Native Color Picker */}
          <input
            type="color"
            value={value}
            onChange={handleColorInputChange}
            disabled={disabled}
            className={`w-10 h-10 rounded border-0 cursor-pointer ${
              disabled ? 'cursor-not-allowed opacity-50' : ''
            }`}
          />

          {/* Hex Input */}
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">
              HEX 코드
            </label>
            <input
              type="text"
              value={customColor}
              onChange={handleCustomChange}
              disabled={disabled}
              placeholder="#000000"
              className={`w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none ${
                disabled ? 'bg-gray-100 cursor-not-allowed' : ''
              }`}
            />
          </div>

          {/* Color Preview */}
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-500 mb-1">미리보기</span>
            <div
              className="w-10 h-10 rounded-lg border border-gray-300"
              style={{ backgroundColor: value }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
