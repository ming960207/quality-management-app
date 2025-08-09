
'use server';

import { db } from '@/lib/firebase-admin';
import type { Product } from '@/lib/placeholder-data';
import { revalidatePath } from 'next/cache';

export async function getProducts(): Promise<Product[]> {
  try {
    const snapshot = await db.collection('products').get();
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
    // In a real app, you might want to throw the error or handle it differently
    return [];
  }
}

export async function addProduct(productData: Omit<Product, 'id'>) {
    try {
        const docRef = await db.collection('products').add(productData);
        console.log("Document written with ID: ", docRef.id);
        revalidatePath('/products'); // Revalidate the products page to show the new product
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Error adding document: ", error);
        return { success: false, error: "Failed to add product" };
    }
}
