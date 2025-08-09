
import { CheckCircle, ListTodo, FileCheck, Lightbulb, FileBadge, type LucideIcon, Package } from 'lucide-react';

export interface Kpi {
  title: string;
  value: string;
  icon: LucideIcon;
  trend: {
    direction: 'up' | 'down' | 'stable';
    label: string;
  };
}

export const kpiData: Kpi[] = [
  {
    title: '任务工单 (完成/总数)',
    value: '12 / 15',
    icon: ListTodo,
    trend: { direction: 'up', label: '比上月多完成2个' },
  },
  {
    title: '质量问题 (解决/总数)',
    value: '8 / 10',
    icon: CheckCircle,
    trend: { direction: 'up', label: '比上月多解决1个' },
  },
  {
    title: '送检认证 (完成/总数)',
    value: '5 / 7',
    icon: FileBadge,
    trend: { direction: 'stable', label: '与上月持平' },
  },
  {
    title: '解决方案 (提供/总数)',
    value: '3 / 4',
    icon: Lightbulb,
    trend: { direction: 'up', label: '比上月多提供1个' },
  },
];

export const yieldTrend = [
  { month: '一月', yield: 95.2 },
  { month: '二月', yield: 96.1 },
  { month: '三月', yield: 96.5 },
  { month: '四月', yield: 97.3 },
  { month: '五月', yield: 97.9 },
  { month: '六月', yield: 98.5 },
];

export const ppmTrend = [
  { month: '一月', ppm: 120 },
  { month: '二月', ppm: 110 },
  { month: '三月', ppm: 95 },
  { month: '四月', ppm: 75 },
  { month: '五月', ppm: 60 },
  { month: '六月', ppm: 45 },
];

export const qualityIssueTrend = [
  { month: '一月', opened: 15, closed: 12 },
  { month: '二月', opened: 18, closed: 16 },
  { month: '三月', opened: 22, closed: 20 },
  { month: '四月', opened: 17, closed: 15 },
  { month: '五月', opened: 25, closed: 23 },
  { month: '六月', opened: 20, closed: 21 },
];

export const productionReworkData = [
    { product: 'X-45型', produced: 4880, reworked: 120 },
    { product: 'Z-99型', produced: 3250, reworked: 250 },
    { product: 'A-1部件', produced: 11950, reworked: 50 },
];


export const recentIssues = [
  { id: 'NC-2024-031', product: 'Z-99型', projectName: 'Z-99升级项目', severity: '高', status: '分析中', openedDate: '2024-07-20', description: '最终测试期间歇性无响应' },
  { id: 'NC-2024-030', product: 'X-45型', projectName: 'X-45常规生产', severity: '中', status: '方案已实施', openedDate: '2024-07-18', description: '传感器读数轻微漂移' },
  { id: 'NC-2024-029', product: 'A-1部件', projectName: 'A-1新批次', severity: '严重', status: '已控制', openedDate: '2024-07-21', description: '外壳发现细微裂纹' },
  { id: 'NC-2024-028', product: 'Z-99型', projectName: 'Z-99常规生产', severity: '低', status: '已关闭', openedDate: '2024-07-15', description: '标签粘贴位置不一致' },
];

export const documents = [
  { id: 'DOC001', name: 'TS-16949质量手册', type: '模板文档', version: 'v3.2', status: '生效中', lastModified: '2024-06-15' },
  { id: 'DOC002', name: '控制计划 - X-45型', type: '模板文档', version: 'v1.5', status: '生效中', lastModified: '2024-07-01' },
  { id: 'DOC003', name: 'X-45型-批次240701检验记录', type: '检验记录', version: 'v1.0', status: '已归档', lastModified: '2024-07-02' },
  { id: 'DOC004', name: 'Z-99型-CE认证报告', type: '认证报告', version: 'N/A', status: '生效中', lastModified: '2023-09-01' },
  { id: 'DOC005', name: '作业指导书 - 焊接', type: '模板文档', version: 'v1.0', status: '已归档', lastModified: '2022-01-20' },
  { id: 'DOC006', name: 'A-1部件-批次A-240703检验记录', type: '检验记录', version: 'v1.0', status: '已归档', lastModified: '2024-07-04' },
];

export const solutions = [
  { id: 'SOL001', title: 'PCB组装中元件错位', product: 'X-45型', severity: '高', status: '已关闭', description: '回流焊后元件C23反复出现错位问题。', rootCause: '焊膏钢网开孔设计不当，导致焊膏沉积不均。', correctiveAction: '重新设计钢网，修改开孔尺寸。实施100% 3D SPI印刷后检查。', lessonsLearned: '所有新产品导入项目的钢网设计必须由工艺工程审核。' },
  { id: 'SOL002', title: '外壳单元外观缺陷', product: 'Z-99型', severity: '中', status: '已关闭', description: '注塑后塑料外壳上观察到划痕和流痕。', rootCause: '模具温度不足，冷却时间不够。', correctiveAction: '将模具温度提高10°C，并将冷却周期延长3秒。增加了操作员目视检查指南。', lessonsLearned: '在工艺设置过程中，需要用更大的样本量来验证成型参数。' },
  { id: 'SOL003', title: '间歇性电源故障', product: '电源单元-A', severity: '严重', status: '分析中', description: '单元在最终功能测试期间出现故障，间歇性断电。', rootCause: '待定', correctiveAction: '待定', lessonsLearned: '待定' },
];

export const users = [
  { id: 1, name: 'Mingchang Peng', email: 'm.peng@qflow.dev', role: '管理员', status: '活跃', avatar: 'https://placehold.co/100x100.png' },
  { id: 2, name: 'Jane Doe', email: 'j.doe@qflow.dev', role: '团队成员', status: '活跃', avatar: 'https://placehold.co/100x100.png' },
  { id: 3, name: 'John Smith', email: 'j.smith@qflow.dev', role: '团队成员', status: '活跃', avatar: 'https://placehold.co/100x100.png' },
  { id: 4, name: 'Emily White', email: 'e.white@qflow.dev', role: '只读', status: '不活跃', avatar: 'https://placehold.co/100x100.png' },
];

export const notifications = [
    { id: 1, title: '已分配问题NC-2024-029', description: '您已被指派调查一个严重问题。', read: false },
    { id: 2, title: '文档即将过期', description: 'ISO 9001:2015证书将在30天后过期。', read: false },
    { id: 3, title: '报告可供审阅', description: '月度质量报告现已可用。', read: true },
    { id: 4, title: '已添加新解决方案', description: '针对“外观缺陷”的新解决方案已关闭并添加到库中。', read: true },
];

export const qualityIssues = [
    { id: 'Q-ENG-001', type: '工程', product: 'X-45型', description: '设计图纸尺寸链错误', status: '进行中', assignedTo: '张三', priority: '高', createdDate: '2024-07-15', progress: 75 },
    { id: 'Q-PROD-001', type: '生产', product: 'Z-99型', description: '焊接点冷焊', status: '已解决', assignedTo: '李四', priority: '中', createdDate: '2024-07-12' },
    { id: 'Q-ENG-002', type: '工程', product: 'A-1部件', description: '材料选型不匹配环境要求', status: '待审核', assignedTo: '王五', priority: '高', createdDate: '2024-07-20' },
    { id: 'Q-PROD-002', type: '生产', product: 'X-45型', description: '组装过程中螺丝扭力不足', status: '进行中', assignedTo: '李四', priority: '低', createdDate: '2024-07-21', progress: 30 },
];

export interface Product {
    id: string;
    name: string;
    model: string;
    code: string;
    category: '自研' | 'OEM';
    processChartUrl?: string;
    bomUrl?: string;
    attachments: { name: string; url: string }[];
    imageUrl?: string;
    inventory: number;
}

export const products: Product[] = [
    { 
        id: 'PROD-001', 
        name: '光纤光栅温度传感器', 
        model: 'X-45-T', 
        code: 'SN-X45-T-001',
        category: '自研',
        processChartUrl: '#',
        bomUrl: '#',
        attachments: [
            { name: '规格书.pdf', url: '#' },
            { name: '测试报告.pdf', url: '#' },
        ],
        imageUrl: 'https://placehold.co/600x400.png',
        inventory: 150,
    },
    { 
        id: 'PROD-002', 
        name: '智能控制器模块', 
        model: 'Z-99-C', 
        code: 'CTR-Z99-C-002',
        category: '自研',
        processChartUrl: '#',
        bomUrl: '#',
        attachments: [
            { name: '用户手册.pdf', url: '#' },
        ],
        imageUrl: 'https://placehold.co/600x400.png',
        inventory: 75,
    },
    { 
        id: 'PROD-003', 
        name: '标准安装支架', 
        model: 'A-1-B', 
        code: 'ACC-A1-B-003',
        category: 'OEM',
        processChartUrl: '#',
        bomUrl: '#',
        attachments: [],
        imageUrl: 'https://placehold.co/600x400.png',
        inventory: 300,
    },
];

export const workOrders = [
    { id: 'WO-001', task: '校准测试台A', product: 'N/A', assignedTo: '李四', priority: '高', status: '进行中', dueDate: '2024-07-25', progress: 50 },
    { id: 'WO-002', task: '执行X-45型首件检验', product: 'X-45型', assignedTo: '王五', priority: '高', status: '未开始', dueDate: '2024-07-22' },
    { id: 'WO-003', task: '审核焊接作业指导书', product: 'Z-99型', assignedTo: '张三', priority: '中', status: '进行中', dueDate: '2024-07-28', progress: 80 },
    { id: 'WO-004', task: '完成NC-2024-028的根本原因分析', product: 'Z-99型', assignedTo: '张三', priority: '低', status: '已完成', dueDate: '2024-07-18' },
];

export const announcements = [
    { id: 1, title: '系统维护通知', content: '质量管理系统将于本周五晚22:00进行升级，预计影响2小时。' },
    { id: 2, title: '新版控制计划发布', content: 'X-45型产品的新版（v1.6）控制计划已生效，请相关人员查阅。' },
    { id: 3, title: '季度质量会议', content: '第三季度质量会议定于下周一上午9:30在301会议室举行。' },
];

export const certifications = [
    { id: 'CERT-001', product: 'X-45型传感器', certificationType: 'CE认证', issuingBody: 'TÜV Rheinland', status: '进行中', applicationDate: '2024-05-10', expectedCompletionDate: '2024-08-10' },
    { id: 'CERT-002', product: 'Z-99型控制器', certificationType: 'FCC认证', issuingBody: 'UL Solutions', status: '已完成', applicationDate: '2024-03-01', expectedCompletionDate: '2024-06-15' },
    { id: 'CERT-003', product: 'A-1部件', certificationType: 'RoHS符合性', issuingBody: 'SGS', status: '已完成', applicationDate: '2024-06-20', expectedCompletionDate: '2024-07-05' },
    { id: 'CERT-004', product: 'X-45型传感器', certificationType: 'UKCA认证', issuingBody: 'BSI Group', status: '待提交', applicationDate: '2024-07-15', expectedCompletionDate: '2024-10-15' },
];

export interface ProductionPlan {
    projectName: string;
    productId: string;
    shippingDestination: string;
    week: string; // e.g., "2024-W30"
    plannedQuantity: number;
    actualQuantity?: number;
    status: '未开始' | '进行中' | '已完成';
    specialNotes?: string;
}

export const productionPlans: ProductionPlan[] = [
    { projectName: '出口订单-欧洲', productId: 'PROD-001', shippingDestination: '德国汉堡', week: '2024-W30', plannedQuantity: 50, actualQuantity: 10, status: '进行中', specialNotes: '客户要求加急处理，优先发货。' },
    { projectName: '国内项目-A', productId: 'PROD-002', shippingDestination: '上海', week: '2024-W30', plannedQuantity: 25, status: '未开始', specialNotes: '正常排产' },
    { projectName: '出口订单-美洲', productId: 'PROD-001', shippingDestination: '美国洛杉矶', week: '2024-W29', plannedQuantity: 40, actualQuantity: 40, status: '已完成', specialNotes: '已于上周五完成发货。' },
    { projectName: '国内项目-B', productId: 'PROD-003', shippingDestination: '深圳', week: '2024-W31', plannedQuantity: 100, actualQuantity: 0, status: '未开始', specialNotes: '物料有延迟，待物料到齐后开始。' },
    { projectName: '国内项目-C', productId: 'PROD-002', shippingDestination: '武汉', week: '2024-W31', plannedQuantity: 30, actualQuantity: 0, status: '未开始', specialNotes: '加急订单。' },
];

// Mock function to update inventory
export const updateInventory = (currentProducts: Product[], productId: string, shippedQuantity: number): Product[] => {
    return currentProducts.map(p =>
        p.id === productId ? { ...p, inventory: p.inventory - shippedQuantity } : p
    );
};
