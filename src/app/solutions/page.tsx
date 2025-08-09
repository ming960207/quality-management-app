
import { getSolutions } from './actions';
import { getProducts } from '@/app/products/actions';
import SolutionsClient from './client';

export default async function SolutionsPage() {
  const initialSolutions = await getSolutions();
  const initialProducts = await getProducts();

  return (
    <SolutionsClient
      initialSolutions={initialSolutions}
      initialProducts={initialProducts}
    />
  );
}
