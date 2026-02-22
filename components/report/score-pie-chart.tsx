"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"
import type { ScoreBreakdown } from "@/lib/report-data"

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ payload: { parameter: string; score: number; maxScore: number; pct: number; color: string } }>
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.[0]) return null
  const data = payload[0].payload
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
      <p className="text-sm font-semibold text-foreground">{data.parameter}</p>
      <p className="text-xs text-muted-foreground">
        Score: <span className="font-bold text-foreground">{data.score}</span>/{data.maxScore}
      </p>
      <p className="text-xs font-semibold" style={{ color: data.color }}>
        {data.pct}% of total
      </p>
    </div>
  )
}

interface LabelProps {
  cx: number
  cy: number
  midAngle: number
  innerRadius: number
  outerRadius: number
  percent: number
  fill: string
}

const RADIAN = Math.PI / 180

function renderCustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent, fill }: LabelProps) {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  const pct = (percent * 100).toFixed(0)

  if (percent < 0.06) return null

  return (
    <text
      x={x}
      y={y}
      fill="#fff"
      textAnchor="middle"
      dominantBaseline="central"
      className="pointer-events-none text-[10px] font-bold drop-shadow-sm sm:text-xs"
    >
      {pct}%
    </text>
  )
}

export function ScorePieChart({ breakdown }: { breakdown: ScoreBreakdown[] }) {
  const totalScore = breakdown.reduce((sum, item) => sum + item.score, 0)

  const chartData = breakdown.map((item) => ({
    ...item,
    name: item.parameter,
    value: item.score,
    pct: Math.round((item.score / totalScore) * 100),
  }))

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm overflow-hidden sm:p-6">
      <h3 className="mb-1 text-base font-bold text-foreground sm:mb-2 sm:text-lg">Score Breakdown</h3>
      <p className="mb-3 text-xs text-muted-foreground sm:mb-4 sm:text-sm">Hover over sections to see parameter details</p>

      <div className="flex items-center justify-center">
        <div className="h-[280px] w-[280px] sm:h-[320px] sm:w-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={120}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
                label={renderCustomLabel}
                labelLine={false}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    className="transition-opacity hover:opacity-80"
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
