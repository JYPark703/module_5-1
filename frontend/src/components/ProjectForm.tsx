'use client';

import { useState, useEffect, FormEvent } from 'react';
import ColorPicker from './ColorPicker';
import { Project, ProjectCreate, ProjectUpdate } from '@/types/project';

interface ProjectFormProps {
  project?: Project | null;
  onSubmit: (data: ProjectCreate | ProjectUpdate) => Promise<void>;
  onCancel: () => void;
  isOpen: boolean;
}

export default function ProjectForm({
  project,
  onSubmit,
  onCancel,
  isOpen,
}: ProjectFormProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#3B82F6');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditMode = !!project;

  // Initialize form when project changes or modal opens
  useEffect(() => {
    if (project) {
      setName(project.name);
      setColor(project.color);
      setDescription(project.description || '');
    } else {
      setName('');
      setColor('#3B82F6');
      setDescription('');
    }
    setError(null);
  }, [project, isOpen]);

  const validateForm = (): boolean => {
    if (!name.trim()) {
      setError('프로젝트명을 입력해주세요.');
      return false;
    }
    if (name.trim().length > 100) {
      setError('프로젝트명은 100자 이하로 입력해주세요.');
      return false;
    }
    if (!color) {
      setError('색상을 선택해주세요.');
      return false;
    }
    if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
      setError('올바른 색상 코드를 입력해주세요.');
      return false;
    }
    if (description.length > 500) {
      setError('설명은 500자 이하로 입력해주세요.');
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
      const data: ProjectCreate | ProjectUpdate = {
        name: name.trim(),
        color,
        description: description.trim() || undefined,
      };
      await onSubmit(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('프로젝트 저장에 실패했습니다.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setName('');
    setColor('#3B82F6');
    setDescription('');
    setError(null);
    onCancel();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            {isEditMode ? '프로젝트 수정' : '새 프로젝트'}
          </h2>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
              <p className="text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Project Name */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                프로젝트명 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                placeholder="프로젝트명을 입력하세요"
                disabled={loading}
                maxLength={100}
              />
              <p className="mt-1 text-xs text-gray-500">
                {name.length}/100
              </p>
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                색상 <span className="text-red-500">*</span>
              </label>
              <ColorPicker
                value={color}
                onChange={(newColor) => {
                  setColor(newColor);
                  if (error) setError(null);
                }}
                disabled={loading}
              />
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                설명
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (error) setError(null);
                }}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors resize-none"
                placeholder="프로젝트에 대한 설명을 입력하세요 (선택사항)"
                disabled={loading}
                maxLength={500}
              />
              <p className="mt-1 text-xs text-gray-500">
                {description.length}/500
              </p>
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
