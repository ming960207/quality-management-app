# API 文档 (MySQL 版本)

本文档详细说明了应用在 **MySQL** 数据库下的后端接口（Next.js Server Actions）和数据表模型，为前端和后端开发提供数据结构和函数签名参考。

## 目录
1.  [数据库表设计 (MySQL)](#数据库表设计-mysql)
2.  [通用数据模型 (TypeScript)](#通用数据模型-typescript)
3.  [产品管理 (Products)](#产品管理-products)
4.  [质量问题 (Quality Issues)](#质量问题-quality-issues)
5.  [送检认证 (Certifications)](#送检认证-certifications)
6.  [解决方案 (Solutions)](#解决方案-solutions)
7.  [任务工单 (Work Orders)](#任务工单-work-orders)
8.  [生产计划 (Production Plan)](#生产计划-production-plan)
9.  [文档中心 (Documents)](#文档中心-documents)
10. [公告 (Announcements)](#公告-announcements)
11. [通知 (Notifications)](#通知-notifications)
12. [AI 助手 (Genkit Flows)](#ai-助手-genkit-flows)

---

## 数据库表设计 (MySQL)

本节定义了 MySQL 数据库中的核心数据表结构和关系。

#### `products` 表
```sql
CREATE TABLE products (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    model VARCHAR(255) NOT NULL,
    code VARCHAR(255) NOT NULL UNIQUE,
    category ENUM('自研', 'OEM', '开发中', '组件') NOT NULL,
    inventory INT UNSIGNED NOT NULL DEFAULT 0,
    image_url VARCHAR(2048),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### `quality_issues` 表
```sql
CREATE TABLE quality_issues (
    id VARCHAR(36) PRIMARY KEY,
    project_name VARCHAR(255) NOT NULL,
    product_id VARCHAR(36) NOT NULL,
    type ENUM('工程', '生产') NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('高', '中', '低') NOT NULL,
    status ENUM('待处理', '进行中', '已解决', '已关闭') NOT NULL,
    assigned_to VARCHAR(255) NOT NULL,
    created_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

#### `reworks` 表
```sql
CREATE TABLE reworks (
    id VARCHAR(36) PRIMARY KEY,
    project_name VARCHAR(255) NOT NULL,
    product_id VARCHAR(36) NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    rework_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

#### `certifications` 表
```sql
CREATE TABLE certifications (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    certification_type VARCHAR(255) NOT NULL,
    issuing_body VARCHAR(255) NOT NULL,
    status ENUM('待提交', '进行中', '已完成') NOT NULL,
    application_date DATE NOT NULL,
    expected_completion_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

#### `solutions` 表
```sql
CREATE TABLE solutions (
    id VARCHAR(36) PRIMARY KEY,
    project_name VARCHAR(255) NOT NULL,
    product_id VARCHAR(36) NOT NULL,
    replacement_parts TEXT,
    notes TEXT,
    status ENUM('分析中', '已关闭', '待定') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

#### `work_orders` 表
```sql
CREATE TABLE work_orders (
    id VARCHAR(36) PRIMARY KEY,
    task VARCHAR(255) NOT NULL,
    product_id VARCHAR(36),
    assigned_to VARCHAR(255) NOT NULL,
    priority ENUM('高', '中', '低') NOT NULL,
    status ENUM('未开始', '进行中', '已完成') NOT NULL,
    due_date DATE NOT NULL,
    progress TINYINT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);
```

#### `production_plans` 表
```sql
CREATE TABLE production_plans (
    id VARCHAR(36) PRIMARY KEY,
    project_name VARCHAR(255) NOT NULL,
    product_id VARCHAR(36) NOT NULL,
    week_key VARCHAR(10) NOT NULL, -- e.g., "2024-W32"
    planned_quantity INT UNSIGNED NOT NULL,
    actual_quantity INT UNSIGNED NOT NULL DEFAULT 0,
    status ENUM('未开始', '进行中', '已完成') NOT NULL,
    shipping_destination VARCHAR(255),
    special_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

#### `documents` 表
**说明**: 用于存储所有附件的元数据。
```sql
CREATE TABLE documents (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    url VARCHAR(2048) NOT NULL,
    type VARCHAR(255) NOT NULL, -- e.g., '产品附件', '认证附件'
    related_id VARCHAR(36) NOT NULL, -- 关联的业务ID (如 product_id, certification_id)
    table_name VARCHAR(50) NOT NULL, -- 关联的表名 (如 'products', 'certifications')
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `announcements` 表
```sql
CREATE TABLE announcements (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## 通用数据模型 (TypeScript)

这些 TypeScript 接口定义了前端和 Server Actions 之间交互的数据结构。它们与数据库表结构保持一致。

```typescript
// Product
interface Product {
  id: string;
  name: string;
  model: string;
  code: string;
  category: '自研' | 'OEM' | '开发中' | '组件';
  inventory: number;
  imageUrl?: string;
  attachments: Document[]; // 通过 JOIN 查询获取
}

// QualityIssue
interface QualityIssue {
  id: string;
  projectName: string;
  productId: string;
  type: '工程' | '生产';
  description: string;
  priority: '高' | '中' | '低';
  status: '待处理' | '进行中' | '已解决' | '已关闭';
  assignedTo: string;
  createdDate: string; // ISO 8601
}

// Rework
interface Rework {
  id: string;
  projectName: string;
  productId: string;
  quantity: number;
  reworkDate: string; // ISO 8601
  attachments: Document[];
}

// Certification
interface Certification {
  id: string;
  productId: string;
  certificationType: string;
  issuingBody: string;
  status: '待提交' | '进行中' | '已完成';
  applicationDate: string; // ISO 8601
  expectedCompletionDate: string; // ISO 8601
  attachments: Document[];
}

// Solution
interface Solution {
  id: string;
  projectName: string;
  productId: string;
  replacementParts?: string;
  notes?: string;
  status: '分析中' | '已关闭' | '待定';
  attachments: Document[];
}

// WorkOrder
interface WorkOrder {
  id: string;
  task: string;
  productId?: string;
  assignedTo: string;
  priority: '高' | '中' | '低';
  status: '未开始' | '进行中' | '已完成';
  dueDate: string; // ISO 8601
  progress: number;
}

// ProductionPlan
interface ProductionPlan {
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

// Document
interface Document {
  id: string;
  name: string;
  url: string;
  type: string;
  relatedId: string;
  tableName: string;
  createdAt: string; // ISO 8601
}

// Announcement
interface Announcement {
  id: string;
  title: string;
  content: string;
}

// Notification (动态生成，无数据表)
interface Notification {
  id: string;
  title: string;
  description: string;
  href: string;
  read: boolean;
}
```

---

## API 接口 (Server Actions)

所有函数都位于对应的模块文件夹下的 `actions.ts` 文件中，例如 `src/app/products/actions.ts`。

### 产品管理 (Products)
- `getProducts(): Promise<Product[]>`: 获取所有产品列表。
- `addProduct(data: Omit<Product, 'id' | 'attachments'>): Promise<{...}>`: 添加新产品。
- `updateProduct(id: string, data: Partial<Omit<Product, 'id' | 'attachments'>>): Promise<{...}>`: 更新产品。
- `deleteProduct(id: string): Promise<{...}>`: 删除产品。

### 质量问题 (Quality Issues)
- `getQualityIssues(): Promise<QualityIssue[]>`: 获取所有质量问题。
- `addQualityIssue(data: Omit<QualityIssue, 'id'>): Promise<{...}>`: 添加新问题。
- `updateQualityIssue(id: string, data: Partial<Omit<QualityIssue, 'id'>>): Promise<{...}>`: 更新问题。
- `deleteQualityIssue(id: string): Promise<{...}>`: 删除问题。
- `getReworks(): Promise<Rework[]>`: 获取所有返修记录。
- `addRework(data: Omit<Rework, 'id' | 'attachments'>): Promise<{...}>`: 添加返修记录。
- `updateRework(id: string, data: Partial<Omit<Rework, 'id' | 'attachments'>>): Promise<{...}>`: 更新返修记录。
- `deleteRework(id: string): Promise<{...}>`: 删除返修记录。

### 送检认证 (Certifications)
- `getCertifications(): Promise<Certification[]>`: 获取所有认证。
- `addCertification(data: Omit<Certification, 'id' | 'attachments'>): Promise<{...}>`: 添加新认证。
- `updateCertification(id: string, data: Partial<Omit<Certification, 'id' | 'attachments'>>): Promise<{...}>`: 更新认证。
- `deleteCertification(id: string): Promise<{...}>`: 删除认证。

### 解决方案 (Solutions)
- `getSolutions(): Promise<Solution[]>`: 获取所有解决方案。
- `addSolution(data: Omit<Solution, 'id' | 'attachments'>): Promise<{...}>`: 添加新方案。
- `updateSolution(id: string, data: Partial<Omit<Solution, 'id' | 'attachments'>>): Promise<{...}>`: 更新方案。
- `deleteSolution(id: string): Promise<{...}>`: 删除方案。

### 任务工单 (Work Orders)
- `getWorkOrders(): Promise<WorkOrder[]>`: 获取所有工单。
- `addWorkOrder(data: Omit<WorkOrder, 'id'>): Promise<{...}>`: 添加新工单。
- `updateWorkOrder(id: string, data: Partial<Omit<WorkOrder, 'id'>>): Promise<{...}>`: 更新工单。
- `deleteWorkOrder(id: string): Promise<{...}>`: 删除工单。

### 生产计划 (Production Plan)
- `getProductionPlans(): Promise<ProductionPlan[]>`: 获取所有生产计划。
- `addProductionPlan(data: Omit<ProductionPlan, 'id' | 'actualQuantity'>): Promise<{...}>`: 添加新计划。
- `updateProductionPlan(id: string, data: Partial<ProductionPlan>): Promise<{...}>`: 更新计划。
- `deleteProductionPlan(id: string): Promise<{...}>`: 删除计划。

### 文档中心 (Documents)
- `getDocuments(relatedId?: string, tableName?: string): Promise<Document[]>`: 获取文档，可按关联业务过滤。
- `addDocument(data: Omit<Document, 'id' | 'createdAt'>): Promise<{...}>`: 添加新文档（通常由其他模块的附件上传功能间接调用）。
- `deleteDocument(id: string): Promise<{...}>`: 删除文档。

### 公告 (Announcements)
- `getAnnouncements(): Promise<Announcement[]>`: 获取所有公告。
- `addAnnouncement(data: Omit<Announcement, 'id'>): Promise<{...}>`: 添加公告。
- `updateAnnouncement(id: string, data: Partial<Announcement>): Promise<{...}>`: 更新公告。
- `deleteAnnouncement(id: string): Promise<{...}>`: 删除公告。

### 通知 (Notifications)
- `getNotifications(): Promise<Notification[]>`: 获取动态生成的通知列表。

### AI 助手 (Genkit Flows)
- (与数据库无关，保持不变)
- `generateReportFlow(input: { period: 'weekly' | 'monthly' }): Promise<string>`
- `conversationFlow(input: { query: string }): Promise<{ stream: Stream }>`
```