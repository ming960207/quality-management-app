
export interface WorkOrder {
  id: string;
  task: string;
  productId?: string;
  assignedTo: string;
  priority: '高' | '中' | '低';
  status: '未开始' | '进行中' | '已完成';
  dueDate: string; // YYYY-MM-DD
  progress: number;
}
