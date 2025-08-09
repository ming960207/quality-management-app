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
import { kpiData, recentIssues } from '@/lib/placeholder-data';
import { TrendingUp, TrendingDown, Minus, Filter } from 'lucide-react';
import DashboardCharts from '@/components/dashboard-charts';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

function getTrendIcon(trend: 'up' | 'down' | 'stable') {
  if (trend === 'up') return <TrendingUp className="h-5 w-5 text-emerald-500" />;
  if (trend === 'down') return <TrendingDown className="h-5 w-5 text-red-500" />;
  return <Minus className="h-5 w-5 text-muted-foreground" />;
}

export default function DashboardPage() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">仪表盘</h1>
          <p className="text-muted-foreground">
            以下是您工作区的关键指标和活动概览。
          </p>
        </div>
        <div className="flex items-center gap-2">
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
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {kpiData.map((kpi) => (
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
                <TableHead>问题ID</TableHead>
                <TableHead>产品</TableHead>
                <TableHead>严重性</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>开启日期</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentIssues.map((issue) => (
                <TableRow key={issue.id}>
                  <TableCell className="font-medium">{issue.id}</TableCell>
                  <TableCell>{issue.product}</TableCell>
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
                  <TableCell>{issue.status}</TableCell>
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
