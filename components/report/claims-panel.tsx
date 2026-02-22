"use client"

import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react"
import type { Claim, ClaimStatus } from "@/lib/report-data"

const statusConfig: Record<ClaimStatus, { icon: typeof CheckCircle2; color: string; bg: string; label: string }> = {
  verified: { icon: CheckCircle2, color: "text-[#16A34A]", bg: "bg-[#16A34A]/10", label: "Verified" },
  unverified: { icon: AlertTriangle, color: "text-[#D97706]", bg: "bg-[#D97706]/10", label: "Unverified" },
  misleading: { icon: XCircle, color: "text-[#DC2626]", bg: "bg-[#DC2626]/10", label: "Misleading" },
}

/** Safely resolve any status string from the backend into a known ClaimStatus key */
function resolveStatus(raw: string | undefined): ClaimStatus {
  if (!raw) return "unverified"
  const s = raw.toLowerCase().trim()
  if (s === "verified" || s === "true" || s === "valid") return "verified"
  if (s === "misleading" || s === "false" || s === "greenwashing" || s === "invalid") return "misleading"
  return "unverified"
}

export function ClaimsPanel({ claims }: { claims: Claim[] }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <h3 className="mb-1 text-base font-bold text-foreground sm:text-lg">Claim Verification</h3>
      <p className="mb-4 text-xs text-muted-foreground sm:mb-5 sm:text-sm">
        Each claim was cross-referenced against third-party certification databases
      </p>

      <div className="space-y-3">
        {(claims ?? []).filter(Boolean).map((claim, i) => {
          const status = resolveStatus(claim.status)
          const config = statusConfig[status]
          const Icon = config.icon

          return (
            <div
              key={i}
              className="rounded-lg border border-border/60 bg-background/50 p-3 transition-colors hover:bg-secondary/40 sm:p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${config.bg}`}>
                    <Icon className={`h-4 w-4 ${config.color}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground sm:text-base">{claim.claim}</p>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold sm:hidden ${config.bg} ${config.color}`}
                      >
                        {config.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Source: <span className="font-medium">{claim.source ?? "—"}</span>
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:mt-2 sm:text-sm">
                      {claim.detail ?? ""}
                    </p>
                  </div>
                </div>
                <span
                  className={`hidden shrink-0 rounded-full px-3 py-1 text-xs font-semibold sm:inline-block ${config.bg} ${config.color}`}
                >
                  {config.label}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
