
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { WorkOrder } from './types';

const WorkOrderSchema = z.object({
  task: z.string().min(1, '任务名称不能为空'),
  productId: z.string().optional(),
  assignedTo: z.string().min(1, '必须指定负责人'),
  priority: z.enum(['高', '中', '低']),
  status: z.enum(['未开始', '进行中', '已完成']),
  dueDate: z.string().min(1, '必须选择一个截止日期'), // YYYY-MM-DD
  progress: z.coerce.number().int().min(0).max(100).default(0),
});

export type WorkOrderInput = z.infer<typeof WorkOrderSchema>;

export async function getWorkOrders(): Promise<WorkOrder[]> {
  // TODO: Implement MySQL query to fetch work orders.
  console.log('Fetching work orders from MySQL is not implemented.');
  return [];
}

export async function addWorkOrder(orderData: WorkOrderInput) {
  const validation = WorkOrderSchema.safeParse(orderData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }
  
  try {
    // TODO: Implement MySQL INSERT for a new work order.
    // const newWorkOrderId = '...';
    const newWorkOrderId = `wo_${new Date().getTime()}`;
    console.log('Adding work order to MySQL is not implemented.');

    revalidatePath('/work-orders');
    return { success: true, id: newWorkOrderId };
  } catch (error: any) {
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
  const validation = WorkOrderSchema.partial().safeParse(orderData);
  if (!validation.success) {
    const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { success: false, error: errorMessages };
  }

  try {
    // TODO: Implement MySQL UPDATE for the work order with the given id.
    console.log(`Updating work order ${id} in MySQL is not implemented.`);
    revalidatePath('/work-orders');
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to update work order',
    };
  }
}

export async function deleteWorkOrder(id: string) {
  try {
    // TODO: Implement MySQL DELETE for the work order with the given id.
    console.log(`Deleting work order ${id} from MySQL is not implemented.`);
    revalidatePath('/work-orders');
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to delete work order',
    };
  }
}
