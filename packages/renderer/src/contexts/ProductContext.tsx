import { createContext, useContext, useState, ReactNode } from 'react';

interface ProductContextType {
  selectedNode: any;
  setSelectedNode: (node: any) => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
  const [selectedNode, setSelectedNode] = useState<any>(null);

  return (
    <ProductContext.Provider value={{ selectedNode, setSelectedNode }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProduct() {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProduct must be used within a ProductProvider');
  }
  return context;
}