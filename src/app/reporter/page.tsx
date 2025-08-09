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
              <CardTitle>AI Report Assistant</CardTitle>
              <CardDescription>
                Generate regulatory reports by providing a topic. The AI will
                compose a report based on available documentation.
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
            <CardTitle>Generated Report</CardTitle>
            <CardDescription>
              The AI-generated report will appear below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              id="report-output"
              className="prose prose-sm dark:prose-invert max-w-none rounded-lg border bg-muted/20 p-4 min-h-[400px]"
            >
              <p className="text-muted-foreground">
                Your report will be displayed here once generated...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
