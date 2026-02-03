'use client';

import { getMonthCalendar, formatDateString } from '@/utils/dateUtils';
import { Schedule } from '@/types/schedule';
import { Project } from '@/types/project';
import DateCell from './DateCell';

interface CalendarGridProps {
  year: number;
  month: number;
  selectedDate: Date | null;
  schedules: Schedule[];
  projects: Project[];
  onDateClick: (date: Date) => void;
}

// Korean day names starting from Sunday
const KOREAN_DAYS = ['일', '월', '화', '수', '목', '금', '토'];

export default function CalendarGrid({
  year,
  month,
  selectedDate,
  schedules,
  projects,
  onDateClick,
}: CalendarGridProps) {
  const weeks = getMonthCalendar(year, month);

  // Group schedules by date string (YYYY-MM-DD)
  const schedulesByDate = new Map<string, Schedule[]>();
  schedules.forEach((schedule) => {
    const existing = schedulesByDate.get(schedule.date) || [];
    schedulesByDate.set(schedule.date, [...existing, schedule]);
  });

  return (
    <div className="bg-white rounded-b-xl overflow-hidden">
      {/* Day headers */}
      <div className="grid grid-cols-7 border-b border-gray-200">
        {KOREAN_DAYS.map((day, index) => (
          <div
            key={day}
            className={`
              py-2 text-center text-sm font-medium
              ${index === 0 ? 'text-red-600' : ''}
              ${index === 6 ? 'text-blue-600' : ''}
              ${index > 0 && index < 6 ? 'text-gray-600' : ''}
              border-r border-gray-100 last:border-r-0
            `}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {weeks.map((week, weekIndex) =>
          week.map((date, dayIndex) => {
            const dateKey = formatDateString(date);
            const daySchedules = schedulesByDate.get(dateKey) || [];

            return (
              <DateCell
                key={`${weekIndex}-${dayIndex}`}
                date={date}
                currentYear={year}
                currentMonth={month}
                selectedDate={selectedDate}
                schedules={daySchedules}
                projects={projects}
                onClick={onDateClick}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
