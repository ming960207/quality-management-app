
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { addDocument } from '@/app/documents/actions';
import type { QualityIssue, Rework } from './types';

// --- QualityIssue Schemas and Actions ---

const QualityIssueSchema = z.object({
  projectName: z.string().min(1, '项目名称不能为空'),
  productId: z.string().min(1, '必须选择一个产品'),
  type: z.enum(['工程', '生产']),
  description: z.string().min(1, '问题描述不能为空'),
  priority: z.enum(['高', '中', '低']),
  assignedTo: z.string().min(1, '必须指定负责人'),
  status: z.enum(['待处理', '进行中', '已解决', '已关闭']).default('待处理'),
  createdDate: z.string(), // This will be set on the server
});

export type { Rework };
export type QualityIssueInput = z.infer<typeof QualityIssueSchema>;

export async function getQualityIssues(): Promise<QualityIssue[]> {
  // TODO: Implement MySQL query to fetch quality issues.
  console.log('Fetching quality issues from MySQL is not implemented.');
  return [];
}

export async function addQualityIssue(issueData: Omit<QualityIssueInput, 'createdDate'>) {
   const dataToValidate = {
     ...issueData,
     createdDate: new Date().toISOString().split('T')[0] // Get YYYY-MM-DD format
   };
   const validation = QualityIssueSchema.safeParse(dataToValidate);

  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // TODO: Implement MySQL INSERT for a new quality issue.
    // const newIssueId = '...';
    const newIssueId = `qi_${new Date().getTime()}`;
    console.log('Adding quality issue to MySQL is not implemented.');

    revalidatePath('/quality-issues');
    return { success: true, id: newIssueId };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to add quality issue',
    };
  }
}

export async function updateQualityIssue(
  id: string,
  issueData: Partial<Omit<QualityIssueInput, 'createdDate'>>
) {
  try {
    // TODO: Implement MySQL UPDATE for the quality issue with the given id.
    console.log(`Updating quality issue ${id} in MySQL is not implemented.`);
    revalidatePath('/quality-issues');
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to update quality issue',
    };
  }
}

export async function deleteQualityIssue(id: string) {
  try {
    // TODO: Implement MySQL DELETE for the quality issue with the given id.
    console.log(`Deleting quality issue ${id} from MySQL is not implemented.`);
    revalidatePath('/quality-issues');
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to delete quality issue',
    };
  }
}

// --- Rework Schemas and Actions ---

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

async function addAttachmentsToDocuments(attachments: {name: string, url: string}[], relatedId: string, tableName: string) {
    if (!attachments || attachments.length === 0) return;
    const docPromises = attachments.map(att => {
        return addDocument({
            name: att.name,
            url: att.url,
            type: `返修附件`,
            relatedId: relatedId,
            tableName: tableName,
        });
    });
    await Promise.all(docPromises);
}

export async function getReworks(): Promise<Rework[]> {
  // TODO: Implement MySQL query to fetch reworks.
  console.log('Fetching reworks from MySQL is not implemented.');
  return [];
}

export async function addRework(reworkData: ReworkInput) {
  const validation = ReworkSchema.safeParse(reworkData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // TODO: Implement MySQL INSERT for a new rework record.
    // const newReworkId = '...';
    const newReworkId = `rw_${new Date().getTime()}`;
    console.log('Adding rework to MySQL is not implemented.');

    if (validation.data.attachments) {
        await addAttachmentsToDocuments(validation.data.attachments, newReworkId, 'reworks');
    }

    revalidatePath('/quality-issues');
    revalidatePath('/documents');
    return { success: true, id: newReworkId };
  } catch (error: any) {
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
    // TODO: Implement MySQL UPDATE for the rework with the given id.
    console.log(`Updating rework ${id} in MySQL is not implemented.`);
    
    if (validation.data.attachments) {
        await addAttachmentsToDocuments(validation.data.attachments, id, 'reworks');
    }
    
    revalidatePath('/quality-issues');
    revalidatePath('/documents');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update rework record' };
  }
}

export async function deleteRework(id: string) {
  try {
    // TODO: Implement MySQL DELETE for the rework with the given id.
    console.log(`Deleting rework ${id} from MySQL is not implemented.`);
    revalidatePath('/quality-issues');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete rework record' };
  }
}
