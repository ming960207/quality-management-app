
'use client';

import { useState, useEffect } from 'react';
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
import { MoreHorizontal, CheckCircle, Download, Upload, PlusCircle, Search, Calendar } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ProductionPlan, Product } from '@/lib/placeholder-data';
import { updateInventory } from '@/lib/placeholder-data';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getWeek } from 'date-fns';

interface ProductionPlanClientProps {
  initialPlans: ProductionPlan[];
  products: Product[];
}

function getCurrentWeekId() {
  const now = new Date();
  // The getWeek function in date-fns might have different options for the start of the week.
  // We'll use a simple configuration. ISO week format is YYYY-Www.
  const week = getWeek(now, { weekStartsOn: 1 }); // weekStartsOn: 1 for Monday
  return `${now.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

function ProductionPlanClient({ initialPlans, products: initialProducts }: ProductionPlanClientProps) {
  const [plans, setPlans] = useState<ProductionPlan[]>(initialPlans);
  const [filteredPlans, setFilteredPlans] = useState<ProductionPlan[]>([]);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [timeFilter, setTimeFilter] = useState<string>(getCurrentWeekId());
  const { toast } = useToast();

  useEffect(() => {
    let newFilteredPlans = plans;
    if (timeFilter !== 'all') {
      newFilteredPlans = plans.filter(plan => plan.week === timeFilter);
    }
    setFilteredPlans(newFilteredPlans);
  }, [timeFilter, plans]);

  const handleCompletePlan = (projectName: string, productId: string, producedQuantity: number) => {
    const updatedProducts = updateInventory(products, productId, producedQuantity);
    setProducts(updatedProducts);

    const updatedPlans = plans.map((plan) =>
      plan.projectName === projectName ? { ...plan, status: '已完成', actualQuantity: producedQuantity } : plan
    );
    setPlans(updatedPlans);

    const updatedProduct = updatedProducts.find(p => p.id === productId);

    toast({
      title: '生产计划已完成并发货',
      description: `产品 ${updatedProduct?.name} 的库存已扣减，当前库存为 ${updatedProduct?.inventory}。`,
    });
  };

  const getProgress = (plan: ProductionPlan) => {
    if (plan.status === '已完成') return 100;
    if (plan.status === '未开始') return 0;
    if (plan.plannedQuantity === 0) return 0;
    return ((plan.actualQuantity || 0) / plan.plannedQuantity) * 100;
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        alert(`已选择文件: ${file.name}. 后续将实现文件解析与导入功能。`);
      }
    };
    input.click();
  };

  const handleExport = () => {
    const headers = ["项目名称", "产品名称", "产品型号", "要求生产数量", "特殊备注"];
    
    // Use filteredPlans for export
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + filteredPlans.map(plan => {
          const product = products.find(p => p.id === plan.productId);
          return [
            `"${plan.projectName}"`,
            `"${product?.name || ''}"`,
            `"${product?.model || ''}"`,
            plan.plannedQuantity,
            `"${plan.specialNotes || ''}"`
          ].join(",");
        }).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `生产计划-${timeFilter}-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "导出成功",
      description: "已筛选的生产计划已成功导出为 CSV 文件。",
    });
  };

  const allWeeks = [...new Set(initialPlans.map(p => p.week))].sort();

  return (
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
                placeholder="搜索计划..."
                className="pl-8 sm:w-64"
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

              <Button variant="outline" onClick={handleImport}>
                <Upload className="mr-2 h-4 w-4" />
                导入
              </Button>
               <Button variant="outline" onClick={handleExport}>
                 <Download className="mr-2 h-4 w-4" />
                 导出
               </Button>
              <Button>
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
              {filteredPlans.map((plan) => {
                const product = products.find(p => p.id === plan.productId);
                return (
                  <TableRow key={plan.projectName}>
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
                            onClick={() => handleCompletePlan(plan.projectName, plan.productId, plan.plannedQuantity)}
                            disabled={plan.status === '已完成'}
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            完成并发货
                          </DropdownMenuItem>
                          <DropdownMenuItem>编辑</DropdownMenuItem>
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
  );
}

export default ProductionPlanClient;
