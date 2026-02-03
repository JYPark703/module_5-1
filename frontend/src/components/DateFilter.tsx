'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  formatDateString,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
} from '@/utils/dateUtils';

export type DateFilterType = 'today' | 'this_week' | 'this_month' | 'all' | 'custom';

interface DateFilterProps {
  onChange: (startDate: Date | null, endDate: Date | null, filterType: DateFilterType) => void;
  initialFilterType?: DateFilterType;
}

export default function DateFilter({
  onChange,
  initialFilterType = 'all',
}: DateFilterProps) {
  const [filterType, setFilterType] = useState<DateFilterType>(initialFilterType);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Calculate date range based on filter type
  const getDateRange = useCallback((
    type: DateFilterType,
    customStartDate: string,
    customEndDate: string
  ): { start: Date | null; end: Date | null } => {
    const today = new Date();

    switch (type) {
      case 'today':
        return { start: today, end: today };
      case 'this_week':
        return { start: startOfWeek(today), end: endOfWeek(today) };
      case 'this_month':
        return { start: startOfMonth(today), end: endOfMonth(today) };
      case 'all':
        return { start: null, end: null };
      case 'custom':
        return {
          start: customStartDate ? new Date(customStartDate) : null,
          end: customEndDate ? new Date(customEndDate) : null,
        };
      default:
        return { start: null, end: null };
    }
  }, []);

  // Handle filter type change
  const handleFilterTypeChange = (type: DateFilterType) => {
    setFilterType(type);

    if (type !== 'custom') {
      const range = getDateRange(type, startDate, endDate);
      onChange(range.start, range.end, type);
    }
  };

  // Handle custom date change
  useEffect(() => {
    if (filterType === 'custom') {
      const range = getDateRange('custom', startDate, endDate);
      onChange(range.start, range.end, 'custom');
    }
  }, [startDate, endDate, filterType, getDateRange, onChange]);

  // Initialize dates when switching to custom
  useEffect(() => {
    if (filterType === 'custom' && !startDate && !endDate) {
      const today = formatDateString(new Date());
      setStartDate(today);
    }
  }, [filterType, startDate, endDate]);

  const quickFilters: { type: DateFilterType; label: string }[] = [
    { type: 'today', label: '오늘' },
    { type: 'this_week', label: '이번 주' },
    { type: 'this_month', label: '이번 달' },
    { type: 'all', label: '전체' },
  ];

  return (
    <div className="bg-white rounded-xl shadow-md p-4 space-y-4">
      <div className="flex items-center gap-2">
        <svg
          className="w-5 h-5 text-gray-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <h3 className="text-sm font-semibold text-gray-700">날짜 필터</h3>
      </div>

      {/* Quick Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {quickFilters.map((filter) => (
          <button
            key={filter.type}
            onClick={() => handleFilterTypeChange(filter.type)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
              filterType === filter.type
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {filter.label}
          </button>
        ))}
        <button
          onClick={() => handleFilterTypeChange('custom')}
          className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
            filterType === 'custom'
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          기간 선택
        </button>
      </div>

      {/* Custom Date Range Picker */}
      {filterType === 'custom' && (
        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-gray-100">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">시작 날짜</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-end pb-2 text-gray-400">~</div>
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">종료 날짜</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>
      )}
    </div>
  );
}
