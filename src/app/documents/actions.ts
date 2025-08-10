
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { Document } from './types';

const DocumentSchema = z.object({
  name: z.string().min(1, '文档名称不能为空'),
  url: z.string().url('必须是一个有效的URL'),
  type: z.string().min(1, '文档类型不能为空'),
  relatedId: z.string().min(1, '必须提供关联ID'),
  tableName: z.string().min(1, '必须提供关联表名'),
});

export type DocumentInput = z.infer<typeof DocumentSchema>;

export async function getDocuments(relatedId?: string, tableName?: string): Promise<Document[]> {
  // TODO: Implement MySQL query.
  // If relatedId and tableName are provided, filter by them.
  // e.g., SELECT * FROM documents WHERE related_id = ? AND table_name = ?
  console.log(`Fetching documents from MySQL is not implemented. Filters: ${relatedId}, ${tableName}`);
  return [];
}

export async function addDocument(docData: DocumentInput) {
  const validation = DocumentSchema.safeParse(docData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }
  
  try {
    // TODO: Implement MySQL INSERT for a new document.
    const newDocId = `doc_${new Date().getTime()}`;
    console.log('Adding document to MySQL is not implemented.');

    revalidatePath('/documents');
    return { success: true, id: newDocId };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to add document' };
  }
}

export async function deleteDocument(id: string) {
  try {
    // TODO: Implement MySQL DELETE for the document with the given id.
    console.log(`Deleting document ${id} from MySQL is not implemented.`);
    revalidatePath('/documents');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete document' };
  }
}
