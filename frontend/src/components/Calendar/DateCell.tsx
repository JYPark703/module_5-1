'use client';

import { isToday, isSameDay, isCurrentMonth, isSunday, isSaturday } from '@/utils/dateUtils';
import { Schedule } from '@/types/schedule';
import { Project } from '@/types/project';

interface DateCellProps {
  date: Date;
  currentYear: number;
  currentMonth: number;
  selectedDate: Date | null;
  schedules: Schedule[];
  projects: Project[];
  onClick: (date: Date) => void;
}

export default function DateCell({
  date,
  currentYear,
  currentMonth,
  selectedDate,
  schedules,
  projects,
  onClick,
}: DateCellProps) {
  const isInCurrentMonth = isCurrentMonth(date, currentYear, currentMonth);
  const isTodayDate = isToday(date);
  const isSelected = selectedDate ? isSameDay(date, selectedDate) : false;

  // Get day-of-week color
  const getDayTextColor = () => {
    if (!isInCurrentMonth) {
      if (isSunday(date)) return 'text-red-300';
      if (isSaturday(date)) return 'text-blue-300';
      return 'text-gray-300';
    }
    if (isSunday(date)) return 'text-red-600';
    if (isSaturday(date)) return 'text-blue-600';
    return 'text-gray-700';
  };

  // Get unique project colors from schedules (max 3)
  const getScheduleIndicators = () => {
    const projectColorMap = new Map<number, string>();
    projects.forEach((p) => projectColorMap.set(p.id, p.color));

    const uniqueColors = new Set<string>();
    schedules.forEach((schedule) => {
      const color = projectColorMap.get(schedule.project_id);
      if (color) uniqueColors.add(color);
    });

    return Array.from(uniqueColors).slice(0, 3);
  };

  const indicators = getScheduleIndicators();
  const hasMoreSchedules = schedules.length > 3;

  return (
    <button
      onClick={() => onClick(date)}
      className={`
        relative flex flex-col items-center justify-start p-1 sm:p-2
        min-h-[60px] sm:min-h-[80px] md:min-h-[100px]
        transition-all duration-150 cursor-pointer
        hover:bg-gray-50 hover:shadow-sm
        ${isSelected ? 'bg-indigo-50 ring-2 ring-indigo-500 ring-inset' : ''}
        ${isTodayDate ? 'bg-blue-50' : ''}
        border-b border-r border-gray-100
      `}
    >
      {/* Date number */}
      <span
        className={`
          text-sm sm:text-base font-medium
          ${getDayTextColor()}
          ${isTodayDate ? 'w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-indigo-600 text-white' : ''}
        `}
      >
        {date.getDate()}
      </span>

      {/* Schedule indicators */}
      {schedules.length > 0 && (
        <div className="flex flex-wrap justify-center gap-0.5 mt-1 sm:mt-2">
          {indicators.map((color, index) => (
            <span
              key={index}
              className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: color }}
            />
          ))}
          {hasMoreSchedules && (
            <span className="text-[10px] text-gray-400 ml-0.5">
              +{schedules.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Schedule count badge (shown on larger screens) */}
      {schedules.length > 0 && (
        <span className="hidden md:block text-[10px] text-gray-500 mt-1">
          {schedules.length}개
        </span>
      )}
    </button>
  );
}
