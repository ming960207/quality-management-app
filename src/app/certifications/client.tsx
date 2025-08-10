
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
import { format } from 'date-fns';
import { DeleteConfirmationDialog } from '../products/delete-dialog';
import { CertificationForm, type CertificationFormValues } from './form';
import type { Certification } from './actions';
import {
  addCertification,
  updateCertification,
  deleteCertification,
} from './actions';
import type { Product } from '@/lib/placeholder-data';
import { uploadFile } from '@/lib/firebase-client-utils';
import { exportToCsv, downloadSampleCsv } from '@/lib/csv-utils';
import Papa, { type ParseResult } from 'papaparse';


interface CertificationsClientProps {
  initialCertifications: Certification[];
  initialProducts: Product[];
}

export default function CertificationsClient({
  initialCertifications,
  initialProducts,
}: CertificationsClientProps) {
  const [certifications, setCertifications] = useState(initialCertifications);
  const [products, setProducts] = useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    setCertifications(initialCertifications);
  }, [initialCertifications]);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  const handleOpenForm = (cert: Certification | null = null) => {
    setSelectedCert(cert);
    setIsFormOpen(true);
  };

  const handleOpenDeleteDialog = (cert: Certification) => {
    setSelectedCert(cert);
    setIsDeleteDialogOpen(true);
  };

  const handleFormSubmit = async (values: CertificationFormValues) => {
    setIsSubmitting(true);
    try {
      let newAttachments: {name: string, url: string}[] = [];
      if (values.attachmentFiles && values.attachmentFiles.length > 0) {
        newAttachments = await Promise.all(
          Array.from(values.attachmentFiles).map(async (file: File) => {
            const url = await uploadFile(file, 'certification-attachments');
            return { name: file.name, url };
          })
        );
      }
      
      const existingAttachments = values.attachments || [];
      const finalAttachments = [...existingAttachments, ...newAttachments];

      const certDataForDb = {
        ...values,
        applicationDate: format(values.applicationDate, 'yyyy-MM-dd'),
        expectedCompletionDate: format(
          values.expectedCompletionDate,
          'yyyy-MM-dd'
        ),
        attachments: finalAttachments,
      };
      delete (certDataForDb as any).attachmentFiles;
      
      const result = selectedCert
        ? await updateCertification(selectedCert.id, { ...certDataForDb, attachments: newAttachments })
        : await addCertification(certDataForDb);

      if (result.success) {
        toast({
          title: selectedCert ? '认证已更新' : '认证已添加',
          description: `认证 "${values.certificationType}" 已成功保存。`,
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
    if (!selectedCert) return;
    setIsSubmitting(true);
    try {
      const result = await deleteCertification(selectedCert.id);
      if (result.success) {
        toast({
          title: '认证已删除',
          description: `认证 "${selectedCert.certificationType}" 已被删除。`,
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
      setSelectedCert(null);
    }
  };

  const filteredCerts = useMemo(() => certifications.filter((cert) => {
    const product = products.find((p) => p.id === cert.productId);
    const lowerCaseQuery = searchQuery.toLowerCase();
    return (
      searchQuery === '' ||
      cert.certificationType.toLowerCase().includes(lowerCaseQuery) ||
      cert.issuingBody.toLowerCase().includes(lowerCaseQuery) ||
      (product && product.name.toLowerCase().includes(lowerCaseQuery))
    );
  }), [certifications, products, searchQuery]);

  const paginatedCerts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredCerts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredCerts, currentPage, itemsPerPage]);

  const totalPages = useMemo(() => Math.ceil(filteredCerts.length / itemsPerPage), [filteredCerts, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, itemsPerPage]);
  
  const handleExport = () => {
    const dataToExport = filteredCerts.map(cert => {
        const product = products.find(p => p.id === cert.productId);
        return {
            '产品ID': cert.productId,
            '产品名称': product?.name || 'N/A',
            '产品型号': product?.model || 'N/A',
            '认证类型': cert.certificationType,
            '发证机构': cert.issuingBody,
            '状态': cert.status,
            '申请日期': cert.applicationDate,
            '预计完成日期': cert.expectedCompletionDate,
        };
    });
    exportToCsv(dataToExport, 'certifications.csv');
  };

  const handleDownloadSample = () => {
      const sampleData = [{
          productId: '请替换为有效的产品ID',
          certificationType: 'CE认证',
          issuingBody: 'TÜV Rheinland',
          status: '进行中',
          applicationDate: '2024-05-10',
          expectedCompletionDate: '2024-08-10',
      }];
      downloadSampleCsv(sampleData, 'certifications_sample.csv');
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

              const validStatus = ['待提交', '进行中', '已完成'];
              if (!validStatus.includes(item.status)) {
                  item.status = '待提交'; // Set to default
              }

              if(item.productId && item.certificationType && item.issuingBody && item.status && item.applicationDate && item.expectedCompletionDate) {
                  const result = await addCertification({
                      productId: item.productId,
                      certificationType: item.certificationType,
                      issuingBody: item.issuingBody,
                      status: item.status as any,
                      applicationDate: item.applicationDate,
                      expectedCompletionDate: item.expectedCompletionDate,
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
            } catch (err: any) {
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
                    description: `${successCount}条认证记录已成功导入。`,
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
      <CertificationForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        certification={selectedCert}
        products={products}
        isSubmitting={isSubmitting || isPending}
      />
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        productName={`认证 "${selectedCert?.certificationType || ''}"`}
      />
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>送检认证进度台账</CardTitle>
              <CardDescription>跟踪和管理所有产品的送检认证进度。</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="搜索认证..."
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
                    <DropdownMenuItem onSelect={() => document.getElementById('import-input-cert')?.click()}>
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
                 <input type="file" id="import-input-cert" className="hidden" accept=".csv" onChange={handleImport} disabled={isSubmitting} />

              <Button onClick={() => handleOpenForm()}>
                <PlusCircle className="mr-2 h-4 w-4" />
                新认证申请
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>产品名称/型号</TableHead>
                  <TableHead>认证类型</TableHead>
                  <TableHead>发证机构</TableHead>
                  <TableHead>附件</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>申请日期</TableHead>
                  <TableHead>预计完成</TableHead>
                  <TableHead>
                    <span className="sr-only">操作</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedCerts.map((cert) => {
                  const product = products.find((p) => p.id === cert.productId);
                  return (
                    <TableRow key={cert.id}>
                      <TableCell>
                        <div className="font-medium">{product?.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {product?.model}
                        </div>
                      </TableCell>
                      <TableCell>{cert.certificationType}</TableCell>
                      <TableCell>{cert.issuingBody}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={!cert.attachments || cert.attachments.length === 0}
                            >
                              <Link2 className="mr-2 h-4 w-4" />
                              查看 ({cert.attachments?.length || 0})
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            {cert.attachments?.map((att, index) => (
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
                            cert.status === '已完成'
                              ? 'default'
                              : cert.status === '进行中'
                              ? 'secondary'
                              : 'outline'
                          }
                          className={cert.status === '已完成' ? 'bg-green-600' : ''}
                        >
                          {cert.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{format(new Date(cert.applicationDate), 'yyyy-MM-dd')}</TableCell>
                      <TableCell>{format(new Date(cert.expectedCompletionDate), 'yyyy-MM-dd')}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">切换菜单</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleOpenForm(cert)}>
                              <Edit className="mr-2 h-4 w-4" />
                              编辑
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleOpenDeleteDialog(cert)}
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
