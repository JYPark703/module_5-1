'use client';

import { useMemo } from 'react';
import {
  Schedule,
  ScheduleStatus,
  STATUS_LABELS,
  STATUS_COLORS,
} from '@/types/schedule';
import {
  groupSchedulesByDate,
  parseDate,
  formatDateWithDay,
  isToday,
  getDateColorClass,
  formatTimeDisplay,
} from '@/utils/dateUtils';
import ProgressSlider from './ProgressSlider';

interface ScheduleListViewProps {
  schedules: Schedule[];
  onEdit: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
  onComplete: (schedule: Schedule) => void;
  onProgressUpdate: (scheduleId: number, progress: number) => Promise<void>;
  loading?: boolean;
}

export default function ScheduleListView({
  schedules,
  onEdit,
  onDelete,
  onComplete,
  onProgressUpdate,
  loading = false,
}: ScheduleListViewProps) {
  // Group schedules by date
  const groupedSchedules = useMemo(() => {
    return groupSchedulesByDate(schedules);
  }, [schedules]);

  // Get sorted date keys
  const sortedDates = useMemo(() => {
    return Array.from(groupedSchedules.keys()).sort();
  }, [groupedSchedules]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="text-gray-500">일정을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (schedules.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
          <svg
            className="w-10 h-10 text-gray-400"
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
        <h3 className="text-lg font-semibold text-gray-800 mb-1">
          일정이 없습니다
        </h3>
        <p className="text-gray-500">새 일정을 생성하세요.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {sortedDates.map((dateStr) => {
        const date = parseDate(dateStr);
        const dateSchedules = groupedSchedules.get(dateStr) || [];
        const isTodayDate = isToday(date);
        const dateColorClass = getDateColorClass(date);

        return (
          <div key={dateStr}>
            {/* Date Header */}
            <div className="flex items-center gap-3 mb-4">
              <h2
                className={`text-lg font-semibold ${
                  isTodayDate ? 'text-indigo-600' : dateColorClass
                }`}
              >
                {formatDateWithDay(date)}
              </h2>
              {isTodayDate && (
                <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-full">
                  오늘
                </span>
              )}
              <span className="text-sm text-gray-500">
                {dateSchedules.length}개 일정
              </span>
            </div>

            {/* Schedule Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {dateSchedules.map((schedule) => (
                <ScheduleCard
                  key={schedule.id}
                  schedule={schedule}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onComplete={onComplete}
                  onProgressUpdate={onProgressUpdate}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface ScheduleCardProps {
  schedule: Schedule;
  onEdit: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
  onComplete: (schedule: Schedule) => void;
  onProgressUpdate: (scheduleId: number, progress: number) => Promise<void>;
}

function ScheduleCard({
  schedule,
  onEdit,
  onDelete,
  onComplete,
  onProgressUpdate,
}: ScheduleCardProps) {
  const statusColor = STATUS_COLORS[schedule.status];

  // Get progress bar color
  const getProgressBarColor = (progress: number): string => {
    if (progress < 30) return 'bg-red-500';
    if (progress < 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  // Format time range or show "종일"
  const getTimeDisplay = (): string => {
    if (!schedule.start_time && !schedule.end_time) {
      return '종일';
    }
    const startTime = formatTimeDisplay(schedule.start_time);
    const endTime = formatTimeDisplay(schedule.end_time);
    if (startTime && endTime) {
      return `${startTime} - ${endTime}`;
    }
    if (startTime) return `${startTime}~`;
    if (endTime) return `~${endTime}`;
    return '종일';
  };

  const handleDelete = () => {
    if (window.confirm(`"${schedule.title}" 일정을 삭제하시겠습니까?`)) {
      onDelete(schedule);
    }
  };

  const handleProgressSave = async (progress: number) => {
    await onProgressUpdate(schedule.id, progress);
  };

  const isCompleted = schedule.status === 'completed';
  const isCancelled = schedule.status === 'cancelled';

  return (
    <div
      className={`bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow ${
        isCompleted || isCancelled ? 'opacity-70' : ''
      }`}
    >
      {/* Left Border with Project Color */}
      <div className="flex">
        <div
          className="w-1 flex-shrink-0"
          style={{ backgroundColor: schedule.project.color }}
        />
        <div className="flex-1 p-4">
          {/* Project Name */}
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: schedule.project.color }}
            />
            <span className="text-xs text-gray-500 font-medium">
              {schedule.project.name}
            </span>
          </div>

          {/* Title and Status */}
          <div className="flex items-start justify-between gap-2 mb-3">
            <h3
              className={`font-bold text-gray-800 ${
                isCompleted ? 'line-through' : ''
              }`}
            >
              {schedule.title}
            </h3>
            <span
              className={`flex-shrink-0 px-2 py-0.5 text-xs font-medium rounded-full ${statusColor.bg} ${statusColor.text}`}
            >
              {STATUS_LABELS[schedule.status]}
            </span>
          </div>

          {/* Time Display */}
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
            <svg
              className="w-4 h-4 text-gray-400"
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
            <span>{getTimeDisplay()}</span>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="text-gray-500">진행률</span>
              <span
                className={`font-semibold ${
                  schedule.progress < 30
                    ? 'text-red-600'
                    : schedule.progress < 70
                    ? 'text-yellow-600'
                    : 'text-green-600'
                }`}
              >
                {schedule.progress}%
              </span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${getProgressBarColor(schedule.progress)} transition-all duration-300`}
                style={{ width: `${schedule.progress}%` }}
              />
            </div>
          </div>

          {/* Inline Progress Slider */}
          {!isCompleted && !isCancelled && (
            <div className="mb-4">
              <ProgressSlider
                value={schedule.progress}
                onChange={() => {}}
                onSave={handleProgressSave}
                showLabel={false}
                size="sm"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2 border-t border-gray-100">
            <button
              onClick={() => onEdit(schedule)}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
              title="수정"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>수정</span>
            </button>

            {!isCompleted && !isCancelled && (
              <button
                onClick={() => onComplete(schedule)}
                className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm font-medium text-green-600 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                title="완료"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>완료</span>
              </button>
            )}

            <button
              onClick={handleDelete}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              title="삭제"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span>삭제</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
