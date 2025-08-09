'use server';

import { db } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

export interface Solution {
    id: string;
    title: string;
    productId: string;
    severity: '高' | '中' | '低';
    status: '分析中' | '已关闭' | '待定';
    description: string;
    rootCause: string;
    correctiveAction: string;
    lessonsLearned: string;
}

const SolutionSchema = z.object({
    title: z.string().min(1, '标题不能为空'),
    productId: z.string().min(1, '必须选择一个产品'),
    severity: z.enum(['高', '中', '低']),
    status: z.enum(['分析中', '已关闭', '待定']),
    description: z.string().min(1, '描述不能为空'),
    rootCause: z.string().min(1, '根本原因不能为空'),
    correctiveAction: z.string().min(1, '永久纠正措施不能为空'),
    lessonsLearned: z.string().min(1, '经验教训不能为空'),
});

export type SolutionInput = z.infer<typeof SolutionSchema>;

export async function getSolutions(): Promise<Solution[]> {
  try {
    const snapshot = await db.collection('solutions').get();
    if (snapshot.empty) {
      return [];
    }
    const solutions: Solution[] = [];
    snapshot.forEach((doc) => {
      solutions.push({ id: doc.id, ...doc.data() } as Solution);
    });
    return solutions;
  } catch (error) {
    console.error('Error getting solutions: ', error);
    return [];
  }
}

export async function addSolution(solutionData: SolutionInput) {
  try {
    const validatedData = SolutionSchema.parse(solutionData);
    const docRef = await db.collection('solutions').add(validatedData);
    revalidatePath('/solutions');
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Error adding solution: ', error);
    return { success: false, error: error.message || 'Failed to add solution' };
  }
}

export async function updateSolution(id: string, solutionData: Partial<SolutionInput>) {
  try {
    const docRef = db.collection('solutions').doc(id);
    await docRef.update(solutionData);
    revalidatePath('/solutions');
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
