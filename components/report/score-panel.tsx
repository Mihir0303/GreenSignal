"use client"

import type { ScoreBreakdown } from "@/lib/report-data"

function getScoreColor(score: number): string {
  if (score >= 75) return "#16A34A"
  if (score >= 50) return "#D97706"
  return "#DC2626"
}

function getScoreLabel(score: number): string {
  if (score >= 75) return "Good"
  if (score >= 50) return "Moderate"
  return "Poor"
}

export function ScorePanel({
  score,
  breakdown,
}: {
  score: number
  breakdown: ScoreBreakdown[]
}) {
  const color = getScoreColor(score)
  const label = getScoreLabel(score)
  const circumference = 2 * Math.PI * 54
  const dashOffset = circumference - (score / 100) * circumference

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <h3 className="mb-4 text-base font-bold text-foreground sm:mb-5 sm:text-lg">Sustainability Score</h3>

      <div className="flex flex-col items-center gap-6 sm:gap-8 lg:flex-row lg:items-start">
        {/* Big circular score */}
        <div className="relative flex shrink-0 items-center justify-center">
          <svg width="148" height="148" viewBox="0 0 148 148">
            <circle
              cx="74"
              cy="74"
              r="54"
              fill="none"
              stroke="#EDE3D5"
              strokeWidth="10"
            />
            <circle
              cx="74"
              cy="74"
              r="54"
              fill="none"
              stroke={color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 74 74)"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-4xl font-bold" style={{ color }}>
              {score}
            </span>
            <span className="text-xs font-semibold text-muted-foreground">/100</span>
            <span
              className="mt-1 rounded-full px-2 py-0.5 text-xs font-bold"
              style={{ backgroundColor: `${color}15`, color }}
            >
              {label}
            </span>
          </div>
        </div>

        {/* Breakdown bars */}
        <div className="w-full flex-1 space-y-3">
          {breakdown.map((item, i) => (
            <div key={i}>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{item.parameter}</span>
                <span className="text-sm font-semibold text-muted-foreground">
                  {item.score}/{item.maxScore}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${(item.score / item.maxScore) * 100}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
