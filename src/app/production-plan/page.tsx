

import { productionPlans, products } from '@/lib/placeholder-data';
import ProductionPlanClient from './client';

export default function ProductionPlanPage() {
  return (
    <ProductionPlanClient initialPlans={productionPlans} products={products} />
  );
}
