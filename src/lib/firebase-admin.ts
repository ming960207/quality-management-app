
import 'dotenv/config';
import admin from 'firebase-admin';

let app;

if (!admin.apps.length) {
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !privateKey) {
    console.error("Missing Firebase environment variables. Please check your .env file.");
    // Provide a more helpful error message for local development.
    throw new Error('Firebase environment variables (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) are not set. Please create a .env file in the root of your project and add the required variables from your Firebase service account credentials.');
  }

  try {
    app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // The replace call is crucial for handling the private key from .env
        privateKey: privateKey.replace(/\\n/g, '\n'),
      }),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
  } catch (error: any) {
    console.error('Firebase admin initialization error:', error.message);
    throw new Error('Failed to initialize Firebase Admin SDK. Please verify your service account credentials are correct and properly formatted in your .env file.');
  }
} else {
  app = admin.app();
}

const db = admin.firestore();
const storage = admin.storage().bucket();

export { db, storage };
