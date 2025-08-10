
'use server';

import { db } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

export interface WorkOrder {
  id: string;
  task: string;
  productId?: string;
  assignedTo: string;
  priority: '高' | '中' | '低';
  status: '未开始' | '进行中' | '已完成';
  dueDate: string; // ISO 8601 string for date
  progress: number;
}

const WorkOrderSchema = z.object({
  task: z.string().min(1, '任务名称不能为空'),
  productId: z.string().optional(),
  assignedTo: z.string().min(1, '必须指定负责人'),
  priority: z.enum(['高', '中', '低']),
  status: z.enum(['未开始', '进行中', '已完成']),
  dueDate: z.string().min(1, '必须选择一个截止日期'),
  progress: z.coerce.number().int().min(0).max(100).default(0),
});

export type WorkOrderInput = z.infer<typeof WorkOrderSchema>;

export async function getWorkOrders(): Promise<WorkOrder[]> {
  try {
    // const snapshot = await db
    //   .collection('work-orders')
    //   .orderBy('dueDate', 'asc')
    //   .get();
    // if (snapshot.empty) {
      return [];
    // }
    // const orders: WorkOrder[] = [];
    // snapshot.forEach((doc) => {
    //   orders.push({ id: doc.id, ...doc.data() } as WorkOrder);
    // });
    // return orders;
  } catch (error) {
    console.error('Error getting work orders: ', error);
    return [];
  }
}

export async function addWorkOrder(orderData: WorkOrderInput) {
  const validation = WorkOrderSchema.safeParse(orderData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }
  
  try {
    // const docRef = await db.collection('work-orders').add(validation.data);
    revalidatePath('/work-orders');
    return { success: true, id: 'temp-id' /* docRef.id */ };
  } catch (error: any) {
    console.error('Error adding document: ', error);
    return {
      success: false,
      error: error.message || 'Failed to add work order',
    };
  }
}

export async function updateWorkOrder(
  id: string,
  orderData: Partial<WorkOrderInput>
) {
  try {
    // const docRef = db.collection('work-orders').doc(id);
    // await docRef.update(orderData);
    revalidatePath('/work-orders');
    return { success: true };
  } catch (error: any) {
    console.error('Error updating document: ', error);
    return {
      success: false,
      error: error.message || 'Failed to update work order',
    };
  }
}

export async function deleteWorkOrder(id: string) {
  try {
    // await db.collection('work-orders').doc(id).delete();
    revalidatePath('/work-orders');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting document: ', error);
    return {
      success: false,
      error: error.message || 'Failed to delete work order',
    };
  }
}
