
'use server';

import { db } from '@/lib/firebase-admin';
import type { Product } from '@/lib/placeholder-data';
import { revalidatePath } from 'next/cache';
import { products as placeholderProducts } from '@/lib/placeholder-data';

// This function seeds the database with some initial data.
// It's useful for development and can be removed in production.
export async function seedProducts() {
  try {
    const productsCollection = db.collection('products');
    const snapshot = await productsCollection.limit(1).get();

    // Only seed if the collection is empty
    if (snapshot.empty) {
      console.log('Seeding products...');
      const batch = db.batch();
      placeholderProducts.forEach(product => {
        const { id, ...data } = product; // Firestore will generate its own ID
        const docRef = productsCollection.doc(); // Let Firestore create a new document reference
        batch.set(docRef, data);
      });
      await batch.commit();
      console.log('Seeding complete.');
    }
  } catch (error) {
    console.error("Error seeding products: ", error);
  }
}


export async function getProducts(): Promise<Product[]> {
  try {
    // Ensure the database is seeded
    await seedProducts();
    
    const snapshot = await db.collection('products').orderBy('name').get();
    if (snapshot.empty) {
      console.log('No products found in Firestore.');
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

export async function addProduct(productData: Omit<Product, 'id' | 'attachments'>) {
    try {
        const docRef = await db.collection('products').add({
            ...productData,
            attachments: [], // Start with empty attachments
        });
        console.log("Document written with ID: ", docRef.id);
        revalidatePath('/products'); // Revalidate the products page to show the new product
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Error adding document: ", error);
        return { success: false, error: "Failed to add product" };
    }
}

export async function updateProduct(id: string, productData: Omit<Product, 'id' | 'attachments'>) {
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
