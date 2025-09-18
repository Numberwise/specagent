import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface SelectedNodeContextType {
  selectedNode: any;
  setSelectedNode: (node: any) => void;
}

const SelectedNodeContext = createContext<SelectedNodeContextType | undefined>(undefined);

export function SelectedNodeProvider({ children }: { children: ReactNode }) {
  const [selectedNode, setSelectedNode] = useState<any>(() => {
    // Initialize from localStorage
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('selectedNode');
      return stored ? JSON.parse(stored) : null;
    }
    return null;
  });

  // Update localStorage when selectedNode changes
  useEffect(() => {
    if (selectedNode) {
      localStorage.setItem('selectedNode', JSON.stringify(selectedNode));
    } else {
      localStorage.removeItem('selectedNode');
    }
  }, [selectedNode]);

  return (
    <SelectedNodeContext.Provider value={{ selectedNode, setSelectedNode }}>
      {children}
    </SelectedNodeContext.Provider>
  );
}

export function useSelectedNode() {
  const context = useContext(SelectedNodeContext);
  if (!context) {
    throw new Error('useSelectedNode must be used within a SelectedNodeProvider');
  }
  return context;
}