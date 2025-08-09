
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
import { MoreHorizontal, PlusCircle, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { Product } from '@/lib/placeholder-data';

async function getProducts(): Promise<Product[]> {
  try {
    const productsCol = collection(db, 'products');
    const productSnapshot = await getDocs(productsCol);
    const productList = productSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name || '',
        series: data.series || '',
        inventory: data.inventory || 0,
        bomStatus: data.bomStatus || '待审核',
        processStatus: data.processStatus || '草稿',
      } as Product;
    });
    return productList;
  } catch (error) {
    console.error("Error fetching products from Firestore:", error);
    return [];
  }
}


export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>产品管理</CardTitle>
            <CardDescription>
              管理产品信息，包括BOM、库存和工艺。
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="搜索产品..."
                className="pl-8 sm:w-64"
              />
            </div>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              新产品
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>产品ID</TableHead>
                <TableHead>产品名称</TableHead>
                <TableHead>系列</TableHead>
                <TableHead>库存</TableHead>
                <TableHead>BOM状态</TableHead>
                <TableHead>工艺状态</TableHead>
                <TableHead>
                  <span className="sr-only">操作</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.id}</TableCell>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>{product.series}</TableCell>
                  <TableCell>{product.inventory}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        product.bomStatus === '已审核'
                          ? 'default'
                          : product.bomStatus === '设计中'
                          ? 'secondary'
                          : 'outline'
                      }
                      className={product.bomStatus === '已审核' ? 'bg-green-600' : ''}
                    >
                      {product.bomStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                     <Badge
                      variant={
                        product.processStatus === '已发布'
                          ? 'default'
                          : 'outline'
                      }
                       className={product.processStatus === '已发布' ? 'bg-blue-600' : ''}
                    >
                      {product.processStatus}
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
                        <DropdownMenuItem>查看详情</DropdownMenuItem>
                        <DropdownMenuItem>编辑BOM</DropdownMenuItem>
                        <DropdownMenuItem>管理工艺</DropdownMenuItem>
                        <DropdownMenuItem>调整库存</DropdownMenuItem>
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
