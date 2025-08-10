
'use client';

import { useState, useEffect, useTransition, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  MoreHorizontal,
  PlusCircle,
  Search,
  Edit,
  Trash2,
  Link2,
  Download,
  FileDown,
  Upload,
  Loader2,
  ChevronLeft,
  ChevronRight,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { DeleteConfirmationDialog } from '../products/delete-dialog';
import { ReworkForm, type ReworkFormValues } from './rework-form';
import type { Rework } from './actions';
import {
  addRework,
  updateRework,
  deleteRework,
} from './actions';
import type { Product } from '@/lib/placeholder-data';
import { uploadFile } from '@/lib/firebase-client-utils';
import { exportToCsv, downloadSampleCsv } from '@/lib/csv-utils';
import Papa, { type ParseResult } from 'papaparse';


interface ReworkClientProps {
  initialReworks: Rework[];
  initialProducts: Product[];
}

export default function ReworkClient({
  initialReworks,
  initialProducts,
}: ReworkClientProps) {
  const [reworks, setReworks] = useState(initialReworks);
  const [products, setProducts] = useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedRework, setSelectedRework] = useState<Rework | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    setReworks(initialReworks);
  }, [initialReworks]);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  const handleOpenForm = (rework: Rework | null = null) => {
    setSelectedRework(rework);
    setIsFormOpen(true);
  };

  const handleOpenDeleteDialog = (rework: Rework) => {
    setSelectedRework(rework);
    setIsDeleteDialogOpen(true);
  };

  const handleFormSubmit = async (values: ReworkFormValues) => {
    setIsSubmitting(true);
    try {
      let newAttachments: { name: string; url: string }[] = [];
      if (values.attachmentFiles && values.attachmentFiles.length > 0) {
        newAttachments = await Promise.all(
          Array.from(values.attachmentFiles).map(async (file: File) => {
            const url = await uploadFile(file, 'rework-attachments');
            return { name: file.name, url };
          })
        );
      }
      
      const existingAttachments = values.attachments || [];
      const finalAttachments = [...existingAttachments, ...newAttachments];

      const reworkDataForDb = {
        ...values,
        reworkDate: format(values.reworkDate, 'yyyy-MM-dd'),
        attachments: finalAttachments,
      };
      delete (reworkDataForDb as any).attachmentFiles;

      const result = selectedRework
        ? await updateRework(selectedRework.id, { ...reworkDataForDb, attachments: newAttachments })
        : await addRework(reworkDataForDb);


      if (result.success) {
        toast({
          title: selectedRework ? '返修记录已更新' : '返修记录已添加',
          description: `项目 "${values.projectName}" 的记录已成功保存。`,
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
    if (!selectedRework) return;
    setIsSubmitting(true);
    try {
      const result = await deleteRework(selectedRework.id);
      if (result.success) {
        toast({
          title: '记录已删除',
          description: `项目 "${selectedRework.projectName}" 的返修记录已被删除。`,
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
      setSelectedRework(null);
    }
  };

  const filteredReworks = useMemo(() => reworks.filter((rework) => {
    const product = products.find((p) => p.id === rework.productId);
    const lowerCaseQuery = searchQuery.toLowerCase();
    return (
      searchQuery === '' ||
      rework.projectName.toLowerCase().includes(lowerCaseQuery) ||
      (product && product.name.toLowerCase().includes(lowerCaseQuery))
    );
  }), [reworks, products, searchQuery]);

  const paginatedReworks = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredReworks.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredReworks, currentPage, itemsPerPage]);

  const totalPages = useMemo(() => Math.ceil(filteredReworks.length / itemsPerPage), [filteredReworks, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, itemsPerPage]);
  
  const handleExport = () => {
    const dataToExport = filteredReworks.map(r => {
      const product = products.find(p => p.id === r.productId);
      return {
        '项目名称': r.projectName,
        '产品ID': r.productId,
        '数量': r.quantity,
        '返修日期': r.reworkDate,
      };
    });
    exportToCsv(dataToExport, 'reworks.csv');
  };

  const handleDownloadSample = () => {
    const sampleData = [{
      projectName: 'Z-99返修项目',
      productId: '请替换为有效的产品ID',
      quantity: 5,
      reworkDate: '2024-07-20',
    }];
    downloadSampleCsv(sampleData, 'reworks_sample.csv');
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

        const item = results.data;
        
        if (Object.values(item).every(val => val === '' || val === null)) {
            parser.resume();
            return;
        }

        try {
            if (item.projectName && item.productId && item.quantity && item.reworkDate) {
                const result = await addRework({
                  projectName: item.projectName,
                  productId: item.productId,
                  quantity: parseInt(item.quantity, 10),
                  reworkDate: item.reworkDate,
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
                title: '导入成功',
                description: `${successCount}条返修记录已成功导入。`,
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
      <ReworkForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        rework={selectedRework}
        products={products}
        isSubmitting={isSubmitting || isPending}
      />
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        productName={`返修记录 "${selectedRework?.projectName || ''}"`}
      />
      <input type="file" id="import-input-rework" className="hidden" accept=".csv" onChange={handleImport} disabled={isSubmitting} />
      <Card>
        <CardHeader>
             <div className="flex items-center justify-end gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <FileDown className="mr-2 h-4 w-4" />
                      数据操作
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => document.getElementById('import-input-rework')?.click()}>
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
                <Button onClick={() => handleOpenForm()}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  新返修记录
                </Button>
            </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>项目名称</TableHead>
                  <TableHead>返修产品/型号</TableHead>
                  <TableHead>数量</TableHead>
                  <TableHead>附件</TableHead>
                  <TableHead>返修日期</TableHead>
                  <TableHead>
                    <span className="sr-only">操作</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedReworks.map((rework) => {
                  const product = products.find((p) => p.id === rework.productId);
                  return (
                    <TableRow key={rework.id}>
                      <TableCell className="font-medium">{rework.projectName}</TableCell>
                       <TableCell>
                        <div className="font-medium">{product?.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {product?.model}
                        </div>
                      </TableCell>
                      <TableCell>{rework.quantity}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={!rework.attachments || rework.attachments.length === 0}
                            >
                              <Link2 className="mr-2 h-4 w-4" />
                              查看 ({rework.attachments?.length || 0})
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            {rework.attachments?.map((att, index) => (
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
                      <TableCell>{format(new Date(rework.reworkDate), 'yyyy-MM-dd')}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">切换菜单</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleOpenForm(rework)}>
                              <Edit className="mr-2 h-4 w-4" />
                              编辑
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleOpenDeleteDialog(rework)}
                              className="text-destructive focus:text-destructive"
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
