'use client';

import { useState, useMemo } from 'react';
import {
  Schedule,
  STATUS_LABELS,
  STATUS_COLORS,
} from '@/types/schedule';
import ProgressSlider from './ProgressSlider';

interface ScheduleListProps {
  schedules: Schedule[];
  onEdit: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
  onProgressUpdate: (scheduleId: number, progress: number) => Promise<void>;
  loading?: boolean;
}

export default function ScheduleList({
  schedules,
  onEdit,
  onDelete,
  onProgressUpdate,
  loading = false,
}: ScheduleListProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Group schedules by date
  const groupedSchedules = useMemo(() => {
    const groups: Record<string, Schedule[]> = {};

    // Sort schedules by date first
    const sortedSchedules = [...schedules].sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    sortedSchedules.forEach((schedule) => {
      if (!groups[schedule.date]) {
        groups[schedule.date] = [];
      }
      groups[schedule.date].push(schedule);
    });

    // Sort schedules within each date by start_time
    Object.keys(groups).forEach((date) => {
      groups[date].sort((a, b) => {
        if (!a.start_time && !b.start_time) return 0;
        if (!a.start_time) return 1;
        if (!b.start_time) return -1;
        return a.start_time.localeCompare(b.start_time);
      });
    });

    return groups;
  }, [schedules]);

  // Format date for display (Korean format)
  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const dayOfWeek = days[date.getDay()];
    return `${year}년 ${month}월 ${day}일 (${dayOfWeek})`;
  };

  // Format time for display (HH:MM)
  const formatTime = (timeStr: string | null): string => {
    if (!timeStr) return '';
    return timeStr.substring(0, 5);
  };

  // Check if date is today
  const isToday = (dateStr: string): boolean => {
    const today = new Date().toISOString().split('T')[0];
    return dateStr === today;
  };

  // Check if date is in the past
  const isPast = (dateStr: string): boolean => {
    const today = new Date().toISOString().split('T')[0];
    return dateStr < today;
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (schedules.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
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
        </div>
        <p className="text-gray-600 text-lg">일정이 없습니다.</p>
        <p className="text-gray-500 text-sm mt-1">
          새 일정을 생성하세요.
        </p>
      </div>
    );
  }

  const sortedDates = Object.keys(groupedSchedules).sort();

  return (
    <div className="space-y-6">
      {sortedDates.map((date) => (
        <div key={date}>
          {/* Date Header */}
          <div
            className={`flex items-center gap-3 mb-3 ${
              isPast(date) && !isToday(date) ? 'opacity-60' : ''
            }`}
          >
            <h3
              className={`text-lg font-semibold ${
                isToday(date) ? 'text-indigo-600' : 'text-gray-700'
              }`}
            >
              {formatDate(date)}
            </h3>
            {isToday(date) && (
              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full">
                오늘
              </span>
            )}
          </div>

          {/* Schedule Cards */}
          <div className="space-y-3">
            {groupedSchedules[date].map((schedule) => (
              <ScheduleCard
                key={schedule.id}
                schedule={schedule}
                expanded={expandedId === schedule.id}
                onToggleExpand={() => toggleExpand(schedule.id)}
                onEdit={onEdit}
                onDelete={onDelete}
                onProgressUpdate={onProgressUpdate}
                formatTime={formatTime}
                isPast={isPast(date) && !isToday(date)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

interface ScheduleCardProps {
  schedule: Schedule;
  expanded: boolean;
  onToggleExpand: () => void;
  onEdit: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
  onProgressUpdate: (scheduleId: number, progress: number) => Promise<void>;
  formatTime: (time: string | null) => string;
  isPast: boolean;
}

function ScheduleCard({
  schedule,
  expanded,
  onToggleExpand,
  onEdit,
  onDelete,
  onProgressUpdate,
  formatTime,
  isPast,
}: ScheduleCardProps) {
  const statusColor = STATUS_COLORS[schedule.status];

  const handleDelete = () => {
    if (window.confirm(`"${schedule.title}" 일정을 삭제하시겠습니까?`)) {
      onDelete(schedule);
    }
  };

  const handleProgressSave = async (progress: number) => {
    await onProgressUpdate(schedule.id, progress);
  };

  const getProgressColor = (progress: number) => {
    if (progress < 30) return 'bg-red-500';
    if (progress < 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div
      className={`bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow ${
        isPast ? 'opacity-70' : ''
      }`}
    >
      {/* Color Bar */}
      <div
        className="h-1"
        style={{ backgroundColor: schedule.project.color }}
      />

      {/* Main Content */}
      <div
        className="p-4 cursor-pointer"
        onClick={onToggleExpand}
      >
        <div className="flex items-start gap-3">
          {/* Project Color Indicator */}
          <div
            className="w-3 h-3 rounded-full flex-shrink-0 mt-1.5"
            style={{ backgroundColor: schedule.project.color }}
          />

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-gray-800 truncate">
                  {schedule.title}
                </h4>
                <p className="text-sm text-gray-500 mt-0.5">
                  {schedule.project.name}
                </p>
              </div>

              {/* Status Badge */}
              <span
                className={`flex-shrink-0 px-2.5 py-1 text-xs font-medium rounded-full ${statusColor.bg} ${statusColor.text}`}
              >
                {STATUS_LABELS[schedule.status]}
              </span>
            </div>

            {/* Time and Progress Row */}
            <div className="flex items-center gap-4 mt-2">
              {/* Time Range */}
              {(schedule.start_time || schedule.end_time) && (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>
                    {formatTime(schedule.start_time)}
                    {schedule.start_time && schedule.end_time && ' - '}
                    {formatTime(schedule.end_time)}
                  </span>
                </div>
              )}

              {/* Progress Bar Mini */}
              <div className="flex-1 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getProgressColor(schedule.progress)} transition-all`}
                    style={{ width: `${schedule.progress}%` }}
                  />
                </div>
                <span className="text-xs text-gray-500 w-10 text-right">
                  {schedule.progress}%
                </span>
              </div>
            </div>
          </div>

          {/* Expand Arrow */}
          <svg
            className={`w-5 h-5 text-gray-400 transition-transform ${
              expanded ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="px-4 pb-4 pt-2 border-t border-gray-100">
          {/* Progress Slider */}
          <div className="mb-4">
            <ProgressSlider
              value={schedule.progress}
              onChange={() => {}}
              onSave={handleProgressSave}
              size="sm"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(schedule);
              }}
              className="flex-1 px-3 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
            >
              수정
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              className="flex-1 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
            >
              삭제
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
