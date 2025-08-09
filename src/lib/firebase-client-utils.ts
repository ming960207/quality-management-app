
"use client";

import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import { addDocument } from '@/app/documents/actions';

export async function uploadFile(file: File, folder: string, documentType: string): Promise<string> {
    if (!file) {
        throw new Error("No file provided for upload.");
    }
    
    const fileExtension = file.name.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;
    const storageRef = ref(storage, `${folder}/${fileName}`);
    
    try {
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        // Add a record to the central documents collection
        await addDocument({
            name: file.name,
            url: downloadURL,
            type: documentType,
            createdAt: new Date().toISOString(),
        });

        return downloadURL;
    } catch (error) {
        console.error("Error uploading file:", error);
        throw new Error("File upload failed.");
    }
}
