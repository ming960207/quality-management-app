
import { getProducts } from '@/app/products/actions';
import { getCertifications } from './actions';
import CertificationsClient from './client';

export default async function CertificationsPage() {
  const initialCertifications = await getCertifications();
  const initialProducts = await getProducts();

  return (
    <CertificationsClient
      initialCertifications={initialCertifications}
      initialProducts={initialProducts}
    />
  );
}
