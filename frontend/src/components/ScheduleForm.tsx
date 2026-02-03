'use client';

import { useState, useEffect, FormEvent } from 'react';
import {
  Schedule,
  ScheduleCreate,
  ScheduleUpdate,
  ScheduleStatus,
  STATUS_LABELS,
} from '@/types/schedule';
import { Project } from '@/types/project';
import TimePicker from './TimePicker';
import ProgressSlider from './ProgressSlider';

interface ScheduleFormProps {
  schedule?: Schedule | null;
  projects: Project[];
  onSubmit: (data: ScheduleCreate | ScheduleUpdate) => Promise<void>;
  onCancel: () => void;
  isOpen: boolean;
  defaultDate?: string; // Optional default date in YYYY-MM-DD format
}

const STATUS_OPTIONS: ScheduleStatus[] = ['pending', 'in_progress', 'completed', 'cancelled'];

export default function ScheduleForm({
  schedule,
  projects,
  onSubmit,
  onCancel,
  isOpen,
  defaultDate,
}: ScheduleFormProps) {
  const [projectId, setProjectId] = useState<number | ''>('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState<string | null>(null);
  const [endTime, setEndTime] = useState<string | null>(null);
  const [status, setStatus] = useState<ScheduleStatus>('pending');
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditMode = !!schedule;

  // Initialize form when schedule changes or modal opens
  useEffect(() => {
    if (schedule) {
      setProjectId(schedule.project_id);
      setTitle(schedule.title);
      setDate(schedule.date);
      setStartTime(schedule.start_time);
      setEndTime(schedule.end_time);
      setStatus(schedule.status);
      setProgress(schedule.progress);
    } else {
      setProjectId(projects.length > 0 ? projects[0].id : '');
      setTitle('');
      setDate(defaultDate || new Date().toISOString().split('T')[0]); // Use defaultDate or today
      setStartTime(null);
      setEndTime(null);
      setStatus('pending');
      setProgress(0);
    }
    setError(null);
  }, [schedule, isOpen, projects, defaultDate]);

  const validateForm = (): boolean => {
    if (!projectId) {
      setError('프로젝트를 선택해주세요.');
      return false;
    }
    if (!title.trim()) {
      setError('제목을 입력해주세요.');
      return false;
    }
    if (title.trim().length > 200) {
      setError('제목은 200자 이하로 입력해주세요.');
      return false;
    }
    if (!date) {
      setError('날짜를 선택해주세요.');
      return false;
    }
    if (startTime && endTime && startTime > endTime) {
      setError('종료 시간은 시작 시간 이후여야 합니다.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isEditMode) {
        const data: ScheduleUpdate = {
          title: title.trim(),
          date,
          start_time: startTime,
          end_time: endTime,
          status,
          progress,
        };
        await onSubmit(data);
      } else {
        const data: ScheduleCreate = {
          project_id: projectId as number,
          title: title.trim(),
          date,
          start_time: startTime,
          end_time: endTime,
          status,
          progress,
        };
        await onSubmit(data);
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('일정 저장에 실패했습니다.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setError(null);
    onCancel();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            {isEditMode ? '일정 수정' : '새 일정'}
          </h2>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
              <p className="text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Project Selection */}
            {!isEditMode && (
              <div>
                <label
                  htmlFor="project"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  프로젝트 <span className="text-red-500">*</span>
                </label>
                <select
                  id="project"
                  value={projectId}
                  onChange={(e) => {
                    setProjectId(e.target.value ? parseInt(e.target.value, 10) : '');
                    if (error) setError(null);
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                  disabled={loading}
                >
                  <option value="">프로젝트를 선택하세요</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
                {projectId && (
                  <div className="flex items-center gap-2 mt-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor: projects.find((p) => p.id === projectId)?.color,
                      }}
                    />
                    <span className="text-sm text-gray-600">
                      {projects.find((p) => p.id === projectId)?.name}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                제목 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                placeholder="일정 제목을 입력하세요"
                disabled={loading}
                maxLength={200}
              />
              <p className="mt-1 text-xs text-gray-500">{title.length}/200</p>
            </div>

            {/* Date */}
            <div>
              <label
                htmlFor="date"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                날짜 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                disabled={loading}
              />
            </div>

            {/* Time Range */}
            <div className="grid grid-cols-2 gap-4">
              <TimePicker
                id="startTime"
                label="시작 시간"
                value={startTime}
                onChange={setStartTime}
                disabled={loading}
              />
              <TimePicker
                id="endTime"
                label="종료 시간"
                value={endTime}
                onChange={setEndTime}
                disabled={loading}
              />
            </div>

            {/* Status */}
            <div>
              <label
                htmlFor="status"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                상태
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ScheduleStatus)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                disabled={loading}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>

            {/* Progress */}
            <div>
              <ProgressSlider
                value={progress}
                onChange={setProgress}
                disabled={loading}
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-300 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    저장 중...
                  </>
                ) : (
                  '저장'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
