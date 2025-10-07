
"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Label, Pie, PieChart, Sector } from "recharts"
import { PieSectorDataItem } from "recharts/types/polar/Pie"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "../ui/skeleton"

type InventoryStatusChartProps = {
    inStock: number;
    lowStock: number;
    outOfStock: number;
    loading: boolean;
}

const chartConfig = {
  inStock: {
    label: "In Stock",
    color: "hsl(var(--chart-1))",
  },
  lowStock: {
    label: "Low Stock",
    color: "hsl(var(--chart-3))",
  },
  outOfStock: {
    label: "Out of Stock",
    color: "hsl(var(--chart-2))",
  },
  deadStock: {
    label: "Dead Stock",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig

export function InventoryStatusChart({ inStock, lowStock, outOfStock, loading }: InventoryStatusChartProps) {
  const chartData = [
    { type: "inStock", value: inStock, fill: "var(--color-inStock)" },
    { type: "lowStock", value: lowStock, fill: "var(--color-lowStock)" },
    { type: "outOfStock", value: outOfStock, fill: "var(--color-outOfStock)" },
    { type: "deadStock", value: 2, fill: "var(--color-deadStock)" },
  ];
  const totalValue = React.useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.value, 0)
  }, [chartData])

  if (loading) {
    return (
        <div className="flex items-center">
            <Skeleton className="h-48 w-48 rounded-full" />
            <div className="ml-6 space-y-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-20" />
            </div>
        </div>
    )
  }

  return (
    <div className="flex items-center gap-6">
        <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square h-48"
        >
            <PieChart>
            <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
            />
            <Pie
                data={chartData}
                dataKey="value"
                nameKey="type"
                innerRadius={60}
                strokeWidth={5}
                activeIndex={0}
                activeShape={({ outerRadius = 0, ...props }: PieSectorDataItem) => (
                    <g>
                        <Sector {...props} outerRadius={outerRadius + 5} />
                        <Sector {...props} outerRadius={outerRadius + 15} innerRadius={outerRadius + 7} />
                    </g>
                )}
            >
                <Label
                    content={({ viewBox }) => {
                        if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                            <text
                                x={viewBox.cx}
                                y={viewBox.cy}
                                textAnchor="middle"
                                dominantBaseline="middle"
                            >
                            <tspan
                                x={viewBox.cx}
                                y={viewBox.cy}
                                className="fill-foreground text-3xl font-bold"
                            >
                                {totalValue.toLocaleString()}
                            </tspan>
                            <tspan
                                x={viewBox.cx}
                                y={(viewBox.cy || 0) + 24}
                                className="fill-muted-foreground"
                            >
                                Products
                            </tspan>
                            </text>
                        )
                        }
                    }}
                />
            </Pie>
            </PieChart>
        </ChartContainer>
        <div className="flex-1 text-sm text-muted-foreground space-y-2">
            {chartData.map(item => (
                <div key={item.type} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.fill.startsWith('var') ? `hsl(var(--${item.type}))` : item.fill }} />
                        {chartConfig[item.type as keyof typeof chartConfig].label}
                    </div>
                    <span className="font-medium text-foreground">{item.value}</span>
                </div>
            ))}
        </div>
    </div>
  )
}
