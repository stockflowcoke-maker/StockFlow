
"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Label, Pie, PieChart, Sector } from "recharts"
import { PieSectorDataItem } from "recharts/types/polar/Pie"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const chartData = [
  { type: "completed", value: 415, fill: "var(--color-completed)" },
  { type: "inProgress", value: 32, fill: "var(--color-inProgress)" },
  { type: "returns", value: 11, fill: "var(--color-returns)" },
  { type: "overdue", value: 2, fill: "var(--color-overdue)" },
]

const chartConfig = {
  completed: {
    label: "Completed",
    color: "hsl(var(--chart-1))",
  },
  inProgress: {
    label: "In Progress",
    color: "hsl(var(--chart-2))",
  },
  returns: {
    label: "Returns",
    color: "hsl(var(--chart-3))",
  },
  overdue: {
    label: "Overdue Shipping",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig

export function SalesOrdersChart() {
  const totalValue = React.useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.value, 0)
  }, [])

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
                                Orders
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
