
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
import { MoreHorizontal, CheckCircle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ProductionPlan, Product } from '@/lib/placeholder-data';
import { updateInventory } from '@/lib/placeholder-data';
import { useToast } from '@/hooks/use-toast';

interface ProductionPlanClientProps {
  initialPlans: ProductionPlan[];
  products: Product[];
}

export default function ProductionPlanClient({ initialPlans, products }: ProductionPlanClientProps) {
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
            <TableHead>产品名称</TableHead>
            <TableHead>发货去向</TableHead>
            <TableHead>周数</TableHead>
            <TableHead>计划数量</TableHead>
            <TableHead>实际数量</TableHead>
            <TableHead>进度</TableHead>
            <TableHead>状态</TableHead>
            <TableHead>
              <span className="sr-only">操作</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {plans.map((plan) => (
            <TableRow key={plan.projectName}>
              <TableCell className="font-medium">{plan.projectName}</TableCell>
              <TableCell>{products.find(p => p.id === plan.productId)?.name}</TableCell>
              <TableCell>{plan.shippingDestination}</TableCell>
              <TableCell>{plan.week}</TableCell>
              <TableCell>{plan.plannedQuantity}</TableCell>
              <TableCell>{plan.actualQuantity || 0}</TableCell>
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
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
