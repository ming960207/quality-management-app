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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <Card>
          <CardHeader className="flex flex-row items-start gap-4 space-y-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <BotMessageSquare className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>AI报告助手</CardTitle>
              <CardDescription>
                通过提供主题生成监管报告。AI将根据现有文档撰写报告。
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ReporterClient />
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>生成的报告</CardTitle>
            <CardDescription>
              AI生成的报告将显示在下方。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              id="report-output"
              className="prose prose-sm dark:prose-invert max-w-none rounded-lg border bg-muted/20 p-4 min-h-[400px]"
            >
              <p className="text-muted-foreground">
                报告生成后将在此处显示...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
