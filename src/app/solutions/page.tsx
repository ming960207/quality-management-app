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
              <CardTitle>Solution Library</CardTitle>
              <CardDescription>
                A knowledge base of engineering quality problems and their solutions.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search solutions..."
                  className="pl-8 sm:w-64"
                />
              </div>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Solution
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
                  <p className="text-sm text-muted-foreground">Product: {solution.product}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={solution.severity === 'Critical' ? 'destructive' : 'secondary'}>
                    {solution.severity}
                  </Badge>
                  <Badge variant={solution.status === 'Closed' ? 'default' : 'outline'} className={solution.status === 'Closed' ? 'bg-green-600' : ''}>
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
                    <h4 className="flex items-center gap-2 font-semibold"><Fish className="h-4 w-4 text-primary" /> Root Cause</h4>
                    <p className="text-sm">{solution.rootCause}</p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="flex items-center gap-2 font-semibold"><Milestone className="h-4 w-4 text-primary" /> Permanent Corrective Action</h4>
                    <p className="text-sm">{solution.correctiveAction}</p>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <h4 className="flex items-center gap-2 font-semibold"><BrainCircuit className="h-4 w-4 text-primary" /> Lessons Learned</h4>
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
