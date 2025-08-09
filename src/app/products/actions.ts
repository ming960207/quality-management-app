
'use server';

import { db, storage } from '@/lib/firebase-admin';
import type { Product } from '@/lib/placeholder-data';
import { revalidatePath } from 'next/cache';
import { v4 as uuidv4 } from 'uuid';

export async function getProducts(): Promise<Product[]> {
  try {
    const snapshot = await db.collection('products').orderBy('name').get();
    if (snapshot.empty) {
      return [];
    }
    const products: Product[] = [];
    snapshot.forEach(doc => {
      products.push({ id: doc.id, ...doc.data() } as Product);
    });
    return products;
  } catch (error) {
    console.error("Error getting products: ", error);
    return [];
  }
}

// Omit 'id' for the input type, but allow attachments
type ProductInput = Omit<Product, 'id'>;

export async function addProduct(productData: ProductInput) {
    try {
        const docRef = await db.collection('products').add(productData);
        console.log("Document written with ID: ", docRef.id);
        revalidatePath('/products');
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Error adding document: ", error);
        return { success: false, error: "Failed to add product" };
    }
}

export async function updateProduct(id: string, productData: Partial<ProductInput>) {
    try {
        const productRef = db.collection('products').doc(id);
        await productRef.update(productData);
        console.log("Document updated with ID: ", id);
        revalidatePath('/products');
        return { success: true };
    } catch (error) {
        console.error("Error updating document: ", error);
        return { success: false, error: "Failed to update product" };
    }
}

export async function deleteProduct(id: string) {
    try {
        await db.collection('products').doc(id).delete();
        // Also delete associated image from storage if it exists
        // Note: This is a basic implementation. A more robust solution would handle errors
        // and potentially delete files in a bucket folder if the product is deleted.
        console.log("Document deleted with ID: ", id);
        revalidatePath('/products');
        return { success: true };
    } catch (error) {
        console.error("Error deleting document: ", error);
        return { success: false, error: "Failed to delete product" };
    }
}

export async function uploadFile(formData: FormData): Promise<{ success: boolean; url?: string; name?: string; error?: string }> {
    try {
        const file = formData.get('file') as File | null;
        if (!file) {
            return { success: false, error: 'No file provided.' };
        }

        const fileBuffer = Buffer.from(await file.arrayBuffer());
        const fileExtension = file.name.split('.').pop();
        // Use original file name for attachments, but unique name for product image
        const isProductImage = formData.get('isProductImage') === 'true';
        const originalName = file.name;
        
        const fileName = isProductImage 
            ? `product-images/${uuidv4()}.${fileExtension}`
            : `product-attachments/${uuidv4()}-${originalName}`;
            
        const bucketFile = storage.file(fileName);

        await bucketFile.save(fileBuffer, {
            metadata: {
                contentType: file.type,
            },
        });

        // Make the file public and get the URL
        await bucketFile.makePublic();
        const publicUrl = bucketFile.publicUrl();

        return { success: true, url: publicUrl, name: originalName };
    } catch (error) {
        console.error('Error uploading file:', error);
        return { success: false, error: 'Failed to upload file.' };
    }
}
