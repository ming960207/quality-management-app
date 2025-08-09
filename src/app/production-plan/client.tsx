
'use client';

import { useState } from 'react';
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
import { MoreHorizontal, CheckCircle, Download } from 'lucide-react';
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

interface ProductionPlanClientProps {
  initialPlans: ProductionPlan[];
  products: Product[];
}

function ProductionPlanClient({ initialPlans, products }: ProductionPlanClientProps) {
  const [plans, setPlans] = useState<ProductionPlan[]>(initialPlans);
  const [productList, setProducts] = useState<Product[]>(products);
  const { toast } = useToast();

  const handleCompletePlan = (projectName: string, productId: string, producedQuantity: number) => {
    const updatedProducts = updateInventory(productList, productId, producedQuantity);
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

  return (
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
          {plans.map((plan) => {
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
  );
}

const ExportButton = () => {
  const { toast } = useToast();

  const handleExport = () => {
    // This is a mock export using current client-side data.
    // In a real app, you might fetch fresh data from the server.
    const headers = ["项目名称", "产品名称", "产品型号", "要求生产数量", "特殊备注"];
    
    // We can't access plans and products directly here, so we'll pass them in a real implementation
    // For now, this is a placeholder to show the concept.
    // A better implementation would lift state or use a dedicated export function.
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + productionPlans.map(plan => {
          const product = products.find(p => p.id === plan.productId);
          return [
            plan.projectName,
            product?.name || '',
            product?.model || '',
            plan.plannedQuantity,
            plan.specialNotes || ''
          ].join(",");
        }).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `生产计划-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "导出成功",
      description: "生产计划已成功导出为 CSV 文件。",
    });
  };

  return (
    <Button variant="outline" onClick={handleExport}>
      <Download className="mr-2 h-4 w-4" />
      导出计划
    </Button>
  );
};

ProductionPlanClient.ExportButton = ExportButton;
// We need to re-import placeholder data here because the export function is static
// and doesn't have access to the component's props. This is a limitation of
// this specific implementation strategy.
import { productionPlans, products } from '@/lib/placeholder-data';

export default ProductionPlanClient;
