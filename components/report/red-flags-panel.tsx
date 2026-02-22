"use client"

import { Flag, AlertTriangle, AlertCircle, Info } from "lucide-react"
import type { RedFlag } from "@/lib/report-data"

const severityConfig = {
  high: { icon: AlertTriangle, color: "text-[#DC2626]", bg: "bg-[#DC2626]/10", border: "border-[#DC2626]/20", label: "High Risk" },
  medium: { icon: AlertCircle, color: "text-[#D97706]", bg: "bg-[#D97706]/10", border: "border-[#D97706]/20", label: "Medium Risk" },
  low: { icon: Info, color: "text-[#2196F3]", bg: "bg-[#2196F3]/10", border: "border-[#2196F3]/20", label: "Low Risk" },
}

function resolveSeverity(raw: string | undefined): "high" | "medium" | "low" {
  if (!raw) return "medium"
  const s = raw.toLowerCase().trim()
  if (s === "high" || s === "critical" || s === "severe") return "high"
  if (s === "low" || s === "minor" || s === "info") return "low"
  return "medium"
}

export function RedFlagsPanel({ redFlags }: { redFlags: RedFlag[] }) {
  return (
    <div className="rounded-xl border border-[#DC2626]/15 bg-card p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-2.5 sm:mb-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DC2626]/10">
          <Flag className="h-4.5 w-4.5 text-[#DC2626]" />
        </div>
        <div>
          <h3 className="text-base font-bold text-foreground sm:text-lg">Greenwashing Red Flags</h3>
          <p className="text-xs text-muted-foreground sm:text-sm">{(redFlags ?? []).length} issues detected</p>
        </div>
      </div>

      <div className="space-y-3">
        {(redFlags ?? []).filter(Boolean).map((flag, i) => {
          const severity = resolveSeverity(flag.severity)
          const config = severityConfig[severity]
          const Icon = config.icon

          return (
            <div
              key={i}
              className={`rounded-lg border ${config.border} ${config.bg} p-3 sm:p-4`}
            >
              <div className="flex items-start gap-2.5 sm:gap-3">
                <Icon className={`mt-0.5 h-4.5 w-4.5 shrink-0 sm:h-5 sm:w-5 ${config.color}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-foreground sm:text-base">{flag.title ?? ""}</p>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${config.color} ${config.bg}`}>
                      {config.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:mt-1.5 sm:text-sm">
                    {flag.description ?? ""}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
