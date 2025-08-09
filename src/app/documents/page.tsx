
import { getDocuments } from './actions';
import DocumentsClient from './client';

export default async function DocumentsPage() {
  const initialDocuments = await getDocuments();

  return <DocumentsClient initialDocuments={initialDocuments} />;
}
