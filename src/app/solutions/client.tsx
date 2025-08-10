
'use client';

import { useState, useTransition, useMemo } from 'react';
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
import { DeleteConfirmationDialog } from '../products/delete-dialog';
import { SolutionForm, type SolutionFormValues } from './form';
import type { Solution } from './actions';
import {
  addSolution,
  updateSolution,
  deleteSolution,
} from './actions';
import type { Product } from '@/lib/placeholder-data';
import { uploadFile } from '@/lib/firebase-client-utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { exportToCsv, downloadSampleCsv } from '@/lib/csv-utils';
import Papa, { type ParseResult } from 'papaparse';


interface SolutionsClientProps {
  initialSolutions: Solution[];
  initialProducts: Product[];
}

export default function SolutionsClient({
  initialSolutions,
  initialProducts,
}: SolutionsClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSolution, setSelectedSolution] = useState<Solution | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { toast } = useToast();
  const router = useRouter();

  const handleOpenForm = (solution: Solution | null = null) => {
    setSelectedSolution(solution);
    setIsFormOpen(true);
  };

  const handleOpenDeleteDialog = (solution: Solution) => {
    setSelectedSolution(solution);
    setIsDeleteDialogOpen(true);
  };

  const handleFormSubmit = async (values: SolutionFormValues) => {
    setIsSubmitting(true);
    try {
      let newAttachments: { name: string; url: string }[] = [];
      if (values.attachmentFiles && values.attachmentFiles.length > 0) {
        newAttachments = await Promise.all(
          Array.from(values.attachmentFiles).map(async (file: File) => {
            const url = await uploadFile(file, 'solution-attachments');
            return { name: file.name, url };
          })
        );
      }
      
      const solutionDataForDb = { ...values, attachments: newAttachments };
      delete (solutionDataForDb as any).attachmentFiles;

      const result = selectedSolution
        ? await updateSolution(selectedSolution.id, solutionDataForDb)
        : await addSolution({ ...solutionDataForDb, attachments: [...(values.attachments || []), ...newAttachments]});

      if (result.success) {
        toast({
          title: selectedSolution ? '解决方案已更新' : '解决方案已添加',
          description: `项目 "${values.projectName}" 的解决方案已成功保存。`,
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
    if (!selectedSolution) return;
    setIsSubmitting(true);
    try {
      const result = await deleteSolution(selectedSolution.id);
      if (result.success) {
        toast({
          title: '解决方案已删除',
          description: `项目 "${selectedSolution.projectName}" 的解决方案已被删除。`,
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
      setSelectedSolution(null);
    }
  };

  const filteredSolutions = useMemo(() => initialSolutions.filter((solution) => {
    const product = initialProducts.find((p) => p.id === solution.productId);
    const lowerCaseQuery = searchQuery.toLowerCase();
    return (
      searchQuery === '' ||
      solution.projectName.toLowerCase().includes(lowerCaseQuery) ||
      (product && product.name.toLowerCase().includes(lowerCaseQuery))
    );
  }), [initialSolutions, initialProducts, searchQuery]);
  
  const paginatedSolutions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredSolutions.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredSolutions, currentPage, itemsPerPage]);

  const totalPages = useMemo(() => Math.ceil(filteredSolutions.length / itemsPerPage), [filteredSolutions, itemsPerPage]);

  useMemo(() => {
    setCurrentPage(1);
  }, [searchQuery, itemsPerPage]);

  const handleExport = () => {
    const dataToExport = filteredSolutions.map(s => {
      const product = initialProducts.find(p => p.id === s.productId);
      return {
        '项目名称': s.projectName,
        '产品ID': s.productId,
        '产品名称': product?.name || 'N/A',
        '产品型号': product?.model || 'N/A',
        '解决方案备注': s.notes,
        '更换配件清单': s.replacementParts,
        '状态': s.status,
      };
    });
    exportToCsv(dataToExport, 'solutions.csv');
  };

  const handleDownloadSample = () => {
    const sampleData = [{
      projectName: 'Z-99升级项目',
      productId: '请替换为有效的产品ID',
      status: '分析中',
      replacementParts: 'C23电容 (10uF)',
      notes: '回流焊后元件C23反复出现错位问题。',
    }];
    downloadSampleCsv(sampleData, 'solutions_sample.csv');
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
          
          const validStatuses = ['分析中', '已关闭', '待定'];
          if (!validStatuses.includes(item.status)) {
              item.status = '分析中';
          }

          if (item.projectName && item.productId && item.status) {
              const result = await addSolution({
                projectName: item.projectName,
                productId: item.productId,
                status: item.status as any,
                replacementParts: item.replacementParts || '',
                notes: item.notes || '',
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
                description: `${successCount}条解决方案已成功导入。`,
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
      <SolutionForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        solution={selectedSolution}
        products={initialProducts}
        isSubmitting={isSubmitting || isPending}
      />
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        productName={`解决方案 "${selectedSolution?.projectName || ''}"`}
      />
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>解决方案台账</CardTitle>
              <CardDescription>
                记录和管理所有问题的解决方案、更换配件和相关文档。
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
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
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <FileDown className="mr-2 h-4 w-4" />
                      数据操作
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => document.getElementById('import-input-solution')?.click()}>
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
                 <input type="file" id="import-input-solution" className="hidden" accept=".csv" onChange={handleImport} disabled={isSubmitting} />
              <Button onClick={() => handleOpenForm()}>
                <PlusCircle className="mr-2 h-4 w-4" />
                新方案
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>项目名称</TableHead>
                  <TableHead>关联产品</TableHead>
                  <TableHead>解决方案备注</TableHead>
                  <TableHead>更换配件清单</TableHead>
                  <TableHead>附件</TableHead>
                  <TableHead>提供情况</TableHead>
                  <TableHead>
                    <span className="sr-only">操作</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedSolutions.map((solution) => {
                  const product = initialProducts.find((p) => p.id === solution.productId);
                  return (
                    <TableRow key={solution.id}>
                      <TableCell className="font-medium">{solution.projectName}</TableCell>
                      <TableCell>
                        <div>{product?.name}</div>
                        <div className="text-sm text-muted-foreground">{product?.model}</div>
                      </TableCell>
                       <TableCell>
                        {solution.notes && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger className="cursor-default">
                                <span className="max-w-[200px] truncate block">{solution.notes}</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-sm">{solution.notes}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </TableCell>
                      <TableCell>
                        {solution.replacementParts && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger className="cursor-default">
                                <span className="max-w-[200px] truncate block">{solution.replacementParts}</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-sm">{solution.replacementParts}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={!solution.attachments || solution.attachments.length === 0}
                            >
                              <Link2 className="mr-2 h-4 w-4" />
                              查看 ({solution.attachments?.length || 0})
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            {solution.attachments?.map((att, index) => (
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
                      <TableCell>
                        <Badge
                          variant={
                            solution.status === '已关闭'
                              ? 'default'
                              : 'secondary'
                          }
                          className={solution.status === '已关闭' ? 'bg-green-600' : ''}
                        >
                          {solution.status}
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
                            <DropdownMenuItem onClick={() => handleOpenForm(solution)}>
                              <Edit className="mr-2 h-4 w-4" />
                              编辑
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleOpenDeleteDialog(solution)}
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
