
import admin from 'firebase-admin';

let app: admin.app.App;
let dbInstance: admin.firestore.Firestore;
let storageInstance: admin.storage.Bucket;

function initializeFirebaseAdmin() {
  if (!admin.apps.length) {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;

    if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !privateKey) {
      console.error("Missing Firebase environment variables. Please check your .env file.");
      throw new Error('Firebase environment variables (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) are not set. Please create a .env file in the root of your project and add the required variables from your Firebase service account credentials.');
    }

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
  } else {
    app = admin.app();
  }

  dbInstance = admin.firestore();
  storageInstance = admin.storage().bucket();
}

function getDb() {
  if (!dbInstance) {
    initializeFirebaseAdmin();
  }
  return dbInstance;
}

function getStorage() {
  if (!storageInstance) {
    initializeFirebaseAdmin();
  }
  return storageInstance;
}

export const db = getDb();
export const storage = getStorage();
