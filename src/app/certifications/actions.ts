
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { addDocument } from '@/app/documents/actions';
import type { Certification } from './types';

const attachmentSchema = z.object({
  name: z.string(),
  url: z.string().url(),
});

const CertificationSchema = z.object({
  productId: z.string().min(1, '必须选择一个产品'),
  certificationType: z.string().min(1, '认证类型不能为空'),
  issuingBody: z.string().min(1, '发证机构不能为空'),
  status: z.enum(['待提交', '进行中', '已完成']),
  applicationDate: z.string().min(1, '必须选择申请日期'),
  expectedCompletionDate: z.string().min(1, '必须选择预计完成日期'),
  attachments: z.array(attachmentSchema).optional(),
});

export type CertificationInput = z.infer<typeof CertificationSchema>;

async function addAttachmentsToDocuments(attachments: {name: string, url: string}[], relatedId: string, tableName: string) {
    if (!attachments || attachments.length === 0) return;

    const docPromises = attachments.map(att => {
        return addDocument({
            name: att.name,
            url: att.url,
            type: '认证附件',
            relatedId: relatedId,
            tableName: tableName,
        });
    });
    await Promise.all(docPromises);
}

export async function getCertifications(): Promise<Certification[]> {
  // TODO: Implement MySQL query to fetch certifications and their attachments.
  console.log('Fetching certifications from MySQL is not implemented.');
  return [];
}

export async function addCertification(certData: CertificationInput) {
  const validation = CertificationSchema.safeParse(certData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // TODO: Implement MySQL INSERT for a new certification.
    // const newCertId = '...';
    const newCertId = `cert_${new Date().getTime()}`;
    console.log('Adding certification to MySQL is not implemented.');

    if (validation.data.attachments) {
      await addAttachmentsToDocuments(validation.data.attachments, newCertId, 'certifications');
    }

    revalidatePath('/certifications');
    revalidatePath('/documents');
    return { success: true, id: newCertId };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to add certification' };
  }
}

export async function updateCertification(id: string, certData: Partial<CertificationInput>) {
  const validation = CertificationSchema.partial().safeParse(certData);
    if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // TODO: Implement MySQL UPDATE for the certification with the given id.
    console.log(`Updating certification ${id} in MySQL is not implemented.`);

    // The client should only send *new* attachments.
    if (validation.data.attachments) {
       await addAttachmentsToDocuments(validation.data.attachments, id, 'certifications');
    }

    revalidatePath('/certifications');
    revalidatePath('/documents');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update certification' };
  }
}

export async function deleteCertification(id: string) {
  try {
    // TODO: Implement MySQL DELETE for the certification with the given id.
    console.log(`Deleting certification ${id} from MySQL is not implemented.`);
    revalidatePath('/certifications');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete certification' };
  }
}
