"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ComposedChart } from 'recharts';
import { qualityIssueTrend, productionReworkData } from '@/lib/placeholder-data';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const issueChartConfig = {
  opened: {
    label: '开启',
    color: 'hsl(var(--chart-2))',
  },
  closed: {
    label: '关闭',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

const productionChartConfig = {
  produced: {
    label: '生产数量',
    color: 'hsl(var(--chart-1))',
  },
  reworked: {
    label: '返修数量',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

export default function DashboardCharts() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>质量问题趋势</CardTitle>
            <CardDescription>过去6个月开启 vs 关闭的问题。</CardDescription>
          </div>
          <Select defaultValue="6m">
            <SelectTrigger className="w-32">
              <SelectValue placeholder="选择时间段" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3m">过去3个月</SelectItem>
              <SelectItem value="6m">过去6个月</SelectItem>
              <SelectItem value="12m">过去12个月</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <ChartContainer config={issueChartConfig} className="h-64 w-full">
            <ComposedChart accessibilityLayer data={qualityIssueTrend}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <YAxis />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="opened" stackId="a" fill="var(--color-opened)" radius={[0, 0, 4, 4]} />
              <Bar dataKey="closed" stackId="a" fill="var(--color-closed)" radius={[4, 4, 0, 0]}/>
            </ComposedChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>生产与返修统计</CardTitle>
          <CardDescription>各主要产品的生产与返修数量。</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={productionChartConfig} className="h-64 w-full">
            <BarChart
              accessibilityLayer
              data={productionReworkData}
              layout="vertical"
              margin={{
                left: 10,
              }}
            >
              <CartesianGrid horizontal={false} />
              <YAxis
                dataKey="product"
                type="category"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
               <XAxis type="number" />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    formatter={(value, name, payload) => {
                      const item = payload.payload as (typeof productionReworkData)[number];
                      if (name === 'reworked' && item) {
                        const reworkRate = ((item.reworked / item.produced) * 100).toFixed(2);
                        return (
                          <div className="flex flex-col">
                            <span>{`生产: ${item.produced}`}</span>
                            <span>{`返修: ${item.reworked}`}</span>
                            <span className="mt-1 font-bold">{`返修率: ${reworkRate}%`}</span>
                          </div>
                        );
                      }
                       if (name === 'produced') {
                         return `生产: ${value}`
                       }
                      return `${name}: ${value}`;
                    }}
                  />
                }
              />
               <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="produced" fill="var(--color-produced)" radius={4} />
              <Bar dataKey="reworked" fill="var(--color-reworked)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
