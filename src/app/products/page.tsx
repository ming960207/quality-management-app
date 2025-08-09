
import Image from 'next/image';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Search, File, HardHat, Download, Link2 } from 'lucide-react';
import { getProducts } from './actions';
import { Input } from '@/components/ui/input';
import type { Product } from '@/lib/placeholder-data';

export default async function ProductsPage() {
  const products: Product[] = await getProducts();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>产品管理</CardTitle>
            <CardDescription>
              查看、添加和管理您的所有产品。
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
                <TableHead>产品图片</TableHead>
                <TableHead>产品名称/型号</TableHead>
                <TableHead>产品编码</TableHead>
                <TableHead>类别</TableHead>
                <TableHead>工艺/BOM/资料</TableHead>
                <TableHead>库存</TableHead>
                <TableHead>
                  <span className="sr-only">操作</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <Image
                      alt={product.name}
                      className="aspect-square rounded-md object-cover"
                      height="64"
                      src={product.imageUrl || 'https://placehold.co/64x64.png'}
                      width="64"
                      data-ai-hint="product image"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{product.name}</div>
                    <div className="text-sm text-muted-foreground">{product.model}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{product.code}</Badge>
                  </TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell>
                     <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                           <Link2 className="mr-2 h-4 w-4" />
                           查看资料
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {product.processChartUrl && (
                           <DropdownMenuItem asChild>
                             <a href={product.processChartUrl} target="_blank">
                              <HardHat className="mr-2 h-4 w-4" />
                              工艺流程图
                            </a>
                           </DropdownMenuItem>
                        )}
                        {product.bomUrl && (
                          <DropdownMenuItem asChild>
                            <a href={product.bomUrl} target="_blank">
                              <File className="mr-2 h-4 w-4" />
                              BOM清单
                            </a>
                          </DropdownMenuItem>
                        )}
                        {product.attachments.length > 0 && <DropdownMenuSeparator />}
                        {product.attachments.map((att: any) => (
                          <DropdownMenuItem asChild key={att.name}>
                            <a href={att.url} target="_blank">
                              <Download className="mr-2 h-4 w-4" />
                             {att.name}
                           </a>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                  <TableCell>{product.inventory}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">切换菜单</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>编辑</DropdownMenuItem>
                        <DropdownMenuItem>删除</DropdownMenuItem>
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
