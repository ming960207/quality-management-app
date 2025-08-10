
'use server';

import { db } from '@/lib/firebase-admin';
import type { Product } from '@/lib/placeholder-data';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { addDocument } from '@/app/documents/actions';

// --- QualityIssue Schemas and Actions ---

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
    // const snapshot = await db
    //   .collection('quality-issues')
    //   .orderBy('createdDate', 'desc')
    //   .get();
    // if (snapshot.empty) {
      return [];
    // }
    // const issues: QualityIssue[] = [];
    // snapshot.forEach((doc) => {
    //   issues.push({ id: doc.id, ...doc.data() } as QualityIssue);
    // });
    // return issues;
  } catch (error) {
    console.error('Error getting quality issues: ', error);
    return [];
  }
}

export async function addQualityIssue(issueData: QualityIssueInput) {
   const validation = QualityIssueSchema.safeParse({
      ...issueData,
      createdDate: new Date().toISOString(),
    });
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // const docRef = await db.collection('quality-issues').add(validation.data);
    revalidatePath('/quality-issues');
    return { success: true, id: 'temp-id' /* docRef.id */ };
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
    // const docRef = db.collection('quality-issues').doc(id);
    // await docRef.update(issueData);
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
    // await db.collection('quality-issues').doc(id).delete();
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

// --- Rework Schemas and Actions ---

export interface Rework {
  id: string;
  projectName: string;
  productId: string;
  quantity: number;
  reworkDate: string; // ISO 8601 string
  attachments: { name: string; url: string }[];
}

const attachmentSchema = z.object({
  name: z.string(),
  url: z.string().url(),
});

const ReworkSchema = z.object({
  projectName: z.string().min(1, '项目名称不能为空'),
  productId: z.string().min(1, '必须选择一个产品'),
  quantity: z.coerce.number().int().positive('数量必须是正整数'),
  reworkDate: z.string().min(1, '必须选择返修日期'),
  attachments: z.array(attachmentSchema).optional(),
});

export type ReworkInput = z.infer<typeof ReworkSchema>;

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


export async function getReworks(): Promise<Rework[]> {
  try {
    // const snapshot = await db.collection('reworks').orderBy('reworkDate', 'desc').get();
    // if (snapshot.empty) {
      return [];
    // }
    // const reworks: Rework[] = [];
    // snapshot.forEach((doc) => {
    //   const data = doc.data();
    //   reworks.push({ 
    //     id: doc.id,
    //     attachments: data.attachments || [],
    //     ...data 
    //   } as Rework);
    // });
    // return reworks;
  } catch (error) {
    console.error('Error getting reworks: ', error);
    return [];
  }
}

export async function addRework(reworkData: ReworkInput) {
  const validation = ReworkSchema.safeParse(reworkData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // const docRef = await db.collection('reworks').add(validation.data);
    
    if (validation.data.attachments) {
        await addAttachmentsToDocuments(validation.data.attachments, '返修附件');
    }

    revalidatePath('/quality-issues');
    revalidatePath('/documents');
    return { success: true, id: 'temp-id' /* docRef.id */ };
  } catch (error: any) {
    console.error('Error adding rework: ', error);
    return { success: false, error: error.message || 'Failed to add rework record' };
  }
}

export async function updateRework(id: string, reworkData: Partial<ReworkInput>) {
  const validation = ReworkSchema.partial().safeParse(reworkData);
   if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // const docRef = db.collection('reworks').doc(id);
    // await docRef.update(validation.data);

    if (validation.data.attachments) {
        await addAttachmentsToDocuments(validation.data.attachments, '返修附件');
    }
    
    revalidatePath('/quality-issues');
    revalidatePath('/documents');
    return { success: true };
  } catch (error: any) {
    console.error('Error updating rework: ', error);
    return { success: false, error: error.message || 'Failed to update rework record' };
  }
}

export async function deleteRework(id: string) {
  try {
    // await db.collection('reworks').doc(id).delete();
    revalidatePath('/quality-issues');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting rework: ', error);
    return { success: false, error: error.message || 'Failed to delete rework record' };
  }
}
