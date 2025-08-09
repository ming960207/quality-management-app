
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { BotMessageSquare } from 'lucide-react';
import ReporterClient from '@/components/reporter-client';

export default function ReporterPage() {
  return (
    <div className="grid h-[calc(100vh-8rem)] grid-cols-1">
      <Card className="flex flex-col">
        <CardHeader className="flex flex-row items-start gap-4 space-y-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <BotMessageSquare className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle>AI助手</CardTitle>
            <CardDescription>
              与AI对话，AI将基于文档中心内容作为参考资料进行回答。
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex-grow overflow-hidden">
          <ReporterClient />
        </CardContent>
      </Card>
    </div>
  );
}
