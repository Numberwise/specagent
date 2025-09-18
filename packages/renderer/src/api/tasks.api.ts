// Task types matching the database schema
export interface Task {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  title: string;
  description?: string;
  type: 'feature' | 'bug' | 'refactor' | 'ops' | 'other';
  status: 'todo' | 'in_progress' | 'completed' | 'archived';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  impact?: string;
  points: number;
  ticketId?: string;
  
  // Timeline/Planning fields
  lane?: string;
  week?: number;
  priorityOrder: number;
  
  // Eisenhower Matrix fields
  urgent: boolean;
  important: boolean;
  
  // Relationships
  projectId: string;
  assignedAgentId?: string;
  assignedAgent?: any;
  parentTaskId?: string;
  parentTask?: Task;
  subTasks?: Task[];
  
  // AI-related fields
  aiGenerated: boolean;
  aiContext?: any;
  executionLog?: any;
  
  // Metadata
  metadata?: Record<string, any>;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  type: 'feature' | 'bug' | 'refactor' | 'ops' | 'other';
  priority?: 'urgent' | 'high' | 'medium' | 'low';
  impact?: string;
  points?: number;
  ticketId?: string;
  lane?: string;
  week?: number;
  urgent?: boolean;
  important?: boolean;
  projectId?: string;
  metadata?: Record<string, any>;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  type?: 'feature' | 'bug' | 'refactor' | 'ops' | 'other';
  status?: 'todo' | 'in_progress' | 'completed' | 'archived';
  priority?: 'urgent' | 'high' | 'medium' | 'low';
  impact?: string;
  points?: number;
  ticketId?: string;
  lane?: string;
  week?: number | null;
  priorityOrder?: number;
  urgent?: boolean;
  important?: boolean;
  assignedAgentId?: string | null;
  metadata?: Record<string, any>;
}

export interface TaskFilters {
  type?: string[];
  status?: string[];
  priority?: string[];
  lane?: string[];
  week?: number;
  urgent?: boolean;
  important?: boolean;
  assignedAgentId?: string | null;
}

export interface TaskListParams {
  projectId?: string;
  filters?: TaskFilters;
  orderBy?: {
    field: 'createdAt' | 'updatedAt' | 'title' | 'priority' | 'priorityOrder' | 'week';
    direction: 'asc' | 'desc';
  };
  limit?: number;
  offset?: number;
}

export interface TaskHistory {
  id: string;
  createdAt: Date;
  taskId: string;
  action: string;
  changes: any;
  userId?: string;
  agentId?: string;
}

class TasksAPI {
  async create(input: CreateTaskInput): Promise<Task> {
    return window.api.tasks.create(input);
  }

  async update(id: string, data: UpdateTaskInput): Promise<Task> {
    return window.api.tasks.update(id, data);
  }

  async delete(id: string): Promise<{ success: boolean }> {
    return window.api.tasks.delete(id);
  }

  async list(params?: TaskListParams): Promise<Task[]> {
    return window.api.tasks.list();
  }

  async get(id: string): Promise<Task | null> {
    return window.api.tasks.get(id);
  }

  async reorder(taskId: string, newOrder: number, lane?: string, week?: number): Promise<Task> {
    // This needs to be implemented in the preload/main process
    throw new Error('reorder not implemented yet');
  }

  async getHistory(taskId: string): Promise<TaskHistory[]> {
    // This needs to be implemented in the preload/main process
    throw new Error('getHistory not implemented yet');
  }

  // Listen for real-time updates
  onUpdate(callback: (event: { action: string; task?: Task; taskId?: string }) => void) {
    // This needs to be implemented in the preload/main process
    console.warn('onUpdate not implemented yet');
  }
  
  // Remove listener
  offUpdate(callback: (event: { action: string; task?: Task; taskId?: string }) => void) {
    // This needs to be implemented in the preload/main process
    console.warn('offUpdate not implemented yet');
  }
}

export const tasksApi = new TasksAPI();