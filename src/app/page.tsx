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
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart } from 'recharts';
import {
  kpiData,
  yieldTrend,
  ppmTrend,
  recentIssues,
} from '@/lib/placeholder-data';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { ChartConfig } from '@/components/ui/chart';

const yieldChartConfig = {
  yield: {
    label: 'Yield',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

const ppmChartConfig = {
  ppm: {
    label: 'PPM',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

function getTrendIcon(trend: 'up' | 'down' | 'stable') {
  if (trend === 'up') return <TrendingUp className="h-5 w-5 text-emerald-500" />;
  if (trend === 'down') return <TrendingDown className="h-5 w-5 text-red-500" />;
  return <Minus className="h-5 w-5 text-muted-foreground" />;
}

export default function DashboardPage() {
  return (
    <div className="grid gap-6">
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>First Pass Yield (FPY) Trend</CardTitle>
            <CardDescription>Monthly yield rate over the last 6 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={yieldChartConfig} className="h-64 w-full">
              <BarChart accessibilityLayer data={yieldTrend}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis domain={[90, 100]} unit="%" />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="yield" fill="var(--color-yield)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>PPM (Parts Per Million) Trend</CardTitle>
            <CardDescription>Defective parts trend over the last 6 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={ppmChartConfig} className="h-64 w-full">
              <LineChart
                accessibilityLayer
                data={ppmTrend}
                margin={{
                  left: 12,
                  right: 12,
                }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                 <YAxis />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="line" />}
                />
                <Line
                  dataKey="ppm"
                  type="monotone"
                  stroke="var(--color-ppm)"
                  strokeWidth={2}
                  dot={true}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Quality Issues</CardTitle>
          <CardDescription>A list of recently opened quality issues.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Issue ID</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Opened</TableHead>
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
                        issue.severity === 'Critical'
                          ? 'destructive'
                          : issue.severity === 'High'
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
