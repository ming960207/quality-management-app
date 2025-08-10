# API 文档

本文档详细说明了应用的前后端接口（Next.js Server Actions），为前端开发提供数据结构和函数签名参考。

## 目录
1.  [通用数据模型](#通用数据模型)
2.  [产品管理 (Products)](#产品管理-products)
3.  [质量问题 (Quality Issues)](#质量问题-quality-issues)
4.  [送检认证 (Certifications)](#送检认证-certifications)
5.  [解决方案 (Solutions)](#解决方案-solutions)
6.  [任务工单 (Work Orders)](#任务工单-work-orders)
7.  [生产计划 (Production Plan)](#生产计划-production-plan)
8.  [文档中心 (Documents)](#文档中心-documents)
9.  [公告 (Announcements)](#公告-announcements)
10. [通知 (Notifications)](#通知-notifications)
11. [AI 助手 (Genkit Flows)](#ai-助手-genkit-flows)

---

## 通用数据模型

#### `Product`
```typescript
interface Product {
  id: string;          // 唯一标识符
  name: string;        // 产品名称
  model: string;       // 产品型号
  code: string;        // 产品编码
  category: '自研' | 'OEM' | '开发中' | '组件'; // 类别
  inventory: number;     // 库存数量
  imageUrl: string;    // 产品图片URL (可选)
  attachments: { name: string; url: string }[]; // 附件列表
}
```

#### `Attachment`
```typescript
interface Attachment {
  name: string; // 附件名称
  url: string;  // 附件的公开URL
}
```

---

## 产品管理 (Products)

**文件路径:** `src/app/products/actions.ts`

#### `getProducts(): Promise<Product[]>`
- **功能**: 获取所有产品的列表。
- **参数**: 无。
- **返回**: `Product` 对象数组。

#### `addProduct(productData: ProductAddInput): Promise<{ success: boolean; id?: string; error?: string }>`
- **功能**: 添加一个新产品。
- **参数**: `productData` (类型 `ProductAddInput`)
  ```typescript
  type ProductAddInput = {
    name: string;
    model: string;
    code: string;
    category: '自研' | 'OEM' | '开发中' | '组件';
    inventory: number;
    imageUrl?: string;
    attachments?: Attachment[];
  };
  ```
- **返回**: 成功时返回 `{ success: true, id: newProductId }`，失败时返回 `{ success: false, error: errorMessage }`。

#### `updateProduct(id: string, productData: ProductUpdateInput): Promise<{ success: boolean; error?: string }>`
- **功能**: 更新一个已存在的产品信息。
- **参数**:
    - `id`: 要更新的产品ID。
    - `productData`: (类型 `ProductUpdateInput`)，包含要更新的字段（所有字段可选）。
- **返回**: 成功时返回 `{ success: true }`，失败时返回 `{ success: false, error: errorMessage }`。

#### `deleteProduct(id: string): Promise<{ success: boolean; error?: string }>`
- **功能**: 删除一个产品。
- **参数**: `id`: 要删除的产品ID。
- **返回**: 成功时返回 `{ success: true }`，失败时返回 `{ success: false, error: errorMessage }`。

---

## 质量问题 (Quality Issues)

**文件路径:** `src/app/quality-issues/actions.ts`

#### `QualityIssue`
```typescript
interface QualityIssue {
  id: string;
  projectName: string;
  productId: string;
  type: '工程' | '生产';
  description: string;
  priority: '高' | '中' | '低';
  status: '待处理' | '进行中' | '已解决' | '已关闭';
  assignedTo: string; // 负责人
  createdDate: string; // ISO 8601 格式日期字符串
}
```

#### `Rework`
```typescript
interface Rework {
  id: string;
  projectName: string;
  productId: string;
  quantity: number;
  reworkDate: string; // ISO 8601 格式日期字符串
  attachments: Attachment[];
}
```

- **`getQualityIssues()`**: 获取所有质量问题列表。
- **`addQualityIssue(issueData: QualityIssueInput)`**: 添加新的质量问题。
- **`updateQualityIssue(id: string, issueData: Partial<QualityIssueInput>)`**: 更新质量问题。
- **`deleteQualityIssue(id: string)`**: 删除质量问题。
- **`getReworks()`**: 获取所有返修记录。
- **`addRework(reworkData: ReworkInput)`**: 添加返修记录。
- **`updateRework(id: string, reworkData: Partial<ReworkInput>)`**: 更新返修记录。
- **`deleteRework(id: string)`**: 删除返修记录。

*（所有增删改函数的返回格式与产品管理模块类似）*

---

## 送检认证 (Certifications)

**文件路径:** `src/app/certifications/actions.ts`

#### `Certification`
```typescript
interface Certification {
  id: string;
  productId: string;
  certificationType: string;
  issuingBody: string; // 发证机构
  status: '待提交' | '进行中' | '已完成';
  applicationDate: string; // ISO 8601 格式
  expectedCompletionDate: string; // ISO 8601 格式
  attachments: Attachment[];
}
```

- **`getCertifications()`**: 获取所有认证列表。
- **`addCertification(certData: CertificationInput)`**: 添加新认证。
- **`updateCertification(id: string, certData: Partial<CertificationInput>)`**: 更新认证。
- **`deleteCertification(id: string)`**: 删除认证。

---

## 解决方案 (Solutions)

**文件路径:** `src/app/solutions/actions.ts`

#### `Solution`
```typescript
interface Solution {
  id: string;
  projectName: string;
  productId: string;
  replacementParts: string; // 更换配件
  notes: string;
  status: '分析中' | '已关闭' | '待定';
  attachments: Attachment[];
}
```

- **`getSolutions()`**: 获取所有解决方案列表。
- **`addSolution(solutionData: SolutionInput)`**: 添加新方案。
- **`updateSolution(id: string, solutionData: Partial<SolutionInput>)`**: 更新方案。
- **`deleteSolution(id: string)`**: 删除方案。

---

## 任务工单 (Work Orders)

**文件路径:** `src/app/work-orders/actions.ts`

#### `WorkOrder`
```typescript
interface WorkOrder {
  id: string;
  task: string;
  productId?: string;
  assignedTo: string;
  priority: '高' | '中' | '低';
  status: '未开始' | '进行中' | '已完成';
  dueDate: string; // ISO 8601 格式
  progress: number; // 进度 0-100
}
```

- **`getWorkOrders()`**: 获取所有工单列表。
- **`addWorkOrder(orderData: WorkOrderInput)`**: 添加新工单。
- **`updateWorkOrder(id: string, orderData: Partial<WorkOrderInput>)`**: 更新工单。
- **`deleteWorkOrder(id: string)`**: 删除工单。

---

## 生产计划 (Production Plan)

**文件路径:** `src/app/production-plan/actions.ts`

#### `ProductionPlan`
```typescript
interface ProductionPlan {
  id: string;
  projectName: string;
  productId: string;
  week: string; // e.g., "2024-W32"
  plannedQuantity: number;
  actualQuantity: number;
  status: '未开始' | '进行中' | '已完成';
  shippingDestination?: string;
  specialNotes?: string;
}
```

- **`getProductionPlans()`**: 获取所有生产计划。
- **`addProductionPlan(planData: ProductionPlanInput)`**: 添加新计划。
- **`updateProductionPlan(id: string, planData: Partial<ProductionPlanInput>)`**: 更新计划。
- **`deleteProductionPlan(id: string)`**: 删除计划。
- **`updatePlanStatus(id: string, status: '未开始' | '进行中' | '已完成', actualQuantity?: number)`**: 更新计划状态和实际数量。

---

## 文档中心 (Documents)

**文件路径:** `src/app/documents/actions.ts`

#### `Document`
```typescript
interface Document {
  id: string;
  name: string;
  url: string;
  type: string; // 文档类型 (e.g., '产品附件', '认证附件')
  createdAt: string; // ISO 8601 格式
}
```

- **`getDocuments()`**: 获取所有文档列表。
- **`addDocument(docData: DocumentInput)`**: 添加新文档（通常由其他模块的附件上传功能间接调用）。
- **`deleteDocument(id: string)`**: 删除文档。

---

## 公告 (Announcements)

**文件路径:** `src/app/announcements/actions.ts`

#### `Announcement`
```typescript
interface Announcement {
  id: string;
  title: string;
  content: string;
}
```
- **`getAnnouncements()`**: 获取所有公告。
- **`addAnnouncement(data: AnnouncementInput)`**: 添加新公告。
- **`updateAnnouncement(id: string, data: Partial<AnnouncementInput>)`**: 更新公告。
- **`deleteAnnouncement(id: string)`**: 删除公告。

---

## 通知 (Notifications)

**文件路径:** `src/app/notifications/actions.ts`

#### `Notification`
```typescript
interface Notification {
  id: string;
  title: string;
  description: string;
  href: string; // 点击通知后的跳转链接
  read: boolean;
}
```
- **`getNotifications()`**: 获取最新的通知列表。此函数聚合了多个业务逻辑（如高优问题、将到期的认证等）。

---

## AI 助手 (Genkit Flows)

**文件路径:** `src/ai/flows/report.ts`

#### `generateReportFlow(input: { period: 'weekly' | 'monthly' }): Promise<string>`
- **功能**: 根据指定周期（周或月）生成一份Markdown格式的质量报告。
- **参数**: `input.period` - `'weekly'` 或 `'monthly'`。
- **返回**: Markdown格式的报告字符串。

#### `conversationFlow(input: { query: string }): Promise<{ stream: Stream }>`
- **功能**: 与AI助手进行对话。
- **参数**: `input.query` - 用户的提问字符串。
- **返回**: 一个包含可读流 (`stream`) 的对象，前端可用于实时显示AI的回答。
