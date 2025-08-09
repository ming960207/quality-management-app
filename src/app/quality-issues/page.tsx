
import { getProducts } from '@/app/products/actions';
import { getQualityIssues, getReworks } from './actions';
import QualityIssuesClient from './client';

export default async function QualityIssuesPage() {
  const initialIssues = await getQualityIssues();
  const initialProducts = await getProducts();
  const initialReworks = await getReworks();

  return (
    <QualityIssuesClient
      initialIssues={initialIssues}
      initialProducts={initialProducts}
      initialReworks={initialReworks}
    />
  );
}
