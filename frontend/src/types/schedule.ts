// Schedule types for frontend

export type ScheduleStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface ProjectInfo {
  name: string;
  color: string;
}

export interface Schedule {
  id: number;
  project_id: number;
  title: string;
  date: string; // YYYY-MM-DD format
  start_time: string | null; // HH:MM:SS format
  end_time: string | null; // HH:MM:SS format
  status: ScheduleStatus;
  progress: number; // 0-100
  created_at: string;
  updated_at: string | null;
  project: ProjectInfo;
}

export interface ScheduleCreate {
  project_id: number;
  title: string;
  date: string; // YYYY-MM-DD format
  start_time?: string | null; // HH:MM:SS format
  end_time?: string | null; // HH:MM:SS format
  status?: ScheduleStatus;
  progress?: number;
}

export interface ScheduleUpdate {
  title?: string;
  date?: string;
  start_time?: string | null;
  end_time?: string | null;
  status?: ScheduleStatus;
  progress?: number;
}

export interface ScheduleProgressUpdate {
  progress: number;
}

// Status labels in Korean
export const STATUS_LABELS: Record<ScheduleStatus, string> = {
  pending: '대기중',
  in_progress: '진행중',
  completed: '완료',
  cancelled: '취소',
};

// Status colors for badges
export const STATUS_COLORS: Record<ScheduleStatus, { bg: string; text: string }> = {
  pending: { bg: 'bg-gray-100', text: 'text-gray-700' },
  in_progress: { bg: 'bg-blue-100', text: 'text-blue-700' },
  completed: { bg: 'bg-green-100', text: 'text-green-700' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-700' },
};
