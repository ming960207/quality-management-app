
'use client';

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
import { kpiData } from '@/lib/placeholder-data';
import { TrendingUp, TrendingDown, Minus, Filter, Megaphone, CheckCircle, ListTodo, Lightbulb, Download, Loader2 } from 'lucide-react';
import DashboardCharts from '@/components/dashboard-charts';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getQualityIssues } from './quality-issues/actions';
import type { QualityIssue } from './quality-issues/actions';
import { getCertifications } from './certifications/actions';
import type { Certification } from './certifications/actions';
import { getWorkOrders } from './work-orders/actions';
import type { WorkOrder } from './work-orders/actions';
import { getSolutions } from './solutions/actions';
import type { Solution } from './solutions/actions';
import AnnouncementCarousel from '@/components/announcement-carousel';
import { getProducts } from './products/actions';
import type { Product } from '@/lib/placeholder-data';
import { getProductionPlans } from './production-plan/actions';
import { format } from 'date-fns';
import { useState, useEffect, useMemo } from 'react';
import { generateReportFlow } from '@/ai/flows/report';
import { useToast } from '@/hooks/use-toast';
import { getAnnouncements, type Announcement } from '@/app/announcements/actions';


function getTrendIcon(trend: 'up' | 'down' | 'stable') {
  if (trend === 'up') return <TrendingUp className="h-5 w-5 text-emerald-500" />;
  if (trend === 'down') return <TrendingDown className="h-5 w-5 text-red-500" />;
  return <Minus className="h-5 w-5 text-muted-foreground" />;
}

const userRole = '管理员';

export default function DashboardPage() {
  const [issues, setIssues] = useState<QualityIssue[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productionPlans, setProductionPlans] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isGeneratingReport, setIsGeneratingReport] = useState<false | 'weekly' | 'monthly'>(false);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchData() {
      try {
        /*
        const [
          issuesData,
          certsData,
          ordersData,
          solutionsData,
          productsData,
          plansData,
          announcementsData,
        ] = await Promise.all([
          getQualityIssues(),
          getCertifications(),
          getWorkOrders(),
          getSolutions(),
          getProducts(),
          getProductionPlans(),
          getAnnouncements(),
        ]);
        setIssues(issuesData);
        setCertifications(certsData);
        setWorkOrders(ordersData);
        setSolutions(solutionsData);
        setProducts(productsData);
        setProductionPlans(plansData);
        setAnnouncements(announcementsData);
        */
      } catch (error) {
          console.error("Failed to fetch dashboard data:", error);
          toast({
            title: "数据加载失败",
            description: "无法连接到数据库，请检查后台配置。",
            variant: "destructive",
          });
      }
    }
    // fetchData();
  }, [toast]);

  const dynamicKpiData = useMemo(() => {
    const totalIssues = issues.length;
    const resolvedIssues = issues.filter(issue => issue.status === '已解决' || issue.status === '已关闭').length;
    
    const totalCerts = certifications.length;
    const completedCerts = certifications.filter(c => c.status === '已完成').length;

    const totalWorkOrders = workOrders.length;
    const completedWorkOrders = workOrders.filter(o => o.status === '已完成').length;

    const totalSolutions = solutions.length;
    const providedSolutions = solutions.filter(s => s.status === '已关闭').length;
    
    const findTrend = (title: string) => kpiData.find(k => k.title.startsWith(title))!.trend;

    return [
      { title: '任务工单 (完成/总数)', value: `${completedWorkOrders} / ${totalWorkOrders}`, icon: ListTodo, trend: findTrend('任务工单') },
      { title: '质量问题 (解决/总数)', value: `${resolvedIssues} / ${totalIssues}`, icon: CheckCircle, trend: findTrend('质量问题') },
      { title: '送检认证 (完成/总数)', value: `${completedCerts} / ${totalCerts}`, icon: kpiData.find(k => k.title.startsWith('送检认证'))!.icon, trend: findTrend('送检认证') },
      { title: '解决方案 (关闭/总数)', value: `${providedSolutions} / ${totalSolutions}`, icon: Lightbulb, trend: findTrend('解决方案') }
    ];
  }, [issues, certifications, workOrders, solutions]);

  const handleGenerateReport = async (period: 'weekly' | 'monthly') => {
      setIsGeneratingReport(period);
      toast({
          title: '正在生成报告...',
          description: `请稍候，${period === 'weekly' ? '周报' : '月报'}正在后台生成中。`,
      });
      try {
          const reportContent = await generateReportFlow({ period });
          
          const blob = new Blob([reportContent], { type: 'text/markdown;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          const fileName = `${period === 'weekly' ? '周报' : '月报'}-${format(new Date(), 'yyyy-MM-dd')}.md`;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);

          toast({
              title: '报告已生成',
              description: `${fileName} 已开始下载。`,
          });
      } catch (error: any) {
          toast({
              title: '报告生成失败',
              description: error.message || '无法生成报告，请稍后再试。',
              variant: 'destructive',
          });
      } finally {
          setIsGeneratingReport(false);
      }
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
           <div className="flex items-center gap-2">
             <Megaphone className="h-5 w-5 text-primary" />
             <CardTitle className="text-base">公告栏</CardTitle>
           </div>
           <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => handleGenerateReport('weekly')} disabled={!!isGeneratingReport}>
              {isGeneratingReport === 'weekly' ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              {isGeneratingReport === 'weekly' ? '正在导出...' : '导出周报'}
             </Button>
             <Button variant="outline" size="sm" onClick={() => handleGenerateReport('monthly')} disabled={!!isGeneratingReport}>
              {isGeneratingReport === 'monthly' ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Download className="mr-2 h-4 w-4" />
                )}
               {isGeneratingReport === 'monthly' ? '正在导出...' : '导出月报'}
             </Button>
           </div>
        </CardHeader>
        <CardContent className="pt-0">
          <AnnouncementCarousel announcements={announcements} />
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              <span>时间范围: 本月</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>本周</DropdownMenuItem>
            <DropdownMenuItem>本月</DropdownMenuItem>
            <DropdownMenuItem>本季度</DropdownMenuItem>
            <DropdownMenuItem>本年</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {dynamicKpiData.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                {getTrendIcon(kpi.trend.direction)}
                <span>{kpi.trend.label}</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <DashboardCharts issues={issues} plans={productionPlans} products={products} />

      <Card>
        <CardHeader>
          <CardTitle>近期质量问题</CardTitle>
          <CardDescription>最近开启的质量问题列表。</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>产品</TableHead>
                <TableHead>项目名称</TableHead>
                <TableHead>严重性</TableHead>
                <TableHead>问题描述</TableHead>
                <TableHead>开启日期</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {issues.slice(0, 5).map((issue) => {
                const product = products.find(p => p.id === issue.productId);
                return (
                  <TableRow key={issue.id}>
                    <TableCell>{product?.name || 'N/A'}</TableCell>
                    <TableCell>{issue.projectName}</TableCell>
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
                    <TableCell>{issue.description}</TableCell>
                    <TableCell>{format(new Date(issue.createdDate), 'yyyy-MM-dd')}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
