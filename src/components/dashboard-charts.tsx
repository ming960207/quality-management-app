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
  type ChartConfig
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart } from 'recharts';
import { yieldTrend, ppmTrend } from '@/lib/placeholder-data';

const yieldChartConfig = {
  yield: {
    label: '产出率',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

const ppmChartConfig = {
  ppm: {
    label: 'PPM',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

export default function DashboardCharts() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>首次通过率 (FPY) 趋势</CardTitle>
          <CardDescription>过去6个月的月度产出率。</CardDescription>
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
          <CardTitle>PPM (百万分率) 趋势</CardTitle>
          <CardDescription>过去6个月次品率趋势。</CardDescription>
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
  );
}
