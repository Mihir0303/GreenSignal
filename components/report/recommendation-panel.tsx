"use client"

import { CheckCircle2, AlertTriangle, XCircle, Sparkles } from "lucide-react"
import type { Recommendation, Verdict } from "@/lib/report-data"

const verdictConfig: Record<Verdict, { icon: typeof CheckCircle2; color: string; bg: string; border: string; label: string }> = {
  Approved: {
    icon: CheckCircle2,
    color: "text-[#16A34A]",
    bg: "bg-[#16A34A]",
    border: "border-[#16A34A]/20",
    label: "Approved for AI Recommendation",
  },
  Conditional: {
    icon: AlertTriangle,
    color: "text-[#D97706]",
    bg: "bg-[#D97706]",
    border: "border-[#D97706]/20",
    label: "Conditional Approval",
  },
  Rejected: {
    icon: XCircle,
    color: "text-[#DC2626]",
    bg: "bg-[#DC2626]",
    border: "border-[#DC2626]/20",
    label: "Rejected for AI Recommendation",
  },
}

function resolveVerdict(raw: string | undefined): Verdict {
  if (!raw) return "Conditional"
  const s = raw.toLowerCase().trim()
  if (s === "approved" || s === "pass" || s === "good") return "Approved"
  if (s === "rejected" || s === "fail" || s === "poor") return "Rejected"
  return "Conditional"
}

export function RecommendationPanel({ recommendation }: { recommendation: Recommendation }) {
  const verdict = resolveVerdict(recommendation?.verdict)
  const config = verdictConfig[verdict]
  const Icon = config.icon
  const score = recommendation?.score ?? recommendation?.sustainabilityScore ?? 0

  return (
    <div className={`rounded-xl border-2 ${config.border} bg-card p-4 shadow-sm sm:p-6`}>
      <div className="mb-4 flex items-center gap-2.5 sm:mb-5">
        <Sparkles className="h-5 w-5 text-primary" />
        <h3 className="text-base font-bold text-foreground sm:text-lg">AI Recommendation</h3>
      </div>

      {/* Verdict badge */}
      <div className="mb-4 flex flex-col gap-2 sm:mb-5 sm:flex-row sm:items-center sm:gap-4">
        <div className={`flex w-fit items-center gap-2 rounded-lg ${config.bg} px-3 py-2 sm:px-4 sm:py-2.5`}>
          <Icon className="h-4.5 w-4.5 text-white sm:h-5 sm:w-5" />
          <span className="text-base font-bold text-white sm:text-lg">{verdict}</span>
        </div>
        <p className={`text-xs font-semibold sm:text-sm ${config.color}`}>{config.label}</p>
      </div>

      {/* Summary */}
      <div className="mb-4 rounded-lg bg-secondary/60 p-3 sm:mb-5 sm:p-4">
        <p className="text-xs leading-relaxed text-foreground sm:text-sm">{recommendation?.summary ?? ""}</p>
      </div>

      {/* Reasons */}
      {(recommendation?.reasons ?? []).length > 0 && (
        <div>
          <h4 className="mb-2.5 text-sm font-bold text-foreground sm:mb-3">Key Findings</h4>
          <ul className="space-y-2.5">
            {(recommendation.reasons ?? []).map((reason, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${config.bg}`} />
                <span className="text-sm leading-relaxed text-muted-foreground">{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Score basis */}
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-background border border-border px-3 py-2.5 sm:mt-5 sm:px-4 sm:py-3">
        <span className="text-xs text-muted-foreground sm:text-sm">Based on sustainability score:</span>
        <span className={`text-base font-bold sm:text-lg ${config.color}`}>{score}/100</span>
        <span className="hidden text-xs text-muted-foreground sm:inline">&bull;</span>
        <span className="text-xs text-muted-foreground">
          {score >= 75
            ? "Score >= 75: Approved"
            : score >= 45
            ? "Score 45-74: Conditional"
            : "Score < 45: Rejected"}
        </span>
      </div>
    </div>
  )
}
