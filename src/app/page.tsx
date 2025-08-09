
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
import { kpiData, recentIssues, announcements } from '@/lib/placeholder-data';
import { TrendingUp, TrendingDown, Minus, Filter, Megaphone, Edit, CheckCircle } from 'lucide-react';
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
import AnnouncementCarousel from '@/components/announcement-carousel';


function getTrendIcon(trend: 'up' | 'down' | 'stable') {
  if (trend === 'up') return <TrendingUp className="h-5 w-5 text-emerald-500" />;
  if (trend === 'down') return <TrendingDown className="h-5 w-5 text-red-500" />;
  return <Minus className="h-5 w-5 text-muted-foreground" />;
}

// For now, we'll assume the user role is hardcoded.
// In a real app, this would come from an auth context.
const userRole = '管理员';

export default async function DashboardPage() {

  const issues: QualityIssue[] = await getQualityIssues();
  const totalIssues = issues.length;
  const resolvedIssues = issues.filter(issue => issue.status === '已解决' || issue.status === '已关闭').length;
  
  const certifications: Certification[] = await getCertifications();
  const totalCerts = certifications.length;
  const completedCerts = certifications.filter(c => c.status === '已完成').length;

  const qualityIssueKpi = {
    title: '质量问题 (解决/总数)',
    value: `${resolvedIssues} / ${totalIssues}`,
    icon: CheckCircle,
    trend: kpiData.find(k => k.title.startsWith('质量问题'))!.trend,
  };
  
  const certificationKpi = {
    title: '送检认证 (完成/总数)',
    value: `${completedCerts} / ${totalCerts}`,
    icon: kpiData.find(k => k.title.startsWith('送检认证'))!.icon,
    trend: kpiData.find(k => k.title.startsWith('送检认证'))!.trend,
  };

  const otherKpis = kpiData.filter(k => !k.title.startsWith('质量问题') && !k.title.startsWith('送检认证'));
  const dynamicKpiData = [otherKpis[0], qualityIssueKpi, certificationKpi, ...otherKpis.slice(1)];


  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
           <div className="flex items-center gap-2">
             <Megaphone className="h-5 w-5 text-primary" />
             <CardTitle className="text-base">公告栏</CardTitle>
           </div>
           {userRole === '管理员' && (
             <Button variant="outline" size="sm">
               <Edit className="mr-2 h-4 w-4" />
               编辑公告
             </Button>
           )}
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

      <DashboardCharts />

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
              {recentIssues.map((issue) => (
                <TableRow key={issue.id}>
                  <TableCell>{issue.product}</TableCell>
                  <TableCell>{issue.projectName}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        issue.severity === '严重'
                          ? 'destructive'
                          : issue.severity === '高'
                          ? 'secondary'
                          : 'outline'
                      }
                    >
                      {issue.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>{issue.description}</TableCell>
                  <TableCell>{issue.openedDate}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
