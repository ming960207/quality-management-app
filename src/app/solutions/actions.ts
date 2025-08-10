
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { addDocument } from '@/app/documents/actions';
import type { Solution } from './types';

const attachmentSchema = z.object({
  name: z.string(),
  url: z.string().url(),
});

const SolutionSchema = z.object({
    projectName: z.string().min(1, '项目名称不能为空'),
    productId: z.string().min(1, '必须选择一个产品'),
    replacementParts: z.string().optional(),
    notes: z.string().optional(),
    status: z.enum(['分析中', '已关闭', '待定']),
    attachments: z.array(attachmentSchema).optional(),
});

export type SolutionInput = z.infer<typeof SolutionSchema>;

async function addAttachmentsToDocuments(attachments: {name: string, url: string}[], relatedId: string, tableName: string) {
    if (!attachments || attachments.length === 0) return;

    const docPromises = attachments.map(att => {
        return addDocument({
            name: att.name,
            url: att.url,
            type: '解决方案附件',
            relatedId: relatedId,
            tableName: tableName,
        });
    });
    await Promise.all(docPromises);
}

export async function getSolutions(): Promise<Solution[]> {
  // TODO: Implement MySQL query to fetch solutions and their attachments.
  console.log('Fetching solutions from MySQL is not implemented.');
  return [];
}

export async function addSolution(solutionData: SolutionInput) {
  const validation = SolutionSchema.safeParse(solutionData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }
  
  try {
    // TODO: Implement MySQL INSERT for a new solution.
    // const newSolutionId = '...';
    const newSolutionId = `sol_${new Date().getTime()}`;
    console.log('Adding solution to MySQL is not implemented.');

    if (validation.data.attachments) {
        await addAttachmentsToDocuments(validation.data.attachments, newSolutionId, 'solutions');
    }
    
    revalidatePath('/solutions');
    revalidatePath('/documents');
    return { success: true, id: newSolutionId };
  } catch (error: any) {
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
    // TODO: Implement MySQL UPDATE for the solution with the given id.
    console.log(`Updating solution ${id} in MySQL is not implemented.`);

    if (solutionData.attachments) {
        await addAttachmentsToDocuments(solutionData.attachments, id, 'solutions');
    }

    revalidatePath('/solutions');
    revalidatePath('/documents');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update solution' };
  }
}

export async function deleteSolution(id: string) {
  try {
    // TODO: Implement MySQL DELETE for the solution with the given id.
    console.log(`Deleting solution ${id} from MySQL is not implemented.`);
    revalidatePath('/solutions');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete solution' };
  }
}
