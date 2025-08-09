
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
import { MoreHorizontal, PlusCircle, Search, File } from 'lucide-react';
import { documents } from '@/lib/placeholder-data';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function DocumentsPage() {
  const processDocs = documents.filter((d) => d.type === '模板文档');
  const recordDocs = documents.filter((d) => d.type === '检验记录');
  const reportDocs = documents.filter((d) => d.type === '认证报告');

  const renderTable = (docs: typeof documents) => (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>名称</TableHead>
            <TableHead>类型</TableHead>
            <TableHead>版本</TableHead>
            <TableHead>状态</TableHead>
            <TableHead>最后修改</TableHead>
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
                  <File className="h-4 w-4 text-muted-foreground" />
                  <span>{doc.name}</span>
                </div>
              </TableCell>
              <TableCell>{doc.type}</TableCell>
              <TableCell>{doc.version}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    doc.status === '生效中'
                      ? 'default'
                      : doc.status === '已归档'
                      ? 'secondary'
                      : 'outline'
                  }
                  className={doc.status === '生效中' ? 'bg-green-600' : ''}
                >
                  {doc.status}
                </Badge>
              </TableCell>
              <TableCell>{doc.lastModified}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button aria-haspopup="true" size="icon" variant="ghost">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">切换菜单</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>查看</DropdownMenuItem>
                    <DropdownMenuItem>编辑</DropdownMenuItem>
                    <DropdownMenuItem>下载</DropdownMenuItem>
                    <DropdownMenuItem>创建副本</DropdownMenuItem>
                    <DropdownMenuItem>历史</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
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
                />
              </div>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                新文档
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>
      <Tabs defaultValue="process">
        <TabsList>
          <TabsTrigger value="process">模板文档</TabsTrigger>
          <TabsTrigger value="records">检验记录</TabsTrigger>
          <TabsTrigger value="reports">认证报告</TabsTrigger>
        </TabsList>
        <TabsContent value="process">
          <Card>
            <CardContent className="pt-6">{renderTable(processDocs)}</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="records">
          <Card>
            <CardContent className="pt-6">{renderTable(recordDocs)}</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="reports">
          <Card>
            <CardContent className="pt-6">{renderTable(reportDocs)}</CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
