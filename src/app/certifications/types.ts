
export interface Document {
  id: string;
  name: string;
  url: string;
  type: string;
  relatedId: string;
  tableName: string;
  createdAt: string; 
}

export interface Certification {
  id: string;
  productId: string;
  certificationType: string;
  issuingBody: string;
  status: '待提交' | '进行中' | '已完成';
  applicationDate: string; // YYYY-MM-DD
  expectedCompletionDate: string; // YYYY-MM-DD
  attachments: Document[];
}
