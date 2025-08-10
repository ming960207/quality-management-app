
'use client';

import { useState, useEffect, useTransition, useMemo } from 'react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  MoreHorizontal,
  PlusCircle,
  Search,
  Edit,
  Trash2,
  FileDown,
  Upload,
  Download,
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
import type { QualityIssue, Rework } from './actions';
import type { Product } from '@/lib/placeholder-data';
import { useToast } from '@/hooks/use-toast';
import { QualityIssueForm, type QualityIssueFormValues } from './form';
import { DeleteConfirmationDialog } from '../products/delete-dialog';
import {
  addQualityIssue,
  updateQualityIssue,
  deleteQualityIssue,
} from './actions';
import { format } from 'date-fns';
import ReworkClient from './rework-client';
import { exportToCsv, downloadSampleCsv } from '@/lib/csv-utils';
import Papa, { type ParseResult } from 'papaparse';


interface QualityIssuesClientProps {
  initialIssues: QualityIssue[];
  initialReworks: Rework[];
  initialProducts: Product[];
}

export default function QualityIssuesClient({
  initialIssues,
  initialReworks,
  initialProducts,
}: QualityIssuesClientProps) {
  const [issues, setIssues] = useState(initialIssues);
  const [products, setProducts] = useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<QualityIssue | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [activeTab, setActiveTab] = useState('engineering');

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    setIssues(initialIssues);
  }, [initialIssues]);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  const handleOpenForm = (issue: QualityIssue | null = null) => {
    setSelectedIssue(issue);
    setIsFormOpen(true);
  };

  const handleOpenDeleteDialog = (issue: QualityIssue) => {
    setSelectedIssue(issue);
    setIsDeleteDialogOpen(true);
  };

  const handleFormSubmit = async (values: QualityIssueFormValues) => {
    setIsSubmitting(true);
    try {
      const result = selectedIssue
        ? await updateQualityIssue(selectedIssue.id, values)
        : await addQualityIssue(values);

      if (result.success) {
        toast({
          title: selectedIssue ? '问题已更新' : '问题已添加',
          description: `质量问题 "${values.description.substring(
            0,
            20
          )}..." 已成功保存。`,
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
    if (!selectedIssue) return;
    setIsSubmitting(true);
    try {
      const result = await deleteQualityIssue(selectedIssue.id);
      if (result.success) {
        toast({
          title: '问题已删除',
          description: `质量问题已被删除。`,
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
      setSelectedIssue(null);
    }
  };

  const filteredIssues = useMemo(() => {
    const lowerCaseQuery = searchQuery.toLowerCase();
    return issues.filter((issue) => {
      const product = products.find((p) => p.id === issue.productId);
      const matchesType = issue.type === activeTab;
      const matchesSearch =
        query === '' ||
        issue.projectName.toLowerCase().includes(lowerCaseQuery) ||
        issue.description.toLowerCase().includes(lowerCaseQuery) ||
        (product && product.name.toLowerCase().includes(lowerCaseQuery)) ||
        (product && product.model.toLowerCase().includes(lowerCaseQuery));
      return matchesType && matchesSearch;
    });
  }, [issues, products, searchQuery, activeTab]);

  const paginatedIssues = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredIssues.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredIssues, currentPage, itemsPerPage]);

  const totalPages = useMemo(() => Math.ceil(filteredIssues.length / itemsPerPage), [filteredIssues, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTab, itemsPerPage]);
  
  const handleExport = (type: 'engineering' | 'production') => {
    const data = type === 'engineering' ? filteredIssues : filteredIssues;
    const dataToExport = data.map(i => {
      const product = products.find(p => p.id === i.productId);
      return {
        '项目名称': i.projectName,
        '产品ID': i.productId,
        '产品名称': product?.name || 'N/A',
        '产品型号': product?.model || 'N/A',
        '类型': i.type,
        '描述': i.description,
        '优先级': i.priority,
        '负责人': i.assignedTo,
        '状态': i.status,
      };
    });
    exportToCsv(dataToExport, `${type}_quality_issues.csv`);
  };

  const handleDownloadSample = () => {
    const sampleData = [{
      projectName: 'Z-99升级项目',
      productId: '请替换为有效的产品ID',
      type: '工程',
      description: '最终测试期间歇性无响应',
      priority: '高',
      assignedTo: '张三',
      status: '待处理',
    }];
    downloadSampleCsv(sampleData, 'quality_issue_sample.csv');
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

          const validTypes = ['工程', '生产'];
          if (!validTypes.includes(item.type)) {
              item.type = '生产'; 
          }
          const validPriorities = ['高', '中', '低'];
          if (!validPriorities.includes(item.priority)) {
              item.priority = '中';
          }
          const validStatuses = ['待处理', '进行中', '已解决', '已关闭'];
          if (!validStatuses.includes(item.status)) {
              item.status = '待处理';
          }

          if (item.projectName && item.productId && item.type && item.description && item.priority && item.assignedTo) {
              const result = await addQualityIssue({
                projectName: item.projectName,
                productId: item.productId,
                type: item.type as any,
                description: item.description,
                priority: item.priority as any,
                assignedTo: item.assignedTo,
                status: item.status as any || '待处理',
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
                description: `${successCount}条质量问题已成功导入。`,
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

  const renderTable = (issuesToRender: QualityIssue[]) => (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>项目名称</TableHead>
              <TableHead>产品/型号</TableHead>
              <TableHead>描述</TableHead>
              <TableHead>优先级</TableHead>
              <TableHead>负责人</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建日期</TableHead>
              <TableHead>
                <span className="sr-only">操作</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {issuesToRender.map((issue) => {
              const product = products.find((p) => p.id === issue.productId);
              return (
                <TableRow key={issue.id}>
                  <TableCell className="font-medium">{issue.projectName}</TableCell>
                  <TableCell>
                    <div>{product?.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {product?.model}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {issue.description}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        issue.priority === '高'
                          ? 'destructive'
                          : issue.priority === '中'
                          ? 'secondary'
                          : 'outline'
                      }
                    >
                      {issue.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>{issue.assignedTo}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        issue.status === '已解决' || issue.status === '已关闭'
                          ? 'default'
                          : issue.status === '进行中'
                          ? 'secondary'
                          : 'outline'
                      }
                      className={
                        issue.status === '已解决' || issue.status === '已关闭'
                          ? 'bg-green-600'
                          : ''
                      }
                    >
                      {issue.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {format(new Date(issue.createdDate), 'yyyy-MM-dd')}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          aria-haspopup="true"
                          size="icon"
                          variant="ghost"
                          disabled={isPending}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">切换菜单</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleOpenForm(issue)}>
                          <Edit className="mr-2 h-4 w-4" />
                          编辑
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleOpenDeleteDialog(issue)}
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
    </>
  );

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
      <QualityIssueForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        issue={selectedIssue}
        products={products}
        isSubmitting={isSubmitting || isPending}
      />
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        productName={`质量问题 "${selectedIssue?.description.substring(
          0,
          20
        )}..."`}
      />
       <input type="file" id="import-input-qi" className="hidden" accept=".csv" onChange={handleImport} disabled={isSubmitting} />
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>质量问题台账</CardTitle>
                <CardDescription>
                  跟踪和管理所有工程和生产相关的质量问题。
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="搜索问题..."
                    className="pl-8 sm:w-64"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button onClick={() => handleOpenForm()}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    新问题
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Tabs defaultValue="engineering" value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="engineering">工程质量台账</TabsTrigger>
            <TabsTrigger value="production">生产质量台账</TabsTrigger>
            <TabsTrigger value="rework">返修产品统计</TabsTrigger>
          </TabsList>
          <TabsContent value="engineering">
            <Card>
              <CardHeader>
                 <div className="flex items-center justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline">
                          <FileDown className="mr-2 h-4 w-4" />
                          数据操作
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onSelect={() => document.getElementById('import-input-qi')?.click()}>
                          <Upload className="mr-2 h-4 w-4" />
                          导入
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={handleDownloadSample}>
                          <Download className="mr-2 h-4 w-4" />
                          下载模板
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => handleExport('engineering')}>
                          <Download className="mr-2 h-4 w-4" />
                          导出
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                {renderTable(paginatedIssues)}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="production">
            <Card>
             <CardHeader>
                <div className="flex items-center justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline">
                          <FileDown className="mr-2 h-4 w-4" />
                          数据操作
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onSelect={() => document.getElementById('import-input-qi')?.click()}>
                          <Upload className="mr-2 h-4 w-4" />
                          导入
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={handleDownloadSample}>
                          <Download className="mr-2 h-4 w-4" />
                          下载模板
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => handleExport('production')}>
                          <Download className="mr-2 h-4 w-4" />
                          导出
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                {renderTable(paginatedIssues)}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="rework">
            <ReworkClient initialReworks={initialReworks} initialProducts={products} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
