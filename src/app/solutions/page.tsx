import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, PlusCircle, Fish, Milestone, BrainCircuit } from 'lucide-react';
import { solutions } from '@/lib/placeholder-data';

export default function SolutionsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>解决方案库</CardTitle>
              <CardDescription>
                一个关于工程质量问题及其解决方案的知识库。
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="搜索解决方案..."
                  className="pl-8 sm:w-64"
                />
              </div>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                新方案
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Accordion type="single" collapsible className="w-full space-y-4">
        {solutions.map((solution) => (
          <AccordionItem value={solution.id} key={solution.id} className="rounded-lg border bg-card text-card-foreground shadow-sm">
            <AccordionTrigger className="p-6 hover:no-underline">
              <div className="flex w-full flex-col items-start gap-2 text-left sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold">{solution.title}</h3>
                  <p className="text-sm text-muted-foreground">产品: {solution.product}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={solution.severity === '严重' ? 'destructive' : 'secondary'}>
                    {solution.severity}
                  </Badge>
                  <Badge variant={solution.status === '已关闭' ? 'default' : 'outline'} className={solution.status === '已关闭' ? 'bg-green-600' : ''}>
                    {solution.status}
                  </Badge>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">{solution.description}</p>
                <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <h4 className="flex items-center gap-2 font-semibold"><Fish className="h-4 w-4 text-primary" /> 根本原因</h4>
                    <p className="text-sm">{solution.rootCause}</p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="flex items-center gap-2 font-semibold"><Milestone className="h-4 w-4 text-primary" /> 永久纠正措施</h4>
                    <p className="text-sm">{solution.correctiveAction}</p>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <h4 className="flex items-center gap-2 font-semibold"><BrainCircuit className="h-4 w-4 text-primary" /> 经验教训</h4>
                    <p className="text-sm">{solution.lessonsLearned}</p>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
