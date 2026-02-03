'use client';

import { useState } from 'react';
import {
  Schedule,
  STATUS_LABELS,
  STATUS_COLORS,
} from '@/types/schedule';
import { formatTimeDisplay } from '@/utils/dateUtils';
import ProgressBar from '../ProgressBar';

interface ScheduleCardProps {
  schedule: Schedule;
  onEdit: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
  expandable?: boolean;
}

/**
 * Individual schedule card for sidebar
 * - Left border with project color
 * - Project name, title, time, status, progress
 * - Quick action buttons (edit, delete)
 */
export default function ScheduleCard({
  schedule,
  onEdit,
  onDelete,
  expandable = true,
}: ScheduleCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const statusColor = STATUS_COLORS[schedule.status];
  const isCompleted = schedule.status === 'completed';
  const isCancelled = schedule.status === 'cancelled';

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

  const handleDelete = async () => {
    if (window.confirm(`"${schedule.title}" 일정을 삭제하시겠습니까?`)) {
      setIsDeleting(true);
      try {
        await onDelete(schedule);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleCardClick = () => {
    if (expandable) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div
      className={`
        group bg-white rounded-lg shadow-sm overflow-hidden
        hover:shadow-md transition-all duration-200
        ${isCompleted || isCancelled ? 'opacity-70' : ''}
        ${isDeleting ? 'opacity-50 pointer-events-none' : ''}
      `}
    >
      <div className="flex">
        {/* Left border with project color */}
        <div
          className="w-1 flex-shrink-0"
          style={{ backgroundColor: schedule.project.color }}
        />

        <div className="flex-1 p-3">
          {/* Project name */}
          <div className="flex items-center gap-1.5 mb-1">
            <div
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: schedule.project.color }}
            />
            <span className="text-xs text-gray-500 truncate">
              {schedule.project.name}
            </span>
          </div>

          {/* Clickable area for expansion */}
          <div
            className={expandable ? 'cursor-pointer' : ''}
            onClick={handleCardClick}
          >
            {/* Title */}
            <h4
              className={`
                font-semibold text-gray-800 text-sm leading-tight mb-1.5
                ${isCompleted ? 'line-through text-gray-500' : ''}
              `}
            >
              {schedule.title}
            </h4>

            {/* Time and status row */}
            <div className="flex items-center justify-between gap-2 mb-2">
              {/* Time display */}
              <div className="flex items-center gap-1 text-xs text-gray-600">
                <svg
                  className="w-3.5 h-3.5 text-gray-400"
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
                <span className="font-mono">{getTimeDisplay()}</span>
              </div>

              {/* Status badge */}
              <span
                className={`
                  flex-shrink-0 px-2 py-0.5 text-xs font-medium rounded-full
                  ${statusColor.bg} ${statusColor.text}
                `}
              >
                {STATUS_LABELS[schedule.status]}
              </span>
            </div>

            {/* Progress bar */}
            <ProgressBar
              progress={schedule.progress}
              size="sm"
              showLabel={false}
            />
            <div className="flex justify-end mt-1">
              <span
                className={`
                  text-xs font-medium
                  ${
                    schedule.progress < 30
                      ? 'text-red-600'
                      : schedule.progress < 70
                      ? 'text-yellow-600'
                      : 'text-green-600'
                  }
                `}
              >
                {schedule.progress}%
              </span>
            </div>
          </div>

          {/* Expanded details */}
          {isExpanded && (
            <div className="mt-3 pt-3 border-t border-gray-100 animate-in slide-in-from-top-2 duration-200">
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">생성일:</span>
                  <span>{new Date(schedule.created_at).toLocaleDateString('ko-KR')}</span>
                </div>
                {schedule.updated_at && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">수정일:</span>
                    <span>{new Date(schedule.updated_at).toLocaleDateString('ko-KR')}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 mt-3 pt-2 border-t border-gray-100">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(schedule);
              }}
              className="
                flex-1 flex items-center justify-center gap-1 px-2 py-1.5
                text-xs font-medium text-indigo-600 bg-indigo-50 rounded-md
                hover:bg-indigo-100 transition-colors
              "
              title="수정"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <span>수정</span>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              disabled={isDeleting}
              className="
                flex-1 flex items-center justify-center gap-1 px-2 py-1.5
                text-xs font-medium text-red-600 bg-red-50 rounded-md
                hover:bg-red-100 transition-colors
                disabled:opacity-50 disabled:cursor-not-allowed
              "
              title="삭제"
            >
              {isDeleting ? (
                <div className="w-3.5 h-3.5 border-2 border-red-300 border-t-red-600 rounded-full animate-spin" />
              ) : (
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              )}
              <span>삭제</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
