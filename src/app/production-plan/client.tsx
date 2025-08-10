
'use client';

import { useState, useEffect, useTransition, useMemo } from 'react';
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
import { Progress } from '@/components/ui/progress';
import { MoreHorizontal, CheckCircle, Download, Upload, PlusCircle, Search, Calendar, Edit, Trash2, FileDown, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ProductionPlan, Product } from '@/lib/placeholder-data';
import { useToast } from '@/hooks/use-toast';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getWeek } from 'date-fns';
import { useRouter } from 'next/navigation';
import { ProductionPlanForm, type ProductionPlanFormValues } from './form';
import { addProductionPlan, updateProductionPlan, deleteProductionPlan, updatePlanStatus } from './actions';
import { DeleteConfirmationDialog } from '../products/delete-dialog';
import { updateProduct } from '../products/actions';
import { exportToCsv, downloadSampleCsv } from '@/lib/csv-utils';
import Papa, { type ParseResult } from 'papaparse';


interface ProductionPlanClientProps {
  initialPlans: ProductionPlan[];
  initialProducts: Product[];
}

function getCurrentWeekId() {
  const now = new Date();
  const week = getWeek(now, { weekStartsOn: 1 });
  return `${now.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

function ProductionPlanClient({ initialPlans, initialProducts }: ProductionPlanClientProps) {
  const [plans, setPlans] = useState<ProductionPlan[]>(initialPlans);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [timeFilter, setTimeFilter] = useState<string>(getCurrentWeekId());
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<ProductionPlan | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { toast } = useToast();
  const router = useRouter();
  
  useEffect(() => {
    setPlans(initialPlans);
  }, [initialPlans]);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);


  const filteredPlans = useMemo(() => {
    let newFilteredPlans = plans;

    if (timeFilter !== 'all') {
      newFilteredPlans = newFilteredPlans.filter(plan => plan.week === timeFilter);
    }

    if (searchQuery) {
        const lowerCaseQuery = searchQuery.toLowerCase();
        newFilteredPlans = newFilteredPlans.filter(plan => {
            const product = products.find(p => p.id === plan.productId);
            return plan.projectName.toLowerCase().includes(lowerCaseQuery) ||
                   (product && product.name.toLowerCase().includes(lowerCaseQuery));
        });
    }

    return newFilteredPlans;
  }, [timeFilter, plans, searchQuery, products]);

  const paginatedPlans = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredPlans.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredPlans, currentPage, itemsPerPage]);

  const totalPages = useMemo(() => Math.ceil(filteredPlans.length / itemsPerPage), [filteredPlans, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, timeFilter, itemsPerPage]);

  const handleOpenForm = (plan: ProductionPlan | null = null) => {
    setSelectedPlan(plan);
    setIsFormOpen(true);
  };

  const handleOpenDeleteDialog = (plan: ProductionPlan) => {
    setSelectedPlan(plan);
    setIsDeleteDialogOpen(true);
  };

  const handleFormSubmit = async (values: ProductionPlanFormValues) => {
    setIsSubmitting(true);
    try {
      const result = selectedPlan
        ? await updateProductionPlan(selectedPlan.id, values)
        : await addProductionPlan(values);

      if (result.success) {
        toast({
          title: selectedPlan ? "计划已更新" : "计划已添加",
          description: `生产计划 "${values.projectName}" 已成功保存。`,
        });
        setIsFormOpen(false);
        startTransition(() => router.refresh());
      } else {
        throw new Error(result.error || '操作失败');
      }
    } catch (error: any) {
      toast({
        title: "操作失败",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedPlan) return;
    setIsSubmitting(true);
    try {
      const result = await deleteProductionPlan(selectedPlan.id);
      if (result.success) {
        toast({
          title: "计划已删除",
          description: `生产计划 "${selectedPlan.projectName}" 已被删除。`,
        });
        setIsDeleteDialogOpen(false);
        startTransition(() => router.refresh());
      } else {
        throw new Error(result.error || "删除失败");
      }
    } catch (error: any) {
      toast({
        title: "删除失败",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setSelectedPlan(null);
    }
  };
  
  const handleCompletePlan = async (plan: ProductionPlan) => {
    const product = products.find(p => p.id === plan.productId);
    if (!product) {
      toast({ title: '错误', description: '找不到关联的产品。', variant: 'destructive' });
      return;
    }
    
    if (product.inventory < plan.plannedQuantity) {
        toast({ title: '库存不足', description: `产品 ${product.name} 库存 (${product.inventory}) 不足以完成此计划 (${plan.plannedQuantity})。`, variant: 'destructive' });
        return;
    }
    
    setIsSubmitting(true);
    try {
        const statusResult = await updatePlanStatus(plan.id, '已完成', plan.plannedQuantity);
        if (!statusResult.success) throw new Error(statusResult.error || '更新计划状态失败');
        
        const inventoryResult = await updateProduct(product.id, { inventory: product.inventory - plan.plannedQuantity });
        if (!inventoryResult.success) throw new Error(inventoryResult.error || '更新产品库存失败');

        toast({
            title: '生产计划已完成并发货',
            description: `产品 ${product.name} 的库存已扣减，当前库存为 ${product.inventory - plan.plannedQuantity}。`,
        });
        startTransition(() => router.refresh());

    } catch(error: any) {
        toast({
            title: "操作失败",
            description: error.message,
            variant: "destructive",
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  const getProgress = (plan: ProductionPlan) => {
    if (plan.status === '已完成') return 100;
    if (plan.status === '未开始') return 0;
    if (plan.plannedQuantity === 0) return 0;
    return ((plan.actualQuantity || 0) / plan.plannedQuantity) * 100;
  };
  
  const handleExport = () => {
    const dataToExport = filteredPlans.map(plan => {
      const product = products.find(p => p.id === plan.productId);
      return {
        '项目名称': plan.projectName,
        '产品ID': plan.productId,
        '产品名称': product?.name || 'N/A',
        '产品型号': product?.model || 'N/A',
        '生产周': plan.week,
        '计划数量': plan.plannedQuantity,
        '发货地': plan.shippingDestination,
        '特殊备注': plan.specialNotes,
        '状态': plan.status,
      }
    });
    exportToCsv(dataToExport, 'production_plans.csv');
  };

  const handleDownloadSample = () => {
    const sampleData = [{
      projectName: '出口订单-欧洲',
      productId: '请替换为有效的产品ID',
      week: '2024-W32',
      plannedQuantity: 100,
      shippingDestination: '德国汉堡',
      specialNotes: '需要加急处理',
      status: '未开始',
    }];
    downloadSampleCsv(sampleData, 'production_plan_sample.csv');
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

          const validStatus = ['未开始', '进行中', '已完成'];
          if (!validStatus.includes(item.status)) {
              item.status = '未开始';
          }
          
          if (item.projectName && item.productId && item.week && item.plannedQuantity) {
              const result = await addProductionPlan({
                projectName: item.projectName,
                productId: item.productId,
                week: item.week,
                plannedQuantity: parseInt(item.plannedQuantity, 10),
                shippingDestination: item.shippingDestination || '',
                specialNotes: item.specialNotes || '',
                status: item.status as any,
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
                description: `${successCount}条计划已成功导入。`,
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

  const allWeeks = [...new Set(initialPlans.map(p => p.week))].sort();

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
      <ProductionPlanForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        plan={selectedPlan}
        products={products}
        isSubmitting={isSubmitting || isPending}
      />
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        productName={`生产计划 "${selectedPlan?.projectName || ''}"`}
      />
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>生产计划</CardTitle>
              <CardDescription>
                维护每周生产计划并更新产品库存。
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="搜索项目或产品..."
                  className="pl-8 sm:w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Select value={timeFilter} onValueChange={setTimeFilter}>
                  <SelectTrigger className="w-40">
                    <Calendar className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="选择时间" />
                  </SelectTrigger>
                  <SelectContent>
                    {allWeeks.map(week => (
                      <SelectItem key={week} value={week}>{week.replace('-W', '年第')}周</SelectItem>
                    ))}
                    <SelectItem value="all">所有计划</SelectItem>
                  </SelectContent>
                </Select>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <FileDown className="mr-2 h-4 w-4" />
                      数据操作
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => document.getElementById('import-input')?.click()}>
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
                 <input type="file" id="import-input" className="hidden" accept=".csv" onChange={handleImport} disabled={isSubmitting} />


                <Button onClick={() => handleOpenForm()}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  新计划
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>项目名称</TableHead>
                  <TableHead>产品名称/型号</TableHead>
                  <TableHead>计划数量</TableHead>
                  <TableHead>特殊备注</TableHead>
                  <TableHead>进度</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>
                    <span className="sr-only">操作</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedPlans.map((plan) => {
                  const product = products.find(p => p.id === plan.productId);
                  return (
                    <TableRow key={plan.id}>
                      <TableCell className="font-medium">{plan.projectName}</TableCell>
                      <TableCell>
                        <div>{product?.name}</div>
                        <div className="text-sm text-muted-foreground">{product?.model}</div>
                      </TableCell>
                      <TableCell>{plan.plannedQuantity}</TableCell>
                      <TableCell>
                        {plan.specialNotes && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger className="cursor-default">
                                <span className="max-w-xs truncate block">{plan.specialNotes}</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-sm">{plan.specialNotes}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={getProgress(plan)} className="w-24" />
                          <span className="text-xs text-muted-foreground">{getProgress(plan).toFixed(0)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            plan.status === '已完成'
                              ? 'default'
                              : plan.status === '进行中'
                              ? 'secondary'
                              : 'outline'
                          }
                          className={plan.status === '已完成' ? 'bg-green-600' : ''}
                        >
                          {plan.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">切换菜单</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleCompletePlan(plan)}
                              disabled={plan.status === '已完成' || isSubmitting || isPending}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              完成并发货
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenForm(plan)} disabled={isSubmitting || isPending}>
                                <Edit className="mr-2 h-4 w-4" />
                                编辑
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenDeleteDialog(plan)} className="text-destructive focus:text-destructive" disabled={isSubmitting || isPending}>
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
          <div className="flex items-center justify-between pt-4">
            <div className="text-sm text-muted-foreground">
              第 {currentPage} 页，共 {totalPages} 页
            </div>
            <div className="flex items-center gap-2">
                 <Select
                    value={itemsPerPage.toString()}
                    onValueChange={(value) => setItemsPerPage(Number(value))}
                    >
                    <SelectTrigger className="w-28">
                        <SelectValue placeholder="每页显示" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="10">每页10条</SelectItem>
                        <SelectItem value="20">每页20条</SelectItem>
                        <SelectItem value="50">每页50条</SelectItem>
                    </SelectContent>
                </Select>
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

export default ProductionPlanClient;
