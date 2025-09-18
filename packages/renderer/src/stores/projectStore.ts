import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { persist } from 'zustand/middleware';
import type { Project } from '../components/ProjectSwitcher';

interface ProjectState {
  // State
  current: Project | null;
  recent: Project[];
  all: Project[];
  creating: boolean;
  switching: boolean;
  error: string | null;
  
  // Actions
  loadProjects: () => Promise<void>;
  createProject: (params: { name: string; type: Project['type']; path?: string }) => Promise<void>;
  switchProject: (projectId: string) => Promise<void>;
  updateProject: (projectId: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  setCurrentProject: (project: Project | null) => void;
  addRecentProject: (project: Project) => void;
}

// Maximum number of recent projects to keep
const MAX_RECENT_PROJECTS = 5;

export const useProjectStore = create<ProjectState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        // Initial state
        current: null,
        recent: [],
        all: [],
        creating: false,
        switching: false,
        error: null,
        
        // Load all projects from backend
        loadProjects: async () => {
          try {
            // Check if running in browser mode
            if (!window.api?.projects) {
              // Mock data for browser mode
              set({
                all: [],
                error: null
              });
              return;
            }
            
            const projects = await window.api.projects.list();
            
            set({
              all: projects,
              error: null
            });
          } catch (error: any) {
            set({ error: error.message });
            console.error('Failed to load projects:', error);
          }
        },
        
        // Create a new project
        createProject: async ({ name, type, path }) => {
          set({ creating: true, error: null });
          
          try {
            // Check if running in browser mode
            if (!window.api?.projects) {
              // Mock implementation for browser mode
              const mockProject: Project = {
                id: crypto.randomUUID(),
                name,
                path: path || `/mock/projects/${name.toLowerCase().replace(/\s+/g, '-')}`,
                type: type as Project['type'],
                status: 'active',
                lastOpened: new Date(),
                createdAt: new Date()
              };
              
              // Simulate async delay
              await new Promise(resolve => setTimeout(resolve, 500));
              
              // Add to all projects and set as current
              set((state) => ({
                all: [...state.all, mockProject],
                current: mockProject,
                creating: false,
                error: null
              }));
              
              // Add to recent projects
              get().addRecentProject(mockProject);
              return;
            }
            
            const project = await window.api.projects.create({ name, type, path });
            
            // Add to all projects and set as current
            set((state) => ({
              all: [...state.all, project],
              current: project,
              creating: false,
              error: null
            }));
            
            // Add to recent projects
            get().addRecentProject(project);
          } catch (error: any) {
            set({ 
              creating: false, 
              error: error.message 
            });
            throw error;
          }
        },
        
        // Switch to a different project
        switchProject: async (projectId: string) => {
          set({ switching: true, error: null });
          
          try {
            const project = get().all.find(p => p.id === projectId);
            if (!project) {
              throw new Error('Project not found');
            }
            
            // TODO: Implement IPC call to switch project context
            await window.api.projects.switch(projectId);
            
            // Update current project
            set({
              current: project,
              switching: false,
              error: null
            });
            
            // Add to recent projects
            get().addRecentProject(project);
          } catch (error: any) {
            set({ 
              switching: false, 
              error: error.message 
            });
            console.error('Failed to switch project:', error);
          }
        },
        
        // Update project details
        updateProject: async (projectId: string, updates: Partial<Project>) => {
          try {
            // TODO: Implement IPC call to update project
            const updated = await window.api.projects.update(projectId, updates);
            
            set((state) => ({
              all: state.all.map(p => p.id === projectId ? updated : p),
              current: state.current?.id === projectId ? updated : state.current,
              recent: state.recent.map(p => p.id === projectId ? updated : p),
              error: null
            }));
          } catch (error: any) {
            set({ error: error.message });
            console.error('Failed to update project:', error);
          }
        },
        
        // Delete a project
        deleteProject: async (projectId: string) => {
          try {
            // TODO: Implement IPC call to delete project
            await window.api.projects.delete(projectId);
            
            set((state) => ({
              all: state.all.filter(p => p.id !== projectId),
              current: state.current?.id === projectId ? null : state.current,
              recent: state.recent.filter(p => p.id !== projectId),
              error: null
            }));
          } catch (error: any) {
            set({ error: error.message });
            console.error('Failed to delete project:', error);
          }
        },
        
        // Set current project (used for initialization)
        setCurrentProject: (project: Project | null) => {
          set({ current: project });
        },
        
        // Add project to recent list
        addRecentProject: (project: Project) => {
          set((state) => {
            // Remove project if it already exists in recent
            const filtered = state.recent.filter(p => p.id !== project.id);
            
            // Add to beginning and limit to max
            const recent = [
              { ...project, lastOpened: new Date() },
              ...filtered
            ].slice(0, MAX_RECENT_PROJECTS);
            
            return { recent };
          });
        }
      }),
      {
        name: 'project-store',
        // Only persist certain fields
        partialize: (state) => ({
          current: state.current,
          recent: state.recent
        })
      }
    )
  )
);

// Initialize store on app start
if (typeof window !== 'undefined' && window.api?.projects) {
  // Load all projects
  useProjectStore.getState().loadProjects();
  
  // Load current project
  window.api.projects.current().then(project => {
    if (project) {
      useProjectStore.getState().setCurrentProject(project);
      useProjectStore.getState().addRecentProject(project);
    }
  }).catch(console.error);
}