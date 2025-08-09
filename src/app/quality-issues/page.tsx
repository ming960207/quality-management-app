import { getProducts } from '@/app/products/actions';
import { getQualityIssues } from './actions';
import QualityIssuesClient from './client';

export default async function QualityIssuesPage() {
  const initialIssues = await getQualityIssues();
  const initialProducts = await getProducts();

  return (
    <QualityIssuesClient
      initialIssues={initialIssues}
      initialProducts={initialProducts}
    />
  );
}
