'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import ScheduleList from '@/components/ScheduleList';
import ScheduleForm from '@/components/ScheduleForm';
import { Schedule, ScheduleCreate, ScheduleUpdate } from '@/types/schedule';
import { Project } from '@/types/project';

function SchedulesPageContent() {
  const { user, logout } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);

  // Fetch schedules from API
  const fetchSchedules = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('인증 토큰이 없습니다.');
      }

      const response = await fetch('/api/schedules', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('인증이 만료되었습니다. 다시 로그인해주세요.');
        }
        throw new Error('일정 목록을 불러오는데 실패했습니다.');
      }

      const data: Schedule[] = await response.json();
      setSchedules(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('일정 목록을 불러오는데 실패했습니다.');
      }
    }
  }, []);

  // Fetch projects from API
  const fetchProjects = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('인증 토큰이 없습니다.');
      }

      const response = await fetch('/api/projects', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('인증이 만료되었습니다. 다시 로그인해주세요.');
        }
        throw new Error('프로젝트 목록을 불러오는데 실패했습니다.');
      }

      const data: Project[] = await response.json();
      setProjects(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('프로젝트 목록을 불러오는데 실패했습니다.');
      }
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

  // Create schedule
  const handleCreate = async (data: ScheduleCreate | ScheduleUpdate) => {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('인증 토큰이 없습니다.');
    }

    const response = await fetch('/api/schedules', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || '일정 생성에 실패했습니다.');
    }

    setIsFormOpen(false);
    await fetchSchedules();
  };

  // Update schedule
  const handleUpdate = async (data: ScheduleCreate | ScheduleUpdate) => {
    if (!editingSchedule) return;

    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('인증 토큰이 없습니다.');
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
      throw new Error(errorData.detail || '일정 수정에 실패했습니다.');
    }

    setIsFormOpen(false);
    setEditingSchedule(null);
    await fetchSchedules();
  };

  // Delete schedule
  const handleDelete = async (schedule: Schedule) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('인증 토큰이 없습니다.');
      return;
    }

    try {
      const response = await fetch(`/api/schedules/${schedule.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || '일정 삭제에 실패했습니다.');
      }

      await fetchSchedules();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('일정 삭제에 실패했습니다.');
      }
    }
  };

  // Update progress (optimistic UI)
  const handleProgressUpdate = async (scheduleId: number, progress: number) => {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('인증 토큰이 없습니다.');
    }

    // Optimistic update
    setSchedules((prev) =>
      prev.map((s) =>
        s.id === scheduleId ? { ...s, progress } : s
      )
    );

    try {
      const response = await fetch(`/api/schedules/${scheduleId}/progress`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ progress }),
      });

      if (!response.ok) {
        // Revert on error
        await fetchSchedules();
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || '진행률 업데이트에 실패했습니다.');
      }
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
      <header className="bg-white shadow-sm">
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
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
              </Link>
              <h1 className="text-2xl font-bold text-gray-800">일정</h1>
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
                  href="/calendar"
                  className="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  달력
                </Link>
              </nav>
              {user && (
                <span className="text-sm text-gray-600 hidden sm:inline">{user.username}</span>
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
        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <p className="text-gray-600">총 {schedules.length}개의 일정</p>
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

        {/* Schedule List */}
        <ScheduleList
          schedules={schedules}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onProgressUpdate={handleProgressUpdate}
          loading={loading}
        />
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

export default function SchedulesPage() {
  return (
    <ProtectedRoute>
      <SchedulesPageContent />
    </ProtectedRoute>
  );
}
