import { SegmentedControl } from '@mantine/core';
import { useViewStore } from '../stores/viewStore';
import { useEffect } from 'react';
import type { ViewMode } from '@specagent/shared';

export function ViewSwitcher() {
  const { currentView, setView } = useViewStore();

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) {
        switch (e.key) {
          case '1':
            setView('constraints');
            break;
          case '2':
            setView('file-explorer');
            break;
          case '3':
            setView('story');
            break;
          case '4':
            setView('branches');
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [setView]);

  return (
    <SegmentedControl
      value={currentView}
      onChange={(value) => setView(value as ViewMode)}
      data={[
        { value: 'constraints', label: 'Constraints' },
        { value: 'file-explorer', label: 'Files' },
        { value: 'story', label: 'Story' },
        { value: 'branches', label: 'Branches' }
      ]}
      fullWidth
    />
  );
}
