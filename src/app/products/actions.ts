
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

const productSchema = z.object({
  name: z.string().min(1),
  series: z.string().min(1),
  inventory: z.number().min(0),
  bomStatus: z.enum(['待审核', '设计中', '已审核']),
  processStatus: z.enum(['草稿', '已发布']),
});

export async function addProduct(data: z.infer<typeof productSchema>) {
  const validation = productSchema.safeParse(data);
  if (!validation.success) {
    throw new Error('Invalid product data');
  }

  try {
    const docRef = await addDoc(collection(db, 'products'), validation.data);
    console.log('Document written with ID: ', docRef.id);
    
    // Revalidate the products page to show the new product
    revalidatePath('/products');

    return { success: true, id: docRef.id };
  } catch (e) {
    console.error('Error adding document: ', e);
    throw new Error('Could not add product to database.');
  }
}
