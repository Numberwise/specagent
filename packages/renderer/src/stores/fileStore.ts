import { create } from 'zustand';
import type { FileItem } from '@specagent/shared';

interface FileState {
  currentPath: string;
  selectedFile: string | null;
  files: FileItem[];
  loading: boolean;
  error: string | null;
  setCurrentPath: (path: string) => void;
  setSelectedFile: (file: string | null) => void;
  setFiles: (files: FileItem[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useFileStore = create<FileState>((set) => ({
  currentPath: '/project',
  selectedFile: null,
  files: [],
  loading: false,
  error: null,
  setCurrentPath: (path) => set({ currentPath: path }),
  setSelectedFile: (file) => set({ selectedFile: file }),
  setFiles: (files) => set({ files }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error })
}));
