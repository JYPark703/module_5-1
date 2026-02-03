'use client';

import { Project } from '@/types/project';

interface ProjectListProps {
  projects: Project[];
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  loading?: boolean;
}

export default function ProjectList({
  projects,
  onEdit,
  onDelete,
  loading = false,
}: ProjectListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (projects.length === 0) {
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
              d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
            />
          </svg>
        </div>
        <p className="text-gray-600 text-lg">프로젝트가 없습니다.</p>
        <p className="text-gray-500 text-sm mt-1">
          새 프로젝트를 생성하세요.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  const handleDelete = () => {
    if (window.confirm(`"${project.name}" 프로젝트를 삭제하시겠습니까?`)) {
      onDelete(project);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
      {/* Color Bar */}
      <div
        className="h-2"
        style={{ backgroundColor: project.color }}
      />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {/* Color Indicator */}
            <div
              className="w-4 h-4 rounded-full flex-shrink-0"
              style={{ backgroundColor: project.color }}
            />
            <h3 className="text-lg font-semibold text-gray-800 line-clamp-1">
              {project.name}
            </h3>
          </div>
        </div>

        {/* Description */}
        <div className="mb-4 min-h-[48px]">
          {project.description ? (
            <p className="text-gray-600 text-sm line-clamp-2">
              {project.description}
            </p>
          ) : (
            <p className="text-gray-400 text-sm italic">
              설명이 없습니다
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-3 border-t border-gray-100">
          <button
            onClick={() => onEdit(project)}
            className="flex-1 px-3 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
          >
            수정
          </button>
          <button
            onClick={handleDelete}
            className="flex-1 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  );
}
