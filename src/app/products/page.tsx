
import { getProducts } from './actions';
import ProductsClient from './products-client';

export default async function ProductsPage() {
  // Fetch initial data on the server
  const initialProducts = await getProducts();

  return <ProductsClient initialProducts={initialProducts} />;
}
