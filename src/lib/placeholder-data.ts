
// This file is now primarily for holding types that are shared across client components.
// The mock data is no longer used as actions now return empty arrays.

import type { LucideIcon } from 'lucide-react';

// Interfaces for client components
export interface Product {
    id: string;
    name: string;
    model: string;
    code: string;
    category: '自研' | 'OEM' | '开发中' | '组件';
    attachments: { name: string; url: string }[];
    imageUrl?: string;
    inventory: number;
}

export interface ProductionPlan {
    id: string;
    projectName: string;
    productId: string;
    shippingDestination?: string;
    week: string; // e.g., "2024-W30"
    plannedQuantity: number;
    actualQuantity: number;
    status: '未开始' | '进行中' | '已完成';
    specialNotes?: string;
}

// Data for UI elements that are not from the database
export const kpiData: {
  title: string;
  icon: LucideIcon;
  trend: {
    direction: 'up' | 'down' | 'stable';
    label: string;
  };
}[] = [
  {
    title: '任务工单 (完成/总数)',
    icon: require('lucide-react').ListTodo,
    trend: { direction: 'up', label: '比上月多完成2个' },
  },
  {
    title: '质量问题 (解决/总数)',
    icon: require('lucide-react').CheckCircle,
    trend: { direction: 'up', label: '比上月多解决1个' },
  },
  {
    title: '送检认证 (完成/总数)',
    icon: require('lucide-react').FileBadge,
    trend: { direction: 'stable', label: '与上月持平' },
  },
  {
    title: '解决方案 (提供/总数)',
    icon: require('lucide-react').Lightbulb,
    trend: { direction: 'up', label: '比上月多提供1个' },
  },
];


export const users = [
  { id: 1, name: 'Mingchang Peng', email: 'm.peng@qflow.dev', role: '管理员', status: '活跃', avatar: 'https://placehold.co/100x100.png' },
  { id: 2, name: 'Jane Doe', email: 'j.doe@qflow.dev', role: '团队成员', status: '活跃', avatar: 'https://placehold.co/100x100.png' },
  { id: 3, name: 'John Smith', email: 'j.smith@qflow.dev', role: '团队成员', status: '活跃', avatar: 'https://placehold.co/100x100.png' },
  { id: 4, name: 'Emily White', email: 'e.white@qflow.dev', role: '只读', status: '不活跃', avatar: 'https://placehold.co/100x100.png' },
];
