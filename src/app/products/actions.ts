
'use server';

import { db, storage } from '@/lib/firebase-admin';
import type { Product } from '@/lib/placeholder-data';
import { revalidatePath } from 'next/cache';
import { v4 as uuidv4 } from 'uuid';

// All fields from Product are optional on update, except ID which is passed separately.
type ProductUpdateInput = Partial<Omit<Product, 'id'>>;
// All fields are required on add, except ID which is generated.
type ProductAddInput = Omit<Product, 'id' | 'attachments'> & {
    attachments: { name: string; url: string }[];
};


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

export async function addProduct(productData: ProductAddInput) {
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

export async function updateProduct(id: string, productData: ProductUpdateInput) {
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
        // Note: This only deletes the Firestore record. A more robust solution would also
        // delete associated files from Firebase Storage. This requires listing files
        // in a specific product folder or storing full file paths to delete them directly.
        // For simplicity, we are not implementing file deletion from Storage here.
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
