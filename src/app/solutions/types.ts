
export interface Document {
  id: string;
  name: string;
  url: string;
  type: string;
  relatedId: string;
  tableName: string;
  createdAt: string; 
}

export interface Solution {
    id: string;
    projectName: string;
    productId: string;
    replacementParts?: string;
    notes?: string;
    status: '分析中' | '已关闭' | '待定';
    attachments: Document[];
}
