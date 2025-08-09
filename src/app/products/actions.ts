
'use server';

import { z } from 'zod';
import { db, storage } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';

const productSchema = z.object({
  name: z.string().min(1, '产品名称不能为空'),
  series: z.string().min(1, '系列不能为空'),
  inventory: z.coerce.number().min(0, '库存不能为负数'),
  bomStatus: z.enum(['待审核', '设计中', '已审核']),
  processStatus: z.enum(['草稿', '已发布']),
  materialCode: z.string().optional(),
});

export async function addProduct(formData: FormData) {
  const data = Object.fromEntries(formData.entries());
  
  const validatedFields = productSchema.safeParse(data);

  if (!validatedFields.success) {
    console.error(validatedFields.error);
    throw new Error('Invalid product data');
  }
  
  const { name, series, inventory, bomStatus, processStatus, materialCode } = validatedFields.data;

  const imageFile = formData.get('image') as File | null;
  const attachmentFile = formData.get('attachment') as File | null;
  const bomFile = formData.get('bom') as File | null;

  let imageUrl, attachmentUrl, bomUrl;

  try {
    const uploadFile = async (file: File, path: string) => {
      if (file && file.size > 0) {
        const fileRef = ref(storage, path);
        const snapshot = await uploadBytes(fileRef, await file.arrayBuffer());
        return await getDownloadURL(snapshot.ref);
      }
      return null;
    };

    const docRef = await db.collection('products').add({
      name,
      series,
      inventory,
      bomStatus,
      processStatus,
      materialCode: materialCode || '',
      createdAt: new Date(),
    });

    const productId = docRef.id;

    [imageUrl, attachmentUrl, bomUrl] = await Promise.all([
      uploadFile(imageFile!, `products/${productId}/image/${imageFile?.name}`),
      uploadFile(attachmentFile!, `products/${productId}/attachments/${attachmentFile?.name}`),
      uploadFile(bomFile!, `products/${productId}/boms/${bomFile?.name}`),
    ]);

    await docRef.update({
      imageUrl,
      attachmentUrl,
      bomUrl,
    });
    
    revalidatePath('/products');

    return { success: true, id: docRef.id };
  } catch (e) {
    console.error('Error adding document: ', e);
    throw new Error('Could not add product to database.');
  }
}
