
import admin from 'firebase-admin';

let app: admin.app.App;

if (!admin.apps.length) {
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !privateKey) {
    console.error("Missing Firebase environment variables. Please check your .env file.");
    // In a production or deployed environment, you might want to throw an error.
    // For local dev, this log helps without crashing the entire app if env is not set.
    // However, subsequent calls to db/storage will fail.
  } else {
    try {
      app = admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: privateKey.replace(/\\n/g, '\n'),
        }),
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      });
    } catch (error: any) {
      console.error('Firebase admin initialization error:', error.message);
      throw new Error('Failed to initialize Firebase Admin SDK. Please verify your service account credentials are correct and properly formatted in your .env file.');
    }
  }
} else {
  app = admin.app();
}

// Initialize Firestore and Storage and export them.
// Note: These will throw an error if the app isn't initialized.
export const db = admin.firestore();
export const storage = admin.storage().bucket();
