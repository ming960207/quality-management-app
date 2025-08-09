
'use server';

import { db } from '@/lib/firebase-admin';
import type { Product } from '@/lib/placeholder-data';
import { revalidatePath } from 'next/cache';

// All fields from Product are optional on update, except ID which is passed separately.
type ProductUpdateInput = Partial<Omit<Product, 'id'>>;
// All fields are required on add, except ID which is generated.
type ProductAddInput = Omit<Product, 'id'>;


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
        console.log("Document deleted with ID: ", id);
        revalidatePath('/products');
        return { success: true };
    } catch (error) {
        console.error("Error deleting document: ", error);
        return { success: false, error: "Failed to delete product" };
    }
}
