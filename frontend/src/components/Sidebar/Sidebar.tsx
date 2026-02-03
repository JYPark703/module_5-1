'use client';

import { useEffect, useCallback } from 'react';
import { Schedule } from '@/types/schedule';
import { formatDateWithDay } from '@/utils/dateUtils';
import ScheduleTimeline from './ScheduleTimeline';

interface SidebarProps {
  isOpen: boolean;
  selectedDate: Date;
  schedules: Schedule[];
  onClose: () => void;
  onEdit: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
}

/**
 * Sidebar component for displaying schedules of a selected date
 * - Desktop (>=768px): Right slide-in panel (300-400px width)
 * - Mobile (<768px): Bottom sheet modal (full width)
 */
export default function Sidebar({
  isOpen,
  selectedDate,
  schedules,
  onClose,
  onEdit,
  onDelete,
}: SidebarProps) {
  // Handle ESC key to close sidebar
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    },
    [isOpen, onClose]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop (mobile and desktop) */}
      <div
        className={`
          fixed inset-0 bg-black/30 z-40 transition-opacity duration-300
          ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
        `}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Desktop Sidebar (slide from right) */}
      <aside
        className={`
          hidden md:flex fixed top-0 right-0 h-full w-[380px] max-w-full
          bg-white shadow-xl z-50 flex-col
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
        aria-label="선택한 날짜의 일정"
        role="complementary"
      >
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-indigo-600"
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
            <div>
              <h2 className="font-bold text-gray-800">
                {formatDateWithDay(selectedDate)}
              </h2>
              <p className="text-xs text-gray-500">
                {schedules.length > 0
                  ? `${schedules.length}개의 일정`
                  : '일정 없음'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="닫기"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <ScheduleTimeline
            schedules={schedules}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      </aside>

      {/* Mobile Bottom Sheet */}
      <aside
        className={`
          md:hidden fixed inset-x-0 bottom-0 z-50
          bg-white rounded-t-2xl shadow-xl
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-y-0' : 'translate-y-full'}
        `}
        style={{ maxHeight: '85vh' }}
        aria-label="선택한 날짜의 일정"
        role="complementary"
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1.5 rounded-full bg-gray-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pb-3 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-indigo-600"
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
            <div>
              <h2 className="font-bold text-gray-800">
                {formatDateWithDay(selectedDate)}
              </h2>
              <p className="text-xs text-gray-500">
                {schedules.length > 0
                  ? `${schedules.length}개의 일정`
                  : '일정 없음'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="닫기"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div
          className="overflow-y-auto p-4"
          style={{ maxHeight: 'calc(85vh - 100px)' }}
        >
          <ScheduleTimeline
            schedules={schedules}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      </aside>
    </>
  );
}
