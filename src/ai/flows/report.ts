
'use server';

import { ai } from '../genkit';
import { z } from 'zod';
import {
  getQualityIssues,
  type QualityIssue,
} from '@/app/quality-issues/actions';
import {
  getProductionPlans,
  type ProductionPlan,
} from '@/app/production-plan/actions';
import {
  getCertifications,
  type Certification,
} from '@/app/certifications/actions';
import { getSolutions, type Solution } from '@/app/solutions/actions';
import { getProducts, type Product } from '@/app/products/actions';
import { getDocuments, type Document } from '@/app/documents/actions';
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  format,
} from 'date-fns';

const ReportInputSchema = z.object({
  period: z.enum(['weekly', 'monthly']),
});

async function fetchDataForPeriod(period: 'weekly' | 'monthly') {
  const now = new Date();
  const interval =
    period === 'weekly'
      ? { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) }
      : { start: startOfMonth(now), end: endOfMonth(now) };

  const [
    allIssues,
    allPlans,
    allCerts,
    allSolutions,
    allProducts,
  ] = await Promise.all([
    getQualityIssues(),
    getProductionPlans(),
    getCertifications(),
    getSolutions(),
    getProducts(),
  ]);

  const qualityIssues = allIssues.filter((i) =>
    isWithinInterval(new Date(i.createdDate), interval)
  );
  const productionPlans = allPlans.filter((p) => {
    // Assuming week format is 'YYYY-Www'
    const year = parseInt(p.week.substring(0, 4));
    const week = parseInt(p.week.substring(6));
    // This is a simplification; for accurate date checks, a date-from-week-number library would be needed.
    // For now, we'll just check if the year and month seem plausible.
    const planDate = new Date(year, 0, 1 + (week - 1) * 7); // Approximate date
    return planDate.getFullYear() === now.getFullYear() && (period === 'monthly' ? planDate.getMonth() === now.getMonth() : isWithinInterval(planDate, interval));
  });
  const certifications = allCerts.filter((c) =>
    isWithinInterval(new Date(c.applicationDate), interval)
  );
  const solutions = allSolutions.filter((s) => s.status === '已关闭'); // Assuming we report on all closed solutions.

  return { qualityIssues, productionPlans, certifications, solutions, allProducts };
}

function formatDataForPrompt(
  data: any,
  products: Product[],
  period: 'weekly' | 'monthly'
) {
  const productMap = new Map(products.map((p) => [p.id, `${p.name} (${p.model})`]));
  const periodText = period === 'weekly' ? '本周' : '本月';

  const issueText =
    data.qualityIssues.length > 0
      ? data.qualityIssues
          .map(
            (i: QualityIssue) =>
              `- 项目: ${i.projectName}, 产品: ${productMap.get(
                i.productId
              )}, 描述: ${i.description}, 状态: ${i.status}, 优先级: ${
                i.priority
              }`
          )
          .join('\n')
      : '无新增质量问题。';

  const planText =
    data.productionPlans.length > 0
      ? data.productionPlans
          .map(
            (p: ProductionPlan) =>
              `- 项目: ${p.projectName}, 产品: ${productMap.get(
                p.productId
              )}, 计划数量: ${p.plannedQuantity}, 状态: ${p.status}`
          )
          .join('\n')
      : '无生产计划。';

  const certText =
    data.certifications.length > 0
      ? data.certifications
          .map(
            (c: Certification) =>
              `- 类型: ${c.certificationType}, 产品: ${productMap.get(
                c.productId
              )}, 状态: ${c.status}, 预计完成日期: ${c.expectedCompletionDate}`
          )
          .join('\n')
      : '无新的送检计划。';

  const solutionText =
    data.solutions.length > 0
      ? data.solutions
          .map(
            (s: Solution) =>
              `- 项目: ${s.projectName}, 产品: ${productMap.get(
                s.productId
              )}, 备注: ${s.notes}`
          )
          .join('\n')
      : '无完成的解决方案。';

  return `
## 质量问题${periodText}进展
${issueText}

## 生产计划${periodText}执行情况
${planText}

## 送检认证${periodText}计划
${certText}

## 解决方案${periodText}完成情况
${solutionText}
`;
}

export const generateReportFlow = ai.defineFlow(
  {
    name: 'generateReportFlow',
    inputSchema: ReportInputSchema,
    outputSchema: z.string(),
  },
  async ({ period }) => {
    const { qualityIssues, productionPlans, certifications, solutions, allProducts } = await fetchDataForPeriod(period);
    const formattedData = formatDataForPrompt({ qualityIssues, productionPlans, certifications, solutions }, allProducts, period);
    const periodText = period === 'weekly' ? '周报' : '月报';
    const dateRange =
      period === 'weekly'
        ? `${format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd')} to ${format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd')}`
        : `${format(startOfMonth(new Date()), 'yyyy-MM-dd')} to ${format(endOfMonth(new Date()), 'yyyy-MM-dd')}`;

    const llmResponse = await ai.generate({
      prompt: `你是一个专业的质量管理报告撰写助手。请根据以下提供的${periodText}数据，生成一份简洁、专业的 Markdown 格式的质量${periodText}。

报告应包含以下部分：
1.  **总体概述**: 对本周期的质量、生产和认证情况进行简要总结。
2.  **数据详情**: 清晰地列出以下模块的具体进展。
3.  **图形分析建议**: 基于提供的数据，提出 1-2 个可以用于进一步数据可视化的图表建议，例如：“建议绘制各产品线质量问题数量的条形图，以识别问题集中的产品”或“建议绘制生产计划完成率与时间的折线图，以监控生产效率”。

**时间范围**: ${dateRange}

**原始数据:**
---
${formattedData}
---

请开始撰写报告。
`,
    });

    return llmResponse.text;
  }
);


const ConversationInputSchema = z.object({
  query: z.string(),
});

function formatDocumentsForPrompt(documents: Document[]): string {
  if (documents.length === 0) return '无相关文档可供参考。';
  return documents
    .map(doc => `### 文档: ${doc.name} (类型: ${doc.type})\n链接: ${doc.url}\n创建于: ${doc.createdAt}\n---`)
    .join('\n\n');
}

export const conversationFlow = ai.defineFlow(
  {
    name: 'conversationFlow',
    inputSchema: ConversationInputSchema,
    outputSchema: z.any(),
  },
  async ({ query }) => {
    const [
      documents,
      qualityIssues,
      productionPlans,
      certifications,
      solutions,
      products,
    ] = await Promise.all([
      getDocuments(),
      getQualityIssues(),
      getProductionPlans(),
      getCertifications(),
      getSolutions(),
      getProducts(),
    ]);

    const formattedDocuments = formatDocumentsForPrompt(documents);
    
    // A simplified summary of other data for context
    const otherDataContext = `
      - 当前有 ${qualityIssues.length} 个质量问题记录。
      - 当前有 ${productionPlans.length} 个生产计划。
      - 当前有 ${certifications.length} 个认证记录。
      - 当前有 ${solutions.length} 个解决方案。
      - 当前管理着 ${products.length} 种产品。
    `;

    const { stream } = await ai.generate({
      prompt: `你是一个专业的质量管理AI助手。请根据用户的问题，并主要参考以下提供的上下文信息来回答。上下文信息包括文档中心的文档摘要以及其他业务数据的概览。请以流畅、对话式的风格回答。

      **用户问题:**
      ${query}
      
      ---
      **上下文 - 文档中心:**
      ${formattedDocuments}
      
      ---
      **上下文 - 业务数据概览:**
      ${otherDataContext}
      ---
      
      请开始回答：
      `,
      stream: true,
    });

    return { stream };
  }
);
