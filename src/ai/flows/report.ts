
'use server';
import { ai } from '../genkit';
import { z } from 'zod';
import { getDocuments } from '@/app/documents/actions';

const ConversationInputSchema = z.object({ query: z.string() });

export const conversationFlow = ai.defineFlow(
  {
    name: 'conversationFlow',
    inputSchema: ConversationInputSchema,
    outputSchema: z.string(),
  },
  async ({ query }) => {
    // 1. Retrieve all documents from the Document Center
    const documents = await getDocuments();
    const documentContents = documents
      .map((doc) => `文件名: ${doc.name}\n文件类型: ${doc.type}\n链接: ${doc.url}`)
      .join('\n\n---\n\n');

    // 2. Prepare the prompt with the retrieved documents as context
    const llmResponse = await ai.generate({
      prompt: `你是一个智能AI助手，你的任务是根据提供的上下文资料来回答用户的问题。请仅使用你收到的资料来回答，不要依赖任何外部知识。如果资料中没有相关信息，请明确告知用户。

上下文资料:
---
${documentContents}
---

用户问题: ${query}
`,
    });

    return llmResponse.text;
  }
);
