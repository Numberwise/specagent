import { Box } from '@mantine/core';
import { ProductContentConnected } from '../components/ProductContentConnected';
import { useSelectedNode } from '../contexts/SelectedNodeContext';

export function ProductStory() {
  const { selectedNode } = useSelectedNode();
  
  return (
    <Box>
      <ProductContentConnected selectedNode={selectedNode} />
    </Box>
  );
}