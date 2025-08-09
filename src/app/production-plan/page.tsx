
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { productionPlans, products } from '@/lib/placeholder-data';
import { PlusCircle, Search, Upload, Download } from 'lucide-react';
import { Input } from '@/components/ui/input';
import ProductionPlanClient from './client';

export default function ProductionPlanPage() {
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        // Here you would typically read the file and send it to a server action
        alert(`已选择文件: ${file.name}. 后续将实现文件解析与导入功能。`);
      }
    };
    input.click();
  };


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
              <Button variant="outline" onClick={handleImport}>
                <Upload className="mr-2 h-4 w-4" />
                导入计划
              </Button>
               <ProductionPlanClient.ExportButton />
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                新计划
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ProductionPlanClient initialPlans={productionPlans} products={products} />
      </CardContent>
    </Card>
  );
}
