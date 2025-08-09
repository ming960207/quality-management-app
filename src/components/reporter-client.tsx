
"use client";

import { useState } from "react";
import { conversationFlow } from "@/ai/flows/report";
import { Button } from "@/components/ui/button";
import { Loader2, User, Bot } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { Input } from "./ui/input";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ReporterClient() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [running, setRunning] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setRunning(true);

    const assistantMessage: Message = { role: 'assistant', content: '' };
    setMessages(prev => [...prev, assistantMessage]);

    try {
      const { stream } = await conversationFlow({ query: input });
      let accumulatedContent = '';
      for await (const chunk of stream) {
        accumulatedContent += chunk;
        setMessages(prev =>
          prev.map((msg, index) =>
            index === prev.length - 1 ? { ...msg, content: accumulatedContent } : msg
          )
        );
      }
    } catch (err: any) {
       setMessages(prev =>
          prev.map((msg, index) =>
            index === prev.length - 1 ? { ...msg, content: `发生错误: ${err.message}` } : msg
          )
        );
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <ScrollArea className="flex-grow p-4">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={`flex items-start gap-4 ${message.role === 'user' ? 'justify-end' : ''}`}>
               {message.role === 'assistant' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Bot className="h-5 w-5" />
                </div>
              )}
              <div className={`rounded-lg px-4 py-2 ${message.role === 'user' ? 'bg-primary/10' : 'bg-muted'}`}>
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
              {message.role === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
          ))}
           {running && messages[messages.length - 1]?.role === 'assistant' && messages[messages.length - 1]?.content === '' && (
             <div className="flex items-start gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Bot className="h-5 w-5" />
                </div>
                 <div className="rounded-lg px-4 py-2 bg-muted flex items-center">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                 </div>
             </div>
           )}
        </div>
      </ScrollArea>
      <div className="border-t p-4">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            id="chat-input"
            placeholder="在这里输入您的问题..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={running}
            autoComplete="off"
          />
          <Button type="submit" disabled={running || !input.trim()}>
            {running ? "思考中..." : "发送"}
          </Button>
        </form>
      </div>
    </div>
  );
}
