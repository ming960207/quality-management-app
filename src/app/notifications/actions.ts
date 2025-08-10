
'use server';

import { db } from '@/lib/firebase-admin';
import { getWorkOrders } from '@/app/work-orders/actions';
import { getCertifications } from '@/app/certifications/actions';
import { getQualityIssues } from '@/app/quality-issues/actions';
import { add, sub, format, isWithinInterval } from 'date-fns';

export interface Notification {
  id: string;
  title: string;
  description: string;
  href: string;
  read: boolean; // For future use
}

export async function getNotifications(): Promise<Notification[]> {
  const notifications: Notification[] = [];
  const now = new Date();

  try {
    // 1. New "High" priority quality issues from the last 7 days
    const recentIssues = await getQualityIssues();
    const highPriorityIssues = recentIssues.filter(issue => 
      issue.priority === '高' && 
      isWithinInterval(new Date(issue.createdDate), { start: sub(now, { days: 7 }), end: now })
    );
    highPriorityIssues.forEach(issue => {
      notifications.push({
        id: `issue-${issue.id}`,
        title: `新高优问题: ${issue.projectName}`,
        description: `问题: ${issue.description.substring(0, 50)}...`,
        href: '/quality-issues',
        read: false,
      });
    });

    // 2. Certifications expiring in the next 30 days
    const allCerts = await getCertifications();
    const expiringCerts = allCerts.filter(cert =>
      cert.status !== '已完成' &&
      isWithinInterval(new Date(cert.expectedCompletionDate), { start: now, end: add(now, { days: 30 }) })
    );
     expiringCerts.forEach(cert => {
      notifications.push({
        id: `cert-${cert.id}`,
        title: `认证即将到期: ${cert.certificationType}`,
        description: `产品 ${cert.productId} 的认证将于 ${format(new Date(cert.expectedCompletionDate), 'yyyy-MM-dd')} 到期。`,
        href: '/certifications',
        read: false,
      });
    });

    // 3. New work orders assigned in the last 7 days
    const allWorkOrders = await getWorkOrders();
     const newWorkOrders = allWorkOrders.filter(order =>
      order.status === '未开始' &&
      new Date(order.dueDate) > sub(now, {days: 7})
    );
    newWorkOrders.forEach(order => {
        notifications.push({
            id: `wo-${order.id}`,
            title: `新任务分配: ${order.task}`,
            description: `已分配给 ${order.assignedTo}, 截止日期: ${order.dueDate}`,
            href: '/work-orders',
            read: false
        })
    })

    // Sort by a heuristic (e.g., id, which is not ideal but simple)
    // A better approach would be to have a `createdAt` timestamp for each notification.
    return notifications.sort((a, b) => a.id.localeCompare(b.id)).slice(0, 10); // Limit to 10 notifications
  } catch (error) {
    console.error("Failed to fetch notifications:", error);
    return []; // Return empty on error
  }
}

    