'use client';

import { useState, useEffect } from 'react';
import { Project } from '@/types/project';

interface ProjectFilterProps {
  projects: Project[];
  onChange: (selectedProjectIds: number[]) => void;
  initialSelectedIds?: number[];
}

export default function ProjectFilter({
  projects,
  onChange,
  initialSelectedIds,
}: ProjectFilterProps) {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(
    new Set(initialSelectedIds ?? projects.map((p) => p.id))
  );
  const [isExpanded, setIsExpanded] = useState(false);

  // Update selected IDs when projects change (e.g., new projects loaded)
  useEffect(() => {
    if (!initialSelectedIds) {
      setSelectedIds(new Set(projects.map((p) => p.id)));
    }
  }, [projects, initialSelectedIds]);

  // Handle checkbox change
  const handleToggle = (projectId: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(projectId)) {
      newSelected.delete(projectId);
    } else {
      newSelected.add(projectId);
    }
    setSelectedIds(newSelected);
    onChange(Array.from(newSelected));
  };

  // Handle select all / deselect all
  const handleToggleAll = () => {
    if (selectedIds.size === projects.length) {
      // Deselect all
      setSelectedIds(new Set());
      onChange([]);
    } else {
      // Select all
      const allIds = new Set(projects.map((p) => p.id));
      setSelectedIds(allIds);
      onChange(Array.from(allIds));
    }
  };

  const isAllSelected = selectedIds.size === projects.length;
  const isNoneSelected = selectedIds.size === 0;

  // Show only first 4 projects when collapsed
  const visibleProjects = isExpanded ? projects : projects.slice(0, 4);
  const hasMore = projects.length > 4;

  return (
    <div className="bg-white rounded-xl shadow-md p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg
            className="w-5 h-5 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
            />
          </svg>
          <h3 className="text-sm font-semibold text-gray-700">프로젝트 필터</h3>
        </div>
        <span className="text-xs text-gray-500">
          {selectedIds.size}/{projects.length}개 선택
        </span>
      </div>

      {/* Select All Checkbox */}
      <div className="border-b border-gray-100 pb-3">
        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={isAllSelected}
            onChange={handleToggleAll}
            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-600 transition-colors">
            {isAllSelected ? '전체 해제' : '전체 선택'}
          </span>
        </label>
      </div>

      {/* Project List */}
      {projects.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-2">
          프로젝트가 없습니다.
        </p>
      ) : (
        <div className="space-y-2">
          {visibleProjects.map((project) => (
            <label
              key={project.id}
              className="flex items-center gap-3 cursor-pointer group py-1"
            >
              <input
                type="checkbox"
                checked={selectedIds.has(project.id)}
                onChange={() => handleToggle(project.id)}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: project.color }}
              />
              <span className="text-sm text-gray-700 group-hover:text-indigo-600 transition-colors truncate">
                {project.name}
              </span>
            </label>
          ))}

          {/* Show More / Show Less Button */}
          {hasMore && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full text-sm text-indigo-600 hover:text-indigo-800 py-1 flex items-center justify-center gap-1 transition-colors"
            >
              {isExpanded ? (
                <>
                  접기
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </>
              ) : (
                <>
                  {projects.length - 4}개 더 보기
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Warning when none selected */}
      {isNoneSelected && projects.length > 0 && (
        <div className="bg-yellow-50 text-yellow-800 text-xs p-2 rounded-lg flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>선택된 프로젝트가 없어 모든 일정이 숨겨집니다.</span>
        </div>
      )}
    </div>
  );
}
