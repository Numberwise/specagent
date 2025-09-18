import { ProductContent } from '../components/ProductContent';

interface ProductPlanningProps {
  selectedNode: any;
}

export function ProductPlanning({ selectedNode }: ProductPlanningProps) {
  return <ProductContent selectedNode={selectedNode} />;
}