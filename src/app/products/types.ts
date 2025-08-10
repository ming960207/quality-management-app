
export interface Document {
  id: string;
  name: string;
  url: string;
  type: string;
  relatedId: string;
  tableName: string;
  createdAt: string; 
}

export interface Product {
    id: string;
    name: string;
    model: string;
    code: string;
    category: '自研' | 'OEM' | '开发中' | '组件';
    inventory: number;
    imageUrl?: string;
    attachments: Document[];
}
