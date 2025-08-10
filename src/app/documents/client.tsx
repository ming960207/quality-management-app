
'use client';

import { useState, useEffect, useTransition, useMemo } from 'react';
import { useRouter } from 'next/navigation';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  MoreHorizontal,
  PlusCircle,
  Search,
  File as FileIcon,
  Download,
  Trash2,
  FileDown,
  Upload,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { type Document, deleteDocument, addDocument } from './actions';
import { uploadFile } from '@/lib/firebase-client-utils';
import { exportToCsv, downloadSampleCsv } from '@/lib/csv-utils';


interface DocumentsClientProps {
  initialDocuments: Document[];
}

export default function DocumentsClient({
  initialDocuments,
}: DocumentsClientProps) {
  const [documents, setDocuments] = useState(initialDocuments);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    setDocuments(initialDocuments);
  }, [initialDocuments]);

  const handleOpenDeleteDialog = (doc: Document) => {
    setSelectedDoc(doc);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedDoc) return;
    const result = await deleteDocument(selectedDoc.id);
    if (result.success) {
      toast({
        title: '文档记录已删除',
        description: `文档 "${selectedDoc.name}" 的记录已被删除。`,
      });
      setIsDeleteDialogOpen(false);
      startTransition(() => router.refresh());
    } else {
      toast({
        title: '删除失败',
        description: result.error || '无法删除文档记录。',
        variant: 'destructive',
      });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const url = await uploadFile(file, 'general-documents');
      await addDocument({
        name: file.name,
        url: url,
        type: '通用文档',
        createdAt: new Date().toISOString(),
      });
      toast({
        title: '上传成功',
        description: `文件 "${file.name}" 已成功上传并添加到文档中心。`,
      });
      startTransition(() => router.refresh());
    } catch (error: any) {
      toast({
        title: '上传失败',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const filterDocuments = (docs: Document[], query: string, tab: string) => {
    const lowerCaseQuery = query.toLowerCase();
    return docs.filter(
      (doc) =>
        (tab === 'all' || doc.type === tab) &&
        (query === '' ||
        doc.name.toLowerCase().includes(lowerCaseQuery) ||
        doc.type.toLowerCase().includes(lowerCaseQuery))
    );
  };
  
  const filteredDocs = useMemo(() => filterDocuments(documents, searchQuery, activeTab), [documents, searchQuery, activeTab]);

  const paginatedDocs = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredDocs.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredDocs, currentPage, itemsPerPage]);

  const totalPages = useMemo(() => Math.ceil(filteredDocs.length / itemsPerPage), [filteredDocs, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTab, itemsPerPage]);

  const handleExport = () => {
    const dataToExport = filteredDocs.map(doc => ({
      '名称': doc.name,
      '类型': doc.type,
      'URL': doc.url,
      '创建日期': doc.createdAt,
    }));
    exportToCsv(dataToExport, 'documents.csv');
  };

  const allDocumentTypes = [...new Set(documents.map((d) => d.type))];

  const renderTable = (docs: Document[]) => (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>名称</TableHead>
              <TableHead>类型</TableHead>
              <TableHead>上传日期</TableHead>
              <TableHead>
                <span className="sr-only">操作</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {docs.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <FileIcon className="h-4 w-4 text-muted-foreground" />
                    <span>{doc.name}</span>
                  </div>
                </TableCell>
                <TableCell>{doc.type}</TableCell>
                <TableCell>{format(new Date(doc.createdAt), 'yyyy-MM-dd')}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">切换菜单</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <a href={doc.url} target="_blank" rel="noopener noreferrer">
                          <Download className="mr-2 h-4 w-4" />
                          下载
                        </a>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleOpenDeleteDialog(doc)}
                        className="text-destructive focus:text-destructive"
                      >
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
    </>
  );

  return (
    <>
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        productName={`文档记录 "${selectedDoc?.name || ''}"`}
      />
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>文档中心</CardTitle>
                <CardDescription>
                  管理所有产品相关的技术文档、标准和记录。
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="搜索文档..."
                    className="pl-8 sm:w-64"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                 <Button variant="outline" onClick={handleExport}>
                    <Download className="mr-2 h-4 w-4" />
                    导出
                 </Button>
                <Button asChild>
                   <label htmlFor="document-upload">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    新文档
                    <input
                        id="document-upload"
                        type="file"
                        className="sr-only"
                        onChange={handleFileUpload}
                      />
                   </label>
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">所有文档</TabsTrigger>
            {allDocumentTypes.map((type) => (
              <TabsTrigger key={type} value={type}>
                {type}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value={activeTab} className="mt-0">
            <Card>
              <CardContent className="pt-6">
                {renderTable(paginatedDocs)}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
