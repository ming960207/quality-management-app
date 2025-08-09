import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { qualityIssues } from '@/lib/placeholder-data';
import { MoreHorizontal, PlusCircle, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';

export default function QualityIssuesPage() {
  const engineeringIssues = qualityIssues.filter((q) => q.type === '工程');
  const productionIssues = qualityIssues.filter((q) => q.type === '生产');

  const renderTable = (issues: typeof qualityIssues) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>问题ID</TableHead>
          <TableHead>产品</TableHead>
          <TableHead>描述</TableHead>
          <TableHead>优先级</TableHead>
          <TableHead>负责人</TableHead>
          <TableHead>状态</TableHead>
          <TableHead>创建日期</TableHead>
          <TableHead>
            <span className="sr-only">操作</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {issues.map((issue) => (
          <TableRow key={issue.id}>
            <TableCell className="font-medium">{issue.id}</TableCell>
            <TableCell>{issue.product}</TableCell>
            <TableCell>{issue.description}</TableCell>
            <TableCell>
              <Badge
                variant={
                  issue.priority === '高'
                    ? 'destructive'
                    : issue.priority === '中'
                    ? 'secondary'
                    : 'outline'
                }
              >
                {issue.priority}
              </Badge>
            </TableCell>
            <TableCell>{issue.assignedTo}</TableCell>
            <TableCell>
              {issue.status === '进行中' && issue.progress !== undefined ? (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Badge variant="secondary" className="w-24 justify-start p-0">
                        <div className="flex h-full w-full items-center">
                          <Progress
                            value={issue.progress}
                            className="h-full w-full rounded-full"
                          />
                          <span className="absolute inset-0 flex items-center justify-center text-xs text-secondary-foreground">
                            进行中
                          </span>
                        </div>
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>进度: {issue.progress}%</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : (
                <Badge
                  variant={
                    issue.status === '已解决'
                      ? 'default'
                      : issue.status === '进行中'
                      ? 'secondary'
                      : 'outline'
                  }
                  className={issue.status === '已解决' ? 'bg-green-600' : ''}
                >
                  {issue.status}
                </Badge>
              )}
            </TableCell>
            <TableCell>{issue.createdDate}</TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button aria-haspopup="true" size="icon" variant="ghost">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">切换菜单</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>查看详情</DropdownMenuItem>
                  <DropdownMenuItem>编辑</DropdownMenuItem>
                  <DropdownMenuItem>分配</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>质量问题台账</CardTitle>
              <CardDescription>
                跟踪和管理所有工程和生产相关的质量问题。
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="搜索问题..."
                  className="pl-8 sm:w-64"
                />
              </div>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                新问题
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="engineering">
        <TabsList>
          <TabsTrigger value="engineering">工程质量台账</TabsTrigger>
          <TabsTrigger value="production">生产质量台账</TabsTrigger>
        </TabsList>
        <TabsContent value="engineering">
          <Card>
            <CardContent className="pt-6">
              {renderTable(engineeringIssues)}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="production">
          <Card>
            <CardContent className="pt-6">
              {renderTable(productionIssues)}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
