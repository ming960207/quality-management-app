
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { Announcement } from './types';

const AnnouncementSchema = z.object({
  title: z.string().min(1, '标题不能为空'),
  content: z.string().min(1, '内容不能为空'),
});

export type AnnouncementInput = z.infer<typeof AnnouncementSchema>;

export async function getAnnouncements(): Promise<Announcement[]> {
  // TODO: Implement MySQL query to fetch announcements.
  console.log('Fetching announcements from MySQL is not implemented.');
  return [];
}

export async function addAnnouncement(data: AnnouncementInput) {
  const validation = AnnouncementSchema.safeParse(data);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // TODO: Implement MySQL INSERT for a new announcement.
    const newId = `anno_${new Date().getTime()}`;
    console.log('Adding announcement to MySQL is not implemented.');
    revalidatePath('/settings');
    revalidatePath('/');
    return { success: true, id: newId };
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
    // TODO: Implement MySQL UPDATE for the announcement with the given id.
    console.log(`Updating announcement ${id} in MySQL is not implemented.`);
    revalidatePath('/settings');
    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update announcement' };
  }
}

export async function deleteAnnouncement(id: string) {
  try {
    // TODO: Implement MySQL DELETE for the announcement with the given id.
    console.log(`Deleting announcement ${id} from MySQL is not implemented.`);
    revalidatePath('/settings');
    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete announcement' };
  }
}
