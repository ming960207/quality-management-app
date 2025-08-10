
'use server';

import { db } from '@/lib/firebase-admin';
import type { ProductionPlan } from '@/lib/placeholder-data';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const PlanSchema = z.object({
    projectName: z.string().min(1, '项目名称不能为空'),
    productId: z.string().min(1, '必须选择一个产品'),
    week: z.string().min(1, '周不能为空'),
    plannedQuantity: z.coerce.number().int().positive('计划数量必须是正整数'),
    shippingDestination: z.string().optional(),
    specialNotes: z.string().optional(),
    status: z.enum(['未开始', '进行中', '已完成']).default('未开始'),
    actualQuantity: z.coerce.number().int().nonnegative('实际数量不能为负').default(0),
});

export type ProductionPlanInput = z.infer<typeof PlanSchema>;


export async function getProductionPlans(): Promise<ProductionPlan[]> {
  try {
    // const snapshot = await db.collection('production-plans').orderBy('week', 'desc').get();
    // if (snapshot.empty) {
      return [];
    // }
    // const plans: ProductionPlan[] = [];
    // snapshot.forEach(doc => {
    //   plans.push({ id: doc.id, ...doc.data() } as ProductionPlan);
    // });
    // return plans;
  } catch (error) {
    console.error("Error getting production plans: ", error);
    return [];
  }
}

export async function addProductionPlan(planData: ProductionPlanInput) {
    const validation = PlanSchema.safeParse(planData);
    if (!validation.success) {
        const errorMessages = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        return { success: false, error: errorMessages };
    }
    try {
        // const docRef = await db.collection('production-plans').add(validation.data);
        revalidatePath('/production-plan');
        return { success: true, id: 'temp-id' /* docRef.id */ };
    } catch (error: any) {
        console.error("Error adding document: ", error);
        return { success: false, error: error.message || "Failed to add production plan" };
    }
}

export async function updateProductionPlan(id: string, planData: Partial<ProductionPlanInput>) {
    try {
        // const docRef = db.collection('production-plans').doc(id);
        // await docRef.update(planData);
        revalidatePath('/production-plan');
        return { success: true };
    } catch (error: any) {
        console.error("Error updating document: ", error);
        return { success: false, error: error.message || "Failed to update production plan" };
    }
}

export async function deleteProductionPlan(id: string) {
    try {
        // await db.collection('production-plans').doc(id).delete();
        revalidatePath('/production-plan');
        return { success: true };
    } catch (error: any) {
        console.error("Error deleting document: ", error);
        return { success: false, error: "Failed to delete production plan" };
    }
}

export async function updatePlanStatus(id: string, status: '未开始' | '进行中' | '已完成', actualQuantity?: number) {
    try {
        const updateData: { status: string, actualQuantity?: number } = { status };
        if (typeof actualQuantity === 'number') {
            updateData.actualQuantity = actualQuantity;
        }

        // const docRef = db.collection('production-plans').doc(id);
        // await docRef.update(updateData);
        
        revalidatePath('/production-plan');
        return { success: true };
    } catch (error: any) {
        console.error("Error updating plan status: ", error);
        return { success: false, error: "Failed to update plan status" };
    }
}
