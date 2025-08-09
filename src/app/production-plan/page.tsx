import { getProducts } from '@/app/products/actions';
import { getProductionPlans } from './actions';
import ProductionPlanClient from './client';

export default async function ProductionPlanPage() {
  const initialPlans = await getProductionPlans();
  const initialProducts = await getProducts();

  return (
    <ProductionPlanClient
      initialPlans={initialPlans}
      initialProducts={initialProducts}
    />
  );
}
