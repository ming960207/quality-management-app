
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { ProductionPlan } from './types';

const PlanSchema = z.object({
    projectName: z.string().min(1, '项目名称不能为空'),
    productId: z.string().min(1, '必须选择一个产品'),
    week: z.string().regex(/^\d{4}-W(0[1-9]|[1-4][0-9]|5[0-3])$/, "Week format must be YYYY-Www"),
    plannedQuantity: z.coerce.number().int().positive('计划数量必须是正整数'),
    shippingDestination: z.string().optional(),
    specialNotes: z.string().optional(),
    status: z.enum(['未开始', '进行中', '已完成']),
});

export type ProductionPlanInput = z.infer<typeof PlanSchema>;

const UpdatePlanSchema = z.object({
    status: z.enum(['未开始', '进行中', '已完成']),
    actualQuantity: z.coerce.number().int().nonnegative('实际数量不能为负').optional(),
    // Add other updatable fields here from PlanSchema
    projectName: z.string().min(1, '项目名称不能为空').optional(),
    productId: z.string().min(1, '必须选择一个产品').optional(),
    week: z.string().regex(/^\d{4}-W(0[1-9]|[1-4][0-9]|5[0-3])$/, "Week format must be YYYY-Www").optional(),
    plannedQuantity: z.coerce.number().int().positive('计划数量必须是正整数').optional(),
    shippingDestination: z.string().optional(),
    specialNotes: z.string().optional(),
});
export type UpdatePlanInput = z.infer<typeof UpdatePlanSchema>;


export async function getProductionPlans(): Promise<ProductionPlan[]> {
  // TODO: Implement MySQL query to fetch production plans.
  console.log("Fetching production plans from MySQL is not implemented.");
  return [];
}

export async function addProductionPlan(planData: ProductionPlanInput) {
    const validation = PlanSchema.safeParse(planData);
    if (!validation.success) {
        const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        return { success: false, error: errorMessages };
    }
    try {
        // TODO: Implement MySQL INSERT for a new production plan.
        const newPlanId = `plan_${new Date().getTime()}`;
        console.log("Adding production plan to MySQL is not implemented.");

        revalidatePath('/production-plan');
        return { success: true, id: newPlanId };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to add production plan" };
    }
}

export async function updateProductionPlan(id: string, planData: Partial<UpdatePlanInput>) {
    const validation = UpdatePlanSchema.partial().safeParse(planData);
     if (!validation.success) {
        const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        return { success: false, error: errorMessages };
    }
    try {
        // TODO: Implement MySQL UPDATE for the production plan with the given id.
        console.log(`Updating production plan ${id} in MySQL is not implemented.`);
        revalidatePath('/production-plan');
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to update production plan" };
    }
}

export async function deleteProductionPlan(id: string) {
    try {
        // TODO: Implement MySQL DELETE for the production plan with the given id.
        console.log(`Deleting production plan ${id} from MySQL is not implemented.`);
        revalidatePath('/production-plan');
        return { success: true };
    } catch (error: any) {
        return { success: false, error: "Failed to delete production plan" };
    }
}

export async function updatePlanStatus(id: string, status: '未开始' | '进行中' | '已完成', actualQuantity?: number) {
  try {
    // TODO: Implement MySQL UPDATE to change the status and actual quantity of a plan.
    console.log(`Updating plan ${id} status to ${status} in MySQL is not implemented.`);
    revalidatePath('/production-plan');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update plan status' };
  }
}
