
'use server';

import { db } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { addDocument } from '@/app/documents/actions';

const attachmentSchema = z.object({
  name: z.string(),
  url: z.string().url(),
});

export interface Certification {
  id: string;
  productId: string;
  certificationType: string;
  issuingBody: string;
  status: '待提交' | '进行中' | '已完成';
  applicationDate: string; // ISO 8601 string
  expectedCompletionDate: string; // ISO 8601 string
  attachments: { name: string; url: string }[];
}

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


export async function getCertifications(): Promise<Certification[]> {
  try {
    // const snapshot = await db.collection('certifications').orderBy('applicationDate', 'desc').get();
    // if (snapshot.empty) {
      return [];
    // }
    // const certifications: Certification[] = [];
    // snapshot.forEach((doc) => {
    //   const data = doc.data();
    //   certifications.push({ 
    //     id: doc.id,
    //     attachments: data.attachments || [],
    //     ...data 
    //   } as Certification);
    // });
    // return certifications;
  } catch (error) {
    console.error('Error getting certifications: ', error);
    return [];
  }
}

export async function addCertification(certData: CertificationInput) {
  const validation = CertificationSchema.safeParse(certData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // const docRef = await db.collection('certifications').add(validation.data);
    
    if (validation.data.attachments) {
      await addAttachmentsToDocuments(validation.data.attachments, '认证附件');
    }

    revalidatePath('/certifications');
    revalidatePath('/documents');
    return { success: true, id: 'temp-id' /* docRef.id */ };
  } catch (error: any) {
    console.error('Error adding certification: ', error);
    return { success: false, error: error.message || 'Failed to add certification' };
  }
}

export async function updateCertification(id: string, certData: Partial<CertificationInput>) {
  // Use .partial() to allow for incomplete data during updates
  const validation = CertificationSchema.partial().safeParse(certData);
    if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // const docRef = db.collection('certifications').doc(id);
    // await docRef.update(validation.data);

    if (validation.data.attachments) {
       await addAttachmentsToDocuments(validation.data.attachments, '认证附件');
    }

    revalidatePath('/certifications');
    revalidatePath('/documents');
    return { success: true };
  } catch (error: any) {
    console.error('Error updating certification: ', error);
    return { success: false, error: error.message || 'Failed to update certification' };
  }
}

export async function deleteCertification(id: string) {
  try {
    // await db.collection('certifications').doc(id).delete();
    revalidatePath('/certifications');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting certification: ', error);
    return { success: false, error: error.message || 'Failed to delete certification' };
  }
}
