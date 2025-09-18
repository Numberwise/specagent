export interface UserPreferences {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  
  // UI State
  activeView: 'timeline' | 'kanban' | 'eisenhower';
  collapsedSections: string[];
  panelSizes: Record<string, number>;
  
  // Task View Preferences  
  taskFilters: Record<string, any>;
  taskSorting: Record<string, any>;
  hiddenLanes: string[];
  weekViewRange: number;
  
  // Theme and Display
  theme: 'light' | 'dark' | 'auto';
  compactMode: boolean;
  showCompletedTasks: boolean;
  
  // Additional preferences
  metadata?: Record<string, any>;
}

export interface PreferencesUpdateInput {
  activeView?: 'timeline' | 'kanban' | 'eisenhower';
  collapsedSections?: string[];
  panelSizes?: Record<string, number>;
  taskFilters?: Record<string, any>;
  taskSorting?: Record<string, any>;
  hiddenLanes?: string[];
  weekViewRange?: number;
  theme?: 'light' | 'dark' | 'auto';
  compactMode?: boolean;
  showCompletedTasks?: boolean;
  metadata?: Record<string, any>;
}

class PreferencesAPI {
  async load(): Promise<UserPreferences> {
    return window.electron.invoke('preferences:load');
  }

  async save(updates: PreferencesUpdateInput): Promise<UserPreferences> {
    return window.electron.invoke('preferences:save', updates);
  }

  async reset(): Promise<UserPreferences> {
    return window.electron.invoke('preferences:reset');
  }

  // Listen for preferences updates
  onUpdate(callback: (preferences: UserPreferences) => void) {
    window.electron.on('preferences:updated', (_, preferences) => callback(preferences));
  }
  
  // Remove listener
  offUpdate(callback: (preferences: UserPreferences) => void) {
    window.electron.off('preferences:updated', (_, preferences) => callback(preferences));
  }
}

export const preferencesApi = new PreferencesAPI();