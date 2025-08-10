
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
    // const snapshot = await db.collection('solutions').get();
    // if (snapshot.empty) {
      return [];
    // }
    // const solutions: Solution[] = [];
    // snapshot.forEach((doc) => {
    //    const data = doc.data();
    //   solutions.push({ 
    //     id: doc.id,
    //     attachments: data.attachments || [],
    //     ...data 
    //   } as Solution);
    // });
    // return solutions;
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
    // const docRef = await db.collection('solutions').add(validation.data);
    
    if (validation.data.attachments) {
        await addAttachmentsToDocuments(validation.data.attachments, '解决方案附件');
    }
    
    revalidatePath('/solutions');
    revalidatePath('/documents');
    return { success: true, id: 'temp-id' /* docRef.id */ };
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
    // const docRef = db.collection('solutions').doc(id);

    // Get current attachments to diff against
    // const currentDoc = await docRef.get();
    // const currentData = currentDoc.data();
    // const existingAttachments = currentData?.attachments || [];

    // Combine existing attachments with new ones passed in solutionData
    // The client form logic should ensure `solutionData.attachments` contains the full desired list.
    // const allAttachments = [...existingAttachments];
    
    if (solutionData.attachments) {
        // This logic assumes `solutionData.attachments` only contains the *new* attachments.
        // The client-side logic in `handleFormSubmit` is what creates this `newAttachments` array.
        const newAttachments = solutionData.attachments;
        
        if (newAttachments.length > 0) {
            await addAttachmentsToDocuments(newAttachments, '解决方案附件');
            // Now, update the document with the full, combined list of attachments.
            // const combinedAttachments = [...existingAttachments, ...newAttachments];
            // solutionData.attachments = combinedAttachments;
        } else {
            // If no new attachments are passed, ensure we don't wipe out existing ones.
            // We can just pass the existing list, or remove the attachments field from the update if no changes.
            // Based on client logic, we can remove it to avoid overwriting.
            delete solutionData.attachments;
        }
    }


    // await docRef.update(solutionData);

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
    // await db.collection('solutions').doc(id).delete();
    revalidatePath('/solutions');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting solution: ', error);
    return { success: false, error: error.message || 'Failed to delete solution' };
  }
}
