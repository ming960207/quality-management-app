
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { addDocument } from '@/app/documents/actions';
import type { Product } from './types'; // Assuming types are defined elsewhere

// --- Schemas based on API.md ---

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

// --- Server Actions aligned with MySQL API.md ---

export async function getProducts(): Promise<Product[]> {
  // TODO: Implement MySQL query to fetch products and their attachments via JOIN.
  console.log('Fetching products from MySQL is not implemented.');
  return [];
}

async function addAttachmentsToDocuments(attachments: {name: string, url: string}[], relatedId: string, tableName: string) {
    if (!attachments || attachments.length === 0) return;

    const docPromises = attachments.map(att => {
        return addDocument({
            name: att.name,
            url: att.url,
            type: `${tableName} 附件`, // e.g., 'products 附件'
            relatedId: relatedId,
            tableName: tableName,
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
        // TODO: Implement MySQL INSERT for a new product.
        // const newProductId = '...'; // Get ID from DB insert
        const newProductId = `prod_${new Date().getTime()}`; // Placeholder ID
        console.log('Adding product to MySQL is not implemented.');

        if (validation.data.attachments && validation.data.attachments.length > 0) {
            await addAttachmentsToDocuments(validation.data.attachments, newProductId, 'products');
        }

        revalidatePath('/products');
        revalidatePath('/documents');
        return { success: true, id: newProductId };
    } catch (error: any) {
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
        // TODO: Implement MySQL UPDATE for the product with the given id.
        console.log(`Updating product ${id} in MySQL is not implemented.`);

        // The client should only send *new* attachments.
        if (validation.data.attachments && validation.data.attachments.length > 0) {
           await addAttachmentsToDocuments(validation.data.attachments, id, 'products');
        }

        revalidatePath('/products');
        revalidatePath('/documents');
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to update product" };
    }
}

export async function deleteProduct(id: string) {
    try {
        // TODO: Implement MySQL DELETE for the product with the given id.
        console.log(`Deleting product ${id} from MySQL is not implemented.`);
        revalidatePath('/products');
        return { success: true };
    } catch (error: any) {
        return { success: false, error: "Failed to delete product" };
    }
}
