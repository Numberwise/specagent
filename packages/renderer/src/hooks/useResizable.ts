import { useState, useRef, useCallback, useEffect } from 'react';

interface UseResizableOptions {
  initialSize: number;
  minSize: number;
  maxSize: number;
  direction: 'horizontal' | 'vertical';
  isRightPanel?: boolean;
  onResize?: (size: number) => void;
}

export function useResizable({
  initialSize,
  minSize,
  maxSize,
  direction,
  isRightPanel = false,
  onResize,
}: UseResizableOptions) {
  const [size, setSize] = useState(initialSize);
  const [isResizing, setIsResizing] = useState(false);
  const startPosRef = useRef(0);
  const startSizeRef = useRef(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsResizing(true);
    startPosRef.current = direction === 'horizontal' ? e.clientX : e.clientY;
    startSizeRef.current = size;
    e.preventDefault();
  }, [direction, size]);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing) return;

      const currentPos = direction === 'horizontal' ? e.clientX : e.clientY;
      let diff = currentPos - startPosRef.current;
      
      // For right panel, invert the diff so dragging right increases width
      if (isRightPanel && direction === 'horizontal') {
        diff = -diff;
      }
      
      const newSize = Math.min(maxSize, Math.max(minSize, startSizeRef.current + diff));
      
      setSize(newSize);
      onResize?.(newSize);
    },
    [isResizing, direction, minSize, maxSize, isRightPanel, onResize]
  );

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize';
      document.body.style.userSelect = 'none';
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp, direction]);

  return {
    size,
    handleMouseDown,
    isResizing,
  };
}