
'use server';

import { db } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

export interface Announcement {
  id: string;
  title: string;
  content: string;
}

const AnnouncementSchema = z.object({
  title: z.string().min(1, '标题不能为空'),
  content: z.string().min(1, '内容不能为空'),
});

export type AnnouncementInput = z.infer<typeof AnnouncementSchema>;

export async function getAnnouncements(): Promise<Announcement[]> {
  try {
    // const snapshot = await db.collection('announcements').get();
    // if (snapshot.empty) {
      return [];
    // }
    // const announcements: Announcement[] = [];
    // snapshot.forEach((doc) => {
    //   announcements.push({ id: doc.id, ...doc.data() } as Announcement);
    // });
    // return announcements;
  } catch (error) {
    console.error('Error getting announcements: ', error);
    return [];
  }
}

export async function addAnnouncement(data: AnnouncementInput) {
  const validation = AnnouncementSchema.safeParse(data);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // const docRef = await db.collection('announcements').add(validation.data);
    revalidatePath('/settings');
    revalidatePath('/');
    return { success: true, id: 'temp-id' /* docRef.id */ };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to add announcement' };
  }
}

export async function updateAnnouncement(id: string, data: Partial<AnnouncementInput>) {
  const validation = AnnouncementSchema.partial().safeParse(data);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // await db.collection('announcements').doc(id).update(validation.data);
    revalidatePath('/settings');
    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update announcement' };
  }
}

export async function deleteAnnouncement(id: string) {
  try {
    // await db.collection('announcements').doc(id).delete();
    revalidatePath('/settings');
    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete announcement' };
  }
}
