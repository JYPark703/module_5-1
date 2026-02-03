'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import ScheduleListView from '@/components/ScheduleListView';
import DateFilter, { DateFilterType } from '@/components/DateFilter';
import ProjectFilter from '@/components/ProjectFilter';
import ScheduleForm from '@/components/ScheduleForm';
import { Schedule, ScheduleCreate, ScheduleUpdate, ScheduleStatus } from '@/types/schedule';
import { Project } from '@/types/project';
import { parseDate, isDateInRange } from '@/utils/dateUtils';
import { api, ApiError } from '@/utils/api';

function DashboardPageContent() {
  const { user, logout } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [dateFilterType, setDateFilterType] = useState<DateFilterType>('all');
  const [dateRange, setDateRange] = useState<{
    start: Date | null;
    end: Date | null;
  }>({ start: null, end: null });
  const [selectedProjectIds, setSelectedProjectIds] = useState<number[]>([]);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);

  // Mobile filter visibility
  const [showFilters, setShowFilters] = useState(false);

  // Fetch schedules from API
  const fetchSchedules = useCallback(async () => {
    try {
      const data = await api.get<Schedule[]>('/schedules');
      setSchedules(data);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.detail || apiError.message || '일정 목록을 불러오는데 실패했습니다.');
    }
  }, []);

  // Fetch projects from API
  const fetchProjects = useCallback(async () => {
    try {
      const data = await api.get<Project[]>('/projects');
      setProjects(data);
      // Initialize selected project IDs with all projects
      setSelectedProjectIds(data.map((p) => p.id));
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.detail || apiError.message || '프로젝트 목록을 불러오는데 실패했습니다.');
    }
  }, []);

  // Initial data fetch
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      await Promise.all([fetchSchedules(), fetchProjects()]);
      setLoading(false);
    };
    loadData();
  }, [fetchSchedules, fetchProjects]);

  // Apply filters to schedules (client-side filtering)
  const filteredSchedules = useMemo(() => {
    return schedules.filter((schedule) => {
      // Filter by project
      if (!selectedProjectIds.includes(schedule.project_id)) {
        return false;
      }

      // Filter by date range
      if (dateRange.start || dateRange.end) {
        const scheduleDate = parseDate(schedule.date);
        if (!isDateInRange(scheduleDate, dateRange.start, dateRange.end)) {
          return false;
        }
      }

      return true;
    });
  }, [schedules, selectedProjectIds, dateRange]);

  // Handle date filter change
  const handleDateFilterChange = (
    start: Date | null,
    end: Date | null,
    filterType: DateFilterType
  ) => {
    setDateRange({ start, end });
    setDateFilterType(filterType);
  };

  // Handle project filter change
  const handleProjectFilterChange = (ids: number[]) => {
    setSelectedProjectIds(ids);
  };

  // Create schedule
  const handleCreate = async (data: ScheduleCreate | ScheduleUpdate) => {
    await api.post('/schedules', data);
    setIsFormOpen(false);
    await fetchSchedules();
  };

  // Update schedule
  const handleUpdate = async (data: ScheduleCreate | ScheduleUpdate) => {
    if (!editingSchedule) return;

    await api.put(`/schedules/${editingSchedule.id}`, data);
    setIsFormOpen(false);
    setEditingSchedule(null);
    await fetchSchedules();
  };

  // Delete schedule
  const handleDelete = async (schedule: Schedule) => {
    try {
      await api.delete(`/schedules/${schedule.id}`);
      await fetchSchedules();
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.detail || apiError.message || '일정 삭제에 실패했습니다.');
    }
  };

  // Complete schedule (change status to completed)
  const handleComplete = async (schedule: Schedule) => {
    // Optimistic update
    setSchedules((prev) =>
      prev.map((s) =>
        s.id === schedule.id
          ? { ...s, status: 'completed' as ScheduleStatus, progress: 100 }
          : s
      )
    );

    try {
      await api.put(`/schedules/${schedule.id}`, { status: 'completed', progress: 100 });
    } catch (err) {
      // Revert on error
      await fetchSchedules();
      const apiError = err as ApiError;
      setError(apiError.detail || apiError.message || '일정 완료 처리에 실패했습니다.');
    }
  };

  // Update progress (optimistic UI)
  const handleProgressUpdate = async (scheduleId: number, progress: number) => {
    // Optimistic update
    setSchedules((prev) =>
      prev.map((s) => (s.id === scheduleId ? { ...s, progress } : s))
    );

    try {
      await api.patch(`/schedules/${scheduleId}/progress`, { progress });
    } catch (err) {
      // Revert on error
      await fetchSchedules();
      throw err;
    }
  };

  // Open form for editing
  const handleEdit = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setIsFormOpen(true);
  };

  // Open form for creating
  const handleOpenCreate = () => {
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
              <h1 className="text-2xl font-bold text-gray-800">대시보드</h1>
            </div>
            <div className="flex items-center gap-4">
              <nav className="hidden sm:flex items-center gap-4">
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
                <Link
                  href="/calendar"
                  className="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  달력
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
          <Link
            href="/calendar"
            className="flex-1 text-center py-2 text-sm font-medium text-gray-600 bg-white rounded-lg shadow-sm hover:text-indigo-600 transition-colors"
          >
            달력
          </Link>
        </div>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-4">
            <p className="text-gray-600">
              {filteredSchedules.length}개의 일정
              {filteredSchedules.length !== schedules.length && (
                <span className="text-gray-400 text-sm ml-1">
                  (전체 {schedules.length}개 중)
                </span>
              )}
            </p>
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-600 bg-white rounded-lg shadow-sm hover:text-indigo-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              필터
            </button>
          </div>
          <button
            onClick={handleOpenCreate}
            disabled={projects.length === 0}
            className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-300 transition-colors flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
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
            새 일정
          </button>
        </div>

        {/* No Projects Warning */}
        {!loading && projects.length === 0 && (
          <div className="bg-yellow-50 text-yellow-800 p-4 rounded-lg mb-6">
            <div className="flex items-center gap-2">
              <svg
                className="w-5 h-5 text-yellow-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <p className="text-sm">
                일정을 생성하려면 먼저{' '}
                <Link href="/projects" className="underline font-medium">
                  프로젝트
                </Link>
                를 만들어주세요.
              </p>
            </div>
          </div>
        )}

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

        {/* Main Content Grid */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <aside
            className={`lg:w-72 flex-shrink-0 space-y-4 ${
              showFilters ? 'block' : 'hidden lg:block'
            }`}
          >
            <DateFilter
              onChange={handleDateFilterChange}
              initialFilterType={dateFilterType}
            />
            <ProjectFilter
              projects={projects}
              onChange={handleProjectFilterChange}
              initialSelectedIds={selectedProjectIds}
            />
          </aside>

          {/* Schedule List */}
          <div className="flex-1 min-w-0">
            <ScheduleListView
              schedules={filteredSchedules}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onComplete={handleComplete}
              onProgressUpdate={handleProgressUpdate}
              loading={loading}
            />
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
      />
    </main>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardPageContent />
    </ProtectedRoute>
  );
}
