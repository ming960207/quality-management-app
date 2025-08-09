'use server';

import { db } from '@/lib/firebase-admin';
import type { Product } from '@/lib/placeholder-data';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

export interface QualityIssue {
  id: string;
  projectName: string;
  productId: string;
  type: '工程' | '生产';
  description: string;
  priority: '高' | '中' | '低';
  status: '待处理' | '进行中' | '已解决' | '已关闭';
  assignedTo: string;
  createdDate: string; // ISO 8601 string
}

const QualityIssueSchema = z.object({
  projectName: z.string().min(1, '项目名称不能为空'),
  productId: z.string().min(1, '必须选择一个产品'),
  type: z.enum(['工程', '生产']),
  description: z.string().min(1, '问题描述不能为空'),
  priority: z.enum(['高', '中', '低']),
  assignedTo: z.string().min(1, '必须指定负责人'),
  status: z.enum(['待处理', '进行中', '已解决', '已关闭']).default('待处理'),
  createdDate: z.string().optional(),
});

export type QualityIssueInput = z.infer<typeof QualityIssueSchema>;

export async function getQualityIssues(): Promise<QualityIssue[]> {
  try {
    const snapshot = await db
      .collection('quality-issues')
      .orderBy('createdDate', 'desc')
      .get();
    if (snapshot.empty) {
      return [];
    }
    const issues: QualityIssue[] = [];
    snapshot.forEach((doc) => {
      issues.push({ id: doc.id, ...doc.data() } as QualityIssue);
    });
    return issues;
  } catch (error) {
    console.error('Error getting quality issues: ', error);
    return [];
  }
}

export async function addQualityIssue(issueData: QualityIssueInput) {
  try {
    const validatedData = QualityIssueSchema.parse({
      ...issueData,
      createdDate: new Date().toISOString(),
    });
    const docRef = await db.collection('quality-issues').add(validatedData);
    revalidatePath('/quality-issues');
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Error adding document: ', error);
    return {
      success: false,
      error: error.message || 'Failed to add quality issue',
    };
  }
}

export async function updateQualityIssue(
  id: string,
  issueData: Partial<QualityIssueInput>
) {
  try {
    const docRef = db.collection('quality-issues').doc(id);
    await docRef.update(issueData);
    revalidatePath('/quality-issues');
    return { success: true };
  } catch (error: any) {
    console.error('Error updating document: ', error);
    return {
      success: false,
      error: error.message || 'Failed to update quality issue',
    };
  }
}

export async function deleteQualityIssue(id: string) {
  try {
    await db.collection('quality-issues').doc(id).delete();
    revalidatePath('/quality-issues');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting document: ', error);
    return {
      success: false,
      error: error.message || 'Failed to delete quality issue',
    };
  }
}
