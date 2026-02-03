// Project types for frontend

export interface Project {
  id: number;
  name: string;
  color: string;
  description: string | null;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectCreate {
  name: string;
  color: string;
  description?: string;
}

export interface ProjectUpdate {
  name?: string;
  color?: string;
  description?: string;
}
