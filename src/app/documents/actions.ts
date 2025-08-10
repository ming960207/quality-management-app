
'use server';

import { db } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

export interface Document {
  id: string;
  name: string;
  url: string;
  type: string;
  createdAt: string; // ISO 8601 string
}

const DocumentSchema = z.object({
  name: z.string().min(1, '文档名称不能为空'),
  url: z.string().url('必须是一个有效的URL'),
  type: z.string().min(1, '文档类型不能为空'),
  createdAt: z.string().min(1, '创建日期不能为空'),
});

export type DocumentInput = z.infer<typeof DocumentSchema>;

export async function getDocuments(): Promise<Document[]> {
  try {
    // const snapshot = await db.collection('documents').orderBy('createdAt', 'desc').get();
    // if (snapshot.empty) {
      return [];
    // }
    // const documents: Document[] = [];
    // snapshot.forEach((doc) => {
    //   documents.push({ id: doc.id, ...doc.data() } as Document);
    // });
    // return documents;
  } catch (error) {
    console.error('Error getting documents: ', error);
    return [];
  }
}

export async function addDocument(docData: DocumentInput) {
  try {
    const validatedData = DocumentSchema.parse(docData);
    // const docRef = await db.collection('documents').add(validatedData);
    revalidatePath('/documents');
    return { success: true, id: 'temp-id' /* docRef.id */ };
  } catch (error: any) {
    console.error('Error adding document: ', error);
    return { success: false, error: error.message || 'Failed to add document' };
  }
}

export async function deleteDocument(id: string) {
  try {
    // await db.collection('documents').doc(id).delete();
    revalidatePath('/documents');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting document: ', error);
    return { success: false, error: error.message || 'Failed to delete document' };
  }
}
