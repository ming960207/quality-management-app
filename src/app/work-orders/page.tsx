
import { getProducts } from '@/app/products/actions';
import { getWorkOrders } from './actions';
import WorkOrdersClient from './client';

export default async function WorkOrdersPage() {
  const initialWorkOrders = await getWorkOrders();
  const initialProducts = await getProducts();

  return (
    <WorkOrdersClient
      initialWorkOrders={initialWorkOrders}
      initialProducts={initialProducts}
    />
  );
}

    