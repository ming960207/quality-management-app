
'use server';

import { db } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { addDocument } from '@/app/documents/actions';

const attachmentSchema = z.object({
  name: z.string(),
  url: z.string().url(),
});

export interface Solution {
    id: string;
    projectName: string;
    productId: string;
    replacementParts: string;
    notes: string;
    status: '分析中' | '已关闭' | '待定';
    attachments: { name: string; url: string }[];
}

const SolutionSchema = z.object({
    projectName: z.string().min(1, '项目名称不能为空'),
    productId: z.string().min(1, '必须选择一个产品'),
    replacementParts: z.string().optional(),
    notes: z.string().optional(),
    status: z.enum(['分析中', '已关闭', '待定']),
    attachments: z.array(attachmentSchema).optional(),
});

export type SolutionInput = z.infer<typeof SolutionSchema>;

async function addAttachmentsToDocuments(attachments: {name: string, url: string}[], documentType: string) {
    if (!attachments || attachments.length === 0) return;

    const docPromises = attachments.map(att => {
        return addDocument({
            name: att.name,
            url: att.url,
            type: documentType,
            createdAt: new Date().toISOString(),
        });
    });
    await Promise.all(docPromises);
}

export async function getSolutions(): Promise<Solution[]> {
  try {
    const snapshot = await db.collection('solutions').get();
    if (snapshot.empty) {
      return [];
    }
    const solutions: Solution[] = [];
    snapshot.forEach((doc) => {
       const data = doc.data();
      solutions.push({ 
        id: doc.id,
        attachments: data.attachments || [],
        ...data 
      } as Solution);
    });
    return solutions;
  } catch (error) {
    console.error('Error getting solutions: ', error);
    return [];
  }
}

export async function addSolution(solutionData: SolutionInput) {
  const validation = SolutionSchema.safeParse(solutionData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }
  
  try {
    // The client now handles compiling the full attachment list.
    // The attachments are also added to the documents collection on the client-side logic
    // by being part of the form submission data for other modules that need it.
    // For solutions, we just need to save the data.
    const docRef = await db.collection('solutions').add(validation.data);
    
    // The logic to add attachments to the documents collection should be handled
    // when the attachments are uploaded and URLs are created, typically on the client
    // or in a dedicated utility, to avoid duplication.
    // The form submission already does this.
    if (validation.data.attachments) {
        await addAttachmentsToDocuments(validation.data.attachments, '解决方案附件');
    }
    
    revalidatePath('/solutions');
    revalidatePath('/documents');
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Error adding solution: ', error);
    return { success: false, error: error.message || 'Failed to add solution' };
  }
}

export async function updateSolution(id: string, solutionData: Partial<SolutionInput>) {
  const validation = SolutionSchema.partial().safeParse(solutionData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }
  try {
    const docRef = db.collection('solutions').doc(id);

    // The client should send the complete list of attachments.
    // We only need to add the *new* ones to the documents collection.
    // The `solutionData.attachments` here will only contain newly added attachments from the client logic.
    await docRef.update(solutionData);

    if (solutionData.attachments && solutionData.attachments.length > 0) {
        // Assuming the client sends only the newly added attachments here.
        await addAttachmentsToDocuments(solutionData.attachments, '解决方案附件');
    }

    revalidatePath('/solutions');
    revalidatePath('/documents');
    return { success: true };
  } catch (error: any) {
    console.error('Error updating solution: ', error);
    return { success: false, error: error.message || 'Failed to update solution' };
  }
}

export async function deleteSolution(id: string) {
  try {
    await db.collection('solutions').doc(id).delete();
    revalidatePath('/solutions');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting solution: ', error);
    return { success: false, error: error.message || 'Failed to delete solution' };
  }
}
