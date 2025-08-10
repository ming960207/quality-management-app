
'use server';

import { db } from '@/lib/firebase-admin';
import type { Product } from '@/lib/placeholder-data';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { addDocument } from '@/app/documents/actions';

const AttachmentSchema = z.object({
  name: z.string(),
  url: z.string().url(),
});

// For adding, all fields are required except id (which is generated)
// and imageUrl/attachments which might be added after creation or not at all.
const ProductAddSchema = z.object({
  name: z.string().min(1, "产品名称不能为空"),
  model: z.string().min(1, "产品型号不能为空"),
  code: z.string().min(1, "产品编码不能为空"),
  category: z.enum(["自研", "OEM", "开发中", "组件"]),
  inventory: z.coerce.number().int().nonnegative("库存必须是正整数"),
  imageUrl: z.string().url("图片URL格式不正确").optional().or(z.literal('')),
  attachments: z.array(AttachmentSchema).optional(),
});
export type ProductAddInput = z.infer<typeof ProductAddSchema>;


// For updating, all fields are optional.
const ProductUpdateSchema = ProductAddSchema.partial();
export type ProductUpdateInput = z.infer<typeof ProductUpdateSchema>;


export async function getProducts(): Promise<Product[]> {
  try {
    const snapshot = await db.collection('products').orderBy('name').get();
    if (snapshot.empty) {
      return [];
    }
    const products: Product[] = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      products.push({ 
        id: doc.id,
        // Ensure attachments is always an array
        attachments: data.attachments || [],
        ...data
      } as Product);
    });
    return products;
  } catch (error) {
    console.error("Error getting products: ", error);
    return [];
  }
}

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


export async function addProduct(productData: ProductAddInput) {
    const validation = ProductAddSchema.safeParse(productData);
    if (!validation.success) {
      const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
      return { success: false, error: errorMessages };
    }
    try {
        const docRef = await db.collection('products').add(validation.data);
        
        if (validation.data.attachments && validation.data.attachments.length > 0) {
            await addAttachmentsToDocuments(validation.data.attachments, '产品附件');
        }

        revalidatePath('/products');
        revalidatePath('/documents');
        return { success: true, id: docRef.id };
    } catch (error: any) {
        console.error("Error adding document: ", error);
        return { success: false, error: error.message || "Failed to add product" };
    }
}

export async function updateProduct(id: string, productData: ProductUpdateInput) {
    const validation = ProductUpdateSchema.safeParse(productData);
    if (!validation.success) {
        const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        return { success: false, error: errorMessages };
    }
    try {
        const productRef = db.collection('products').doc(id);
        
        // When updating, we need to handle new attachments without removing old ones.
        // The form should submit only the *new* attachments to be added.
        // The final list of attachments on the product is managed on the form state.
        await productRef.update(validation.data);

        // We only add the *newly uploaded* attachments to the documents collection.
        // The client will distinguish between existing and new attachments.
        // Let's assume the client sends only new attachments in a separate field, which the form does.
        // But here, we only get the final list.
        // A better approach is to pass only newly added attachments to this function.
        // However, based on current structure, let's assume `productData.attachments` can contain new attachments.
        // A truly robust solution would require comparing old vs. new attachments.
        // For now, let's just add what's passed, assuming the client logic is smart.
        if (validation.data.attachments) {
             const productDoc = await productRef.get();
             const existingAttachments = productDoc.data()?.attachments || [];
             const newAttachments = validation.data.attachments.filter(att => !existingAttachments.some((exAtt: any) => exAtt.url === att.url));
             
             if (newAttachments.length > 0) {
                await addAttachmentsToDocuments(newAttachments, '产品附件');
             }
        }


        revalidatePath('/products');
        revalidatePath('/documents');
        return { success: true };
    } catch (error: any) {
        console.error("Error updating document: ", error);
        return { success: false, error: error.message || "Failed to update product" };
    }
}

export async function deleteProduct(id: string) {
    try {
        await db.collection('products').doc(id).delete();
        revalidatePath('/products');
        return { success: true };
    } catch (error: any) {
        console.error("Error deleting document: ", error);
        return { success: false, error: "Failed to delete product" };
    }
}
