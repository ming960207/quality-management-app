
"use client";

import { useState, useEffect, useTransition, useMemo } from 'react';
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
import { MoreHorizontal, PlusCircle, Search, Link2, Edit, Trash2, Download, FileDown, Upload, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import type { Product } from '@/lib/placeholder-data';
import { ProductForm, type ProductFormValues } from './product-form';
import { addProduct, updateProduct, deleteProduct } from './actions';
import { useToast } from '@/hooks/use-toast';
import { DeleteConfirmationDialog } from './delete-dialog';
import { uploadFile } from '@/lib/firebase-client-utils';
import { exportToCsv, downloadSampleCsv } from '@/lib/csv-utils';
import Papa, { type ParseResult } from 'papaparse';


interface ProductsClientProps {
    initialProducts: Product[];
}

export default function ProductsClient({ initialProducts }: ProductsClientProps) {
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const { toast } = useToast();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    useEffect(() => {
        setProducts(initialProducts);
    }, [initialProducts]);
    
    const filteredProducts = useMemo(() => {
        const lowerCaseQuery = searchQuery.toLowerCase();
        return initialProducts.filter(product => {
            return product.name.toLowerCase().includes(lowerCaseQuery) ||
                   product.model.toLowerCase().includes(lowerCaseQuery) ||
                   product.code.toLowerCase().includes(lowerCaseQuery);
        });
    }, [searchQuery, initialProducts]);

    const paginatedProducts = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredProducts, currentPage, itemsPerPage]);

    const totalPages = useMemo(() => Math.ceil(filteredProducts.length / itemsPerPage), [filteredProducts, itemsPerPage]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, itemsPerPage]);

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
            let imageUrl = selectedProduct?.imageUrl || values.imageUrl || '';
            if (values.imageFile) {
                imageUrl = await uploadFile(values.imageFile, 'product-images');
            }

            let newAttachments: { name: string; url: string }[] = [];
            if (values.attachmentFiles && values.attachmentFiles.length > 0) {
                 newAttachments = await Promise.all(
                    Array.from(values.attachmentFiles).map(async (file: File) => {
                        const url = await uploadFile(file, 'product-attachments');
                        return { name: file.name, url };
                    })
                );
            }
            
            const existingAttachments = values.attachments || [];
            const finalAttachments = [...existingAttachments, ...newAttachments];

            const productData = {
                ...values,
                imageUrl,
                attachments: finalAttachments,
            };
            
            delete (productData as any).imageFile;
            delete (productData as any).attachmentFiles;

            const result = selectedProduct
                ? await updateProduct(selectedProduct.id, { ...productData, attachments: newAttachments })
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
    
    const handleExport = () => {
        const dataToExport = filteredProducts.map(p => ({
            'id': p.id,
            'name': p.name,
            'model': p.model,
            'code': p.code,
            'category': p.category,
            'inventory': p.inventory,
        }));
        exportToCsv(dataToExport, 'products.csv');
    };

    const handleDownloadSample = () => {
        const sampleData = [{
            name: '光纤光栅温度传感器',
            model: 'X-45-T',
            code: 'SN-X45-T-001',
            category: '自研',
            inventory: 100
        }];
        downloadSampleCsv(sampleData, 'products_sample.csv');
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

                  const validCategories = ["自研", "OEM", "开发中"];
                  if (!validCategories.includes(item.category)) {
                      item.category = '自研'; // Default to '自研' if invalid
                  }

                  if (item.name && item.model && item.code && item.category && item.inventory) {
                      const result = await addProduct({
                          name: item.name,
                          model: item.model,
                          code: item.code,
                          category: item.category as any,
                          inventory: parseInt(item.inventory, 10) || 0,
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
                        description: `${successCount}个产品已成功导入。`,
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
                    <DropdownMenuItem onSelect={() => document.getElementById('import-input-product')?.click()}>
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
                 <input type="file" id="import-input-product" className="hidden" accept=".csv" onChange={handleImport} disabled={isSubmitting}/>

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
                  <TableHead>序号</TableHead>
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
                {paginatedProducts.map((product, index) => (
                  <TableRow key={product.id}>
                    <TableCell>{(currentPage - 1) * itemsPerPage + index + 1}</TableCell>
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
