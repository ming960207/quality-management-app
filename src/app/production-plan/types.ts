
export interface ProductionPlan {
    id: string;
    projectName: string;
    productId: string;
    week: string; // "2024-W32"
    plannedQuantity: number;
    actualQuantity: number;
    status: '未开始' | '进行中' | '已完成';
    shippingDestination?: string;
    specialNotes?: string;
}
