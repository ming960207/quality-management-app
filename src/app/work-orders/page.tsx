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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { workOrders } from '@/lib/placeholder-data';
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

export default function WorkOrdersPage() {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>任务工单</CardTitle>
            <CardDescription>跟踪和管理所有任务工单。</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="搜索工单..."
                className="pl-8 sm:w-64"
              />
            </div>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              新工单
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>工单ID</TableHead>
                <TableHead>任务</TableHead>
                <TableHead>关联产品</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>优先级</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>截止日期</TableHead>
                <TableHead>
                  <span className="sr-only">操作</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.id}</TableCell>
                  <TableCell>{order.task}</TableCell>
                  <TableCell>{order.product}</TableCell>
                  <TableCell>{order.assignedTo}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        order.priority === '高'
                          ? 'destructive'
                          : order.priority === '中'
                          ? 'secondary'
                          : 'outline'
                      }
                    >
                      {order.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {order.status === '进行中' &&
                    order.progress !== undefined ? (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge variant="secondary" className="w-24 justify-start p-0">
                               <div className="flex h-full w-full items-center">
                                <Progress
                                  value={order.progress}
                                  className="h-full w-full rounded-full"
                                />
                                <span className="absolute inset-0 flex items-center justify-center text-xs text-secondary-foreground">
                                  进行中
                                </span>
                              </div>
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>进度: {order.progress}%</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ) : (
                      <Badge
                        variant={
                          order.status === '已完成'
                            ? 'default'
                            : order.status === '进行中'
                            ? 'secondary'
                            : 'outline'
                        }
                        className={
                          order.status === '已完成' ? 'bg-green-600' : ''
                        }
                      >
                        {order.status}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>{order.dueDate}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          aria-haspopup="true"
                          size="icon"
                          variant="ghost"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">切换菜单</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>查看详情</DropdownMenuItem>
                        <DropdownMenuItem>编辑</DropdownMenuItem>
                        <DropdownMenuItem>更新状态</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
