
'use server';

import { getWorkOrders } from '@/app/work-orders/actions';
import { getCertifications } from '@/app/certifications/actions';
import { getQualityIssues } from '@/app/quality-issues/actions';
import { add, sub, format, isWithinInterval, parseISO } from 'date-fns';
import type { Notification } from './types';

export async function getNotifications(): Promise<Notification[]> {
  const notifications: Notification[] = [];
  const now = new Date();

  try {
    // Note: These functions will return empty arrays until MySQL is implemented.
    const [recentIssues, allCerts, allWorkOrders] = await Promise.all([
      getQualityIssues(),
      getCertifications(),
      getWorkOrders(),
    ]);

    // 1. New "High" priority quality issues from the last 7 days
    const highPriorityIssues = recentIssues.filter(issue => 
      issue.priority === '高' && 
      isWithinInterval(parseISO(issue.createdDate), { start: sub(now, { days: 7 }), end: now })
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
    const expiringCerts = allCerts.filter(cert =>
      cert.status !== '已完成' &&
      isWithinInterval(parseISO(cert.expectedCompletionDate), { start: now, end: add(now, { days: 30 }) })
    );
     expiringCerts.forEach(cert => {
      notifications.push({
        id: `cert-${cert.id}`,
        title: `认证即将到期: ${cert.certificationType}`,
        description: `产品关联的认证将于 ${format(parseISO(cert.expectedCompletionDate), 'yyyy-MM-dd')} 到期。`,
        href: '/certifications',
        read: false,
      });
    });

    // 3. New work orders assigned in the last 7 days (simplified logic)
     const newWorkOrders = allWorkOrders.filter(order =>
      order.status === '未开始'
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

    return notifications.slice(0, 10);
  } catch (error) {
    console.error("Failed to fetch notifications:", error);
    return [];
  }
}
