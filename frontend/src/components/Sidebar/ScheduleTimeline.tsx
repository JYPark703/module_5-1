'use client';

import { useMemo } from 'react';
import { Schedule } from '@/types/schedule';
import { formatTimeDisplay } from '@/utils/dateUtils';
import ScheduleCard from './ScheduleCard';

interface ScheduleTimelineProps {
  schedules: Schedule[];
  onEdit: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
}

interface TimeGroup {
  time: string;
  label: string;
  schedules: Schedule[];
}

/**
 * Timeline view of schedules grouped by time
 * - Schedules with start_time are sorted and grouped by hour
 * - Schedules without time are grouped as "시간 미정"
 */
export default function ScheduleTimeline({
  schedules,
  onEdit,
  onDelete,
}: ScheduleTimelineProps) {
  // Group schedules by time
  const timeGroups = useMemo(() => {
    const groups: TimeGroup[] = [];
    const timeMap = new Map<string, Schedule[]>();
    const noTimeSchedules: Schedule[] = [];

    // Sort schedules by start_time (nulls last)
    const sortedSchedules = [...schedules].sort((a, b) => {
      if (!a.start_time && !b.start_time) return 0;
      if (!a.start_time) return 1;
      if (!b.start_time) return -1;
      return a.start_time.localeCompare(b.start_time);
    });

    // Group by time
    sortedSchedules.forEach((schedule) => {
      if (!schedule.start_time) {
        noTimeSchedules.push(schedule);
      } else {
        // Extract hour for grouping (e.g., "09:00")
        const hour = schedule.start_time.substring(0, 2);
        const timeKey = `${hour}:00`;
        const existing = timeMap.get(timeKey) || [];
        timeMap.set(timeKey, [...existing, schedule]);
      }
    });

    // Convert map to array and sort by time
    const sortedTimes = Array.from(timeMap.keys()).sort();
    sortedTimes.forEach((time) => {
      const schedulesForTime = timeMap.get(time) || [];
      groups.push({
        time,
        label: time,
        schedules: schedulesForTime,
      });
    });

    // Add "시간 미정" group at the end if there are schedules without time
    if (noTimeSchedules.length > 0) {
      groups.push({
        time: 'no-time',
        label: '시간 미정',
        schedules: noTimeSchedules,
      });
    }

    return groups;
  }, [schedules]);

  if (schedules.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500">
        <svg
          className="w-12 h-12 mb-3 text-gray-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <p className="text-sm">일정이 없습니다</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {timeGroups.map((group) => (
        <div key={group.time} className="relative">
          {/* Time marker */}
          <div className="flex items-center gap-3 mb-3">
            <div
              className={`
                flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold
                ${
                  group.time === 'no-time'
                    ? 'bg-gray-100 text-gray-600'
                    : 'bg-indigo-100 text-indigo-700'
                }
              `}
            >
              {group.label}
            </div>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Timeline line (only for timed groups) */}
          {group.time !== 'no-time' && (
            <div className="absolute left-[1.75rem] top-8 bottom-0 w-0.5 bg-gradient-to-b from-indigo-200 to-transparent" />
          )}

          {/* Schedule cards */}
          <div className="space-y-3 pl-2">
            {group.schedules.map((schedule, index) => (
              <div key={schedule.id} className="relative">
                {/* Timeline dot (only for timed groups) */}
                {group.time !== 'no-time' && (
                  <div
                    className="absolute -left-[0.375rem] top-4 w-2.5 h-2.5 rounded-full bg-white border-2 border-indigo-400"
                    style={{
                      zIndex: 1,
                    }}
                  />
                )}
                <div className={group.time !== 'no-time' ? 'ml-4' : ''}>
                  <ScheduleCard
                    schedule={schedule}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    expandable={true}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
