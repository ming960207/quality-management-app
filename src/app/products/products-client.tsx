
"use client";

import { useState, useEffect, useTransition } from 'react';
import Image from 'next/image';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Search, Link2, Edit, Trash2, Download } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { Product } from '@/lib/placeholder-data';
import { ProductForm, type ProductFormValues } from './product-form';
import { addProduct, updateProduct, deleteProduct } from './actions';
import { useToast } from '@/hooks/use-toast';
import { DeleteConfirmationDialog } from './delete-dialog';
import { uploadFile } from '@/lib/firebase-client-utils';

interface ProductsClientProps {
    initialProducts: Product[];
}

export default function ProductsClient({ initialProducts }: ProductsClientProps) {
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const { toast } = useToast();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setProducts(initialProducts);
    }, [initialProducts]);
    
    const handleOpenForm = (product: Product | null = null) => {
        setSelectedProduct(product);
        setIsFormOpen(true);
    };

    const handleOpenDeleteDialog = (product: Product) => {
        setSelectedProduct(product);
        setIsDeleteDialogOpen(true);
    }

    const handleFormSubmit = async (values: ProductFormValues) => {
        setIsSubmitting(true);
        
        try {
            let imageUrl = selectedProduct?.imageUrl || '';
            if (values.imageFile && values.imageFile.length > 0) {
                const file = values.imageFile[0];
                imageUrl = await uploadFile(file, 'product-images', '产品图片');
            }

            const newAttachments = await Promise.all(
                Array.from(values.attachmentFiles || []).map(async (file: any) => {
                    const url = await uploadFile(file, 'product-attachments', '产品附件');
                    return { name: file.name, url };
                })
            );

            const finalAttachments = [...(values.attachments || []), ...newAttachments];

            const productData = {
                ...values,
                imageUrl,
                attachments: finalAttachments,
            };
            
            // Remove file objects before sending to server action
            delete (productData as any).imageFile;
            delete (productData as any).attachmentFiles;

            const result = selectedProduct
                ? await updateProduct(selectedProduct.id, productData)
                : await addProduct(productData);

            if (result.success) {
                toast({
                    title: selectedProduct ? "产品已更新" : "产品已添加",
                    description: `产品 "${values.name}" 已成功保存。`,
                });
                setIsFormOpen(false);
                startTransition(() => {
                    router.refresh();
                });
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
        if (!selectedProduct) return;
        setIsSubmitting(true);
        try {
            const result = await deleteProduct(selectedProduct.id);

            if (result.success) {
                toast({
                    title: "产品已删除",
                    description: `产品 "${selectedProduct.name}" 已被删除。`,
                });
                setIsDeleteDialogOpen(false);
                 startTransition(() => {
                    router.refresh();
                });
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
            setSelectedProduct(null);
        }
    };


  return (
    <>
      <ProductForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        product={selectedProduct}
        isSubmitting={isSubmitting || isPending}
      />
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        productName={selectedProduct?.name || ''}
      />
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
              <Button onClick={() => handleOpenForm()}>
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
                  <TableHead>产品附件</TableHead>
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
                        width="64"
                        src={product.imageUrl || 'https://placehold.co/64x64.png'}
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
                          <Button variant="outline" size="sm" disabled={!product.attachments || product.attachments.length === 0}>
                             <Link2 className="mr-2 h-4 w-4" />
                             查看 ({product.attachments?.length || 0})
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          {product.attachments?.map((att, index) => (
                            <DropdownMenuItem asChild key={index}>
                              <a href={att.url} target="_blank" rel="noopener noreferrer">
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
                          <DropdownMenuItem onClick={() => handleOpenForm(product)}>
                            <Edit className="mr-2 h-4 w-4" />
                            编辑
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleOpenDeleteDialog(product)} className="text-destructive focus:text-destructive">
                             <Trash2 className="mr-2 h-4 w-4" />
                            删除
                          </DropdownMenuItem>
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
    </>
  );
}
