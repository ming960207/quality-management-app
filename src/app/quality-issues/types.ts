
export interface Document {
  id: string;
  name: string;
  url: string;
  type: string;
  relatedId: string;
  tableName: string;
  createdAt: string; 
}

export interface QualityIssue {
  id: string;
  projectName: string;
  productId: string;
  type: '工程' | '生产';
  description: string;
  priority: '高' | '中' | '低';
  status: '待处理' | '进行中' | '已解决' | '已关闭';
  assignedTo: string;
  createdDate: string; // YYYY-MM-DD
}

export interface Rework {
  id: string;
  projectName: string;
  productId: string;
  quantity: number;
  reworkDate: string; // YYYY-MM-DD
  attachments: Document[];
}
