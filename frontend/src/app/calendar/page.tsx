'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Calendar } from '@/components/Calendar';
import ScheduleForm from '@/components/ScheduleForm';
import { Sidebar } from '@/components/Sidebar';
import { Schedule, ScheduleCreate, ScheduleUpdate } from '@/types/schedule';
import { Project } from '@/types/project';
import { formatDateString, formatDateWithDay } from '@/utils/dateUtils';

function CalendarPageContent() {
  const { user, logout } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [projects, setProjects] = useState<Project[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedDateSchedules, setSelectedDateSchedules] = useState<Schedule[]>([]);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch projects for the schedule form
  const fetchProjects = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('/api/projects', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data: Project[] = await response.json();
        setProjects(data);
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Fetch schedules for selected date
  const fetchSchedulesForDate = useCallback(async (date: Date) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const dateStr = formatDateString(date);
      const response = await fetch(`/api/schedules?start_date=${dateStr}&end_date=${dateStr}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data: Schedule[] = await response.json();
        setSelectedDateSchedules(data);
      }
    } catch (err) {
      console.error('Failed to fetch schedules for date:', err);
    }
  }, []);

  // Handle date selection from calendar
  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    fetchSchedulesForDate(date);
    setIsSidebarOpen(true);
  };

  // Close sidebar
  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
  };

  // Create new schedule for selected date
  const handleCreate = async (data: ScheduleCreate | ScheduleUpdate) => {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    // Use the selected date for the new schedule
    const scheduleData = {
      ...data,
      date: formatDateString(selectedDate),
    };

    const response = await fetch('/api/schedules', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(scheduleData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to create schedule');
    }

    setIsFormOpen(false);
    setEditingSchedule(null);
    // Trigger calendar refresh and refresh sidebar schedules
    setRefreshTrigger((prev) => prev + 1);
    fetchSchedulesForDate(selectedDate);
  };

  // Update existing schedule
  const handleUpdate = async (data: ScheduleCreate | ScheduleUpdate) => {
    if (!editingSchedule) return;

    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(`/api/schedules/${editingSchedule.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to update schedule');
    }

    setIsFormOpen(false);
    setEditingSchedule(null);
    // Trigger calendar refresh and refresh sidebar schedules
    setRefreshTrigger((prev) => prev + 1);
    fetchSchedulesForDate(selectedDate);
  };

  // Handle edit from sidebar
  const handleEditSchedule = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setIsFormOpen(true);
  };

  // Handle delete from sidebar
  const handleDeleteSchedule = async (schedule: Schedule) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`/api/schedules/${schedule.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete schedule');
      }

      // Trigger calendar refresh and refresh sidebar schedules
      setRefreshTrigger((prev) => prev + 1);
      fetchSchedulesForDate(selectedDate);
    } catch (err) {
      console.error('Failed to delete schedule:', err);
      setError('일정 삭제에 실패했습니다.');
    }
  };

  // Open form for creating schedule
  const handleOpenCreate = () => {
    if (projects.length === 0) {
      setError('일정을 추가하기 전에 먼저 프로젝트를 생성해주세요.');
      return;
    }
    setEditingSchedule(null);
    setIsFormOpen(true);
  };

  // Close form
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingSchedule(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
              </Link>
              <h1 className="text-2xl font-bold text-gray-800">달력</h1>
            </div>
            <div className="flex items-center gap-4">
              <nav className="hidden sm:flex items-center gap-4">
                <Link
                  href="/dashboard"
                  className="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  대시보드
                </Link>
                <Link
                  href="/projects"
                  className="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  프로젝트
                </Link>
                <Link
                  href="/schedules"
                  className="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  일정
                </Link>
              </nav>
              {user && (
                <span className="text-sm text-gray-600 hidden sm:inline">
                  {user.username}
                </span>
              )}
              <button
                onClick={logout}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                로그아웃
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile Navigation */}
        <div className="sm:hidden flex gap-2 mb-4">
          <Link
            href="/dashboard"
            className="flex-1 text-center py-2 text-sm font-medium text-gray-600 bg-white rounded-lg shadow-sm hover:text-indigo-600 transition-colors"
          >
            대시보드
          </Link>
          <Link
            href="/projects"
            className="flex-1 text-center py-2 text-sm font-medium text-gray-600 bg-white rounded-lg shadow-sm hover:text-indigo-600 transition-colors"
          >
            프로젝트
          </Link>
          <Link
            href="/schedules"
            className="flex-1 text-center py-2 text-sm font-medium text-gray-600 bg-white rounded-lg shadow-sm hover:text-indigo-600 transition-colors"
          >
            일정
          </Link>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
            <div className="flex items-center justify-between">
              <p className="text-sm">{error}</p>
              <button
                onClick={() => setError(null)}
                className="text-red-500 hover:text-red-700"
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
          </div>
        )}

        {/* Selected Date Info and Add Button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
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
              <p className="text-sm text-gray-500">선택한 날짜</p>
              <p className="font-medium text-gray-800">
                {formatDateWithDay(selectedDate)}
              </p>
            </div>
          </div>
          <button
            onClick={handleOpenCreate}
            className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-300 transition-colors flex items-center justify-center gap-2"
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            이 날짜에 일정 추가
          </button>
        </div>

        {/* Calendar */}
        <Calendar
          selectedDate={selectedDate}
          onDateSelect={handleDateSelect}
          refreshTrigger={refreshTrigger}
        />

        {/* Legend */}
        <div className="mt-6 bg-white rounded-xl shadow-sm p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">범례</h3>
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center">
                15
              </span>
              <span className="text-gray-600">오늘</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-red-600 font-medium">일</span>
              <span className="text-gray-600">일요일</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-600 font-medium">토</span>
              <span className="text-gray-600">토요일</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="w-2 h-2 rounded-full bg-green-500" />
                <span className="w-2 h-2 rounded-full bg-purple-500" />
              </div>
              <span className="text-gray-600">프로젝트 일정</span>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Form Modal */}
      <ScheduleForm
        schedule={editingSchedule}
        projects={projects}
        onSubmit={editingSchedule ? handleUpdate : handleCreate}
        onCancel={handleCloseForm}
        isOpen={isFormOpen}
        defaultDate={formatDateString(selectedDate)}
      />

      {/* Sidebar for selected date schedules */}
      <Sidebar
        isOpen={isSidebarOpen}
        selectedDate={selectedDate}
        schedules={selectedDateSchedules}
        onClose={handleCloseSidebar}
        onEdit={handleEditSchedule}
        onDelete={handleDeleteSchedule}
      />
    </main>
  );
}

export default function CalendarPage() {
  return (
    <ProtectedRoute>
      <CalendarPageContent />
    </ProtectedRoute>
  );
}
