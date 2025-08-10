
'use client';

import { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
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
import {
  MoreHorizontal,
  PlusCircle,
  Search,
  Edit,
  Trash2,
  FileDown,
  Upload,
  Download,
  Loader2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { DeleteConfirmationDialog } from '../products/delete-dialog';
import { format } from 'date-fns';
import { Progress } from '@/components/ui/progress';
import { WorkOrderForm, type WorkOrderFormValues } from './form';
import type { WorkOrder } from './actions';
import { addWorkOrder, updateWorkOrder, deleteWorkOrder } from './actions';
import type { Product } from '@/lib/placeholder-data';
import { exportToCsv, downloadSampleCsv } from '@/lib/csv-utils';
import Papa, { type ParseResult } from 'papaparse';

interface WorkOrdersClientProps {
  initialWorkOrders: WorkOrder[];
  initialProducts: Product[];
}

export default function WorkOrdersClient({
  initialWorkOrders,
  initialProducts,
}: WorkOrdersClientProps) {
  const [workOrders, setWorkOrders] = useState(initialWorkOrders);
  const [products, setProducts] = useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    setWorkOrders(initialWorkOrders);
  }, [initialWorkOrders]);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  const handleOpenForm = (order: WorkOrder | null = null) => {
    setSelectedOrder(order);
    setIsFormOpen(true);
  };

  const handleOpenDeleteDialog = (order: WorkOrder) => {
    setSelectedOrder(order);
    setIsDeleteDialogOpen(true);
  };

  const handleFormSubmit = async (values: WorkOrderFormValues) => {
    setIsSubmitting(true);
    try {
       const submissionData = {
        ...values,
        dueDate: format(values.dueDate, 'yyyy-MM-dd'),
      };
      const result = selectedOrder
        ? await updateWorkOrder(selectedOrder.id, submissionData)
        : await addWorkOrder(submissionData);

      if (result.success) {
        toast({
          title: selectedOrder ? '工单已更新' : '工单已创建',
          description: `任务 "${values.task}" 已成功保存。`,
        });
        setIsFormOpen(false);
        startTransition(() => router.refresh());
      } else {
        throw new Error(result.error || '操作失败');
      }
    } catch (error: any) {
      toast({
        title: '操作失败',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedOrder) return;
    setIsSubmitting(true);
    try {
      const result = await deleteWorkOrder(selectedOrder.id);
      if (result.success) {
        toast({
          title: '工单已删除',
          description: `任务 "${selectedOrder.task}" 已被删除。`,
        });
        setIsDeleteDialogOpen(false);
        startTransition(() => router.refresh());
      } else {
        throw new Error(result.error || '删除失败');
      }
    } catch (error: any) {
      toast({
        title: '删除失败',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
      setSelectedOrder(null);
    }
  };

  const filteredOrders = workOrders.filter((order) => {
    const lowerCaseQuery = searchQuery.toLowerCase();
    const product = products.find((p) => p.id === order.productId);
    return (
      searchQuery === '' ||
      order.task.toLowerCase().includes(lowerCaseQuery) ||
      order.assignedTo.toLowerCase().includes(lowerCaseQuery) ||
      (product && product.name.toLowerCase().includes(lowerCaseQuery))
    );
  });
  
  const handleExport = () => {
    const dataToExport = filteredOrders.map(o => {
      const product = products.find(p => p.id === o.productId);
      return {
        '任务': o.task,
        '产品ID': o.productId || '',
        '产品名称': product?.name || 'N/A',
        '产品型号': product?.model || 'N/A',
        '负责人': o.assignedTo,
        '优先级': o.priority,
        '状态': o.status,
        '截止日期': o.dueDate,
        '进度': o.progress,
      };
    });
    exportToCsv(dataToExport, 'work_orders.csv');
  };
  
  const handleDownloadSample = () => {
    const sampleData = [{
        task: '校准测试台A',
        productId: '请替换为有效的产品ID（或留空）',
        assignedTo: '李四',
        priority: '高',
        status: '进行中',
        dueDate: '2024-07-25',
        progress: 50
    }];
    downloadSampleCsv(sampleData, 'work_orders_sample.csv');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsSubmitting(true);
    let errorCount = 0;
    let successCount = 0;
    let line = 1;
    let aborted = false;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      encoding: "GBK",
      step: async (results: ParseResult<any>, parser) => {
        parser.pause();
        line++;

        if (aborted) {
          parser.abort();
          return;
        }
        
        try {
          const item = results.data;
        
          if (Object.values(item).every(val => val === '' || val === null)) {
              parser.resume();
              return;
          }
          
          const validPriorities = ['高', '中', '低'];
          if (!validPriorities.includes(item.priority)) {
              item.priority = '中';
          }
          const validStatuses = ['未开始', '进行中', '已完成'];
          if (!validStatuses.includes(item.status)) {
              item.status = '未开始';
          }

          if (item.task && item.assignedTo && item.priority && item.status && item.dueDate) {
              const result = await addWorkOrder({
                task: item.task,
                productId: item.productId || undefined,
                assignedTo: item.assignedTo,
                priority: item.priority as any,
                status: item.status as any,
                dueDate: item.dueDate,
                progress: parseInt(item.progress, 10) || 0,
              });
               if (result.success) {
                  successCount++;
              } else {
                  errorCount++;
                  aborted = true;
                  toast({
                      title: `导入失败于第 ${line} 行`,
                      description: result.error,
                      variant: 'destructive',
                  });
                  parser.abort();
              }
          } else {
              errorCount++;
              aborted = true;
              toast({
                  title: `导入失败于第 ${line} 行`,
                  description: '缺少必要的列，请检查文件是否符合模板要求。',
                  variant: 'destructive',
              });
              parser.abort();
          }
        } catch(err: any) {
            errorCount++;
            aborted = true;
            toast({
                title: `导入失败于第 ${line} 行`,
                description: err.message,
                variant: 'destructive',
            });
            parser.abort();
        } finally {
            parser.resume();
        }
      },
      complete: () => {
        setIsSubmitting(false);
        if (!aborted && errorCount === 0) {
            toast({
                title: '导入完成',
                description: `${successCount}条工单已成功导入。`,
            });
            startTransition(() => router.refresh());
        }
      },
      error: (error: any) => {
        setIsSubmitting(false);
        toast({
          title: '文件解析失败',
          description: error.message,
          variant: 'destructive',
        });
      },
    });
    e.target.value = '';
  };

  return (
    <>
      <Dialog open={isSubmitting && !isFormOpen && !isDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>正在导入数据...</DialogTitle>
            <DialogDescription>
              请稍候，我们正在处理您的文件。
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center p-8">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        </DialogContent>
      </Dialog>
      <WorkOrderForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        order={selectedOrder}
        products={products}
        isSubmitting={isSubmitting || isPending}
      />
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        productName={`任务 "${selectedOrder?.task || ''}"`}
      />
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
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
               <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <FileDown className="mr-2 h-4 w-4" />
                      数据操作
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => document.getElementById('import-input-wo')?.click()}>
                      <Upload className="mr-2 h-4 w-4" />
                      导入
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={handleDownloadSample}>
                      <Download className="mr-2 h-4 w-4" />
                      下载模板
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={handleExport}>
                      <Download className="mr-2 h-4 w-4" />
                      导出
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                 <input type="file" id="import-input-wo" className="hidden" accept=".csv" onChange={handleImport} disabled={isSubmitting}/>
              <Button onClick={() => handleOpenForm()}>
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
                  <TableHead>任务</TableHead>
                  <TableHead>关联产品</TableHead>
                  <TableHead>负责人</TableHead>
                  <TableHead>优先级</TableHead>
                  <TableHead>进度</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>截止日期</TableHead>
                  <TableHead>
                    <span className="sr-only">操作</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => {
                  const product = products.find(p => p.id === order.productId);
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.task}</TableCell>
                      <TableCell>{product?.name || 'N/A'}</TableCell>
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
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                               <div className="flex items-center gap-2">
                                <Progress value={order.progress} className="w-24" />
                               </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>进度: {order.progress}%</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                      <TableCell>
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
                      </TableCell>
                      <TableCell>
                        {format(new Date(order.dueDate), 'yyyy-MM-dd')}
                      </TableCell>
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
                            <DropdownMenuItem
                              onClick={() => handleOpenForm(order)}
                              disabled={isSubmitting || isPending}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              编辑
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleOpenDeleteDialog(order)}
                              className="text-destructive focus:text-destructive"
                              disabled={isSubmitting || isPending}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              删除
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
