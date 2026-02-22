"use client"

import { Clock, ExternalLink, ArrowRight, Trash2 } from "lucide-react"
import { useStore, type HistoryEntry } from "@/lib/store"
import type { Report } from "@/lib/report-data"

function scoreColor(score: number): string {
  if (score >= 75) return "text-[#16A34A]"
  if (score >= 50) return "text-[#D97706]"
  return "text-[#DC2626]"
}

function scoreBg(score: number): string {
  if (score >= 75) return "bg-[#16A34A]/10"
  if (score >= 50) return "bg-[#D97706]/10"
  return "bg-[#DC2626]/10"
}

function formatDate(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

interface Props {
  onViewReport: (report: Report) => void
}

export function HistoryView({ onViewReport }: Props) {
  const { history, historyLoading } = useStore()

  if (historyLoading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-8 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-secondary" />
          <div className="space-y-2">
            <div className="h-5 w-36 animate-pulse rounded bg-secondary" />
            <div className="h-3 w-24 animate-pulse rounded bg-secondary" />
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
              <div className="h-12 w-12 animate-pulse rounded-xl bg-secondary" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-secondary" />
                <div className="h-3 w-56 animate-pulse rounded bg-secondary" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-12 sm:px-6">
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-12 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
            <Clock className="h-7 w-7 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-bold text-foreground">No analysis history yet</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Start analyzing product links to build your history. Every analysis will appear here.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-8 animate-in fade-in slide-in-from-bottom-4 duration-500 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
          <Clock className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground sm:text-xl">Analysis History</h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {history.length} {history.length === 1 ? "analysis" : "analyses"} performed
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {history.filter(Boolean).map((entry: HistoryEntry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => entry.report && onViewReport(entry.report)}
            className="group flex w-full cursor-pointer items-center gap-4 rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-all hover:border-primary/30 hover:shadow-md sm:p-5"
          >
            {/* Score badge */}
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${scoreBg(entry.score)}`}
            >
              <span className={`text-lg font-bold ${scoreColor(entry.score)}`}>
                {entry.score}
              </span>
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-foreground sm:text-base">
                  {entry.brandName}
                </h3>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="truncate text-xs text-muted-foreground">{entry.url}</span>
                <ExternalLink className="hidden h-3 w-3 shrink-0 text-muted-foreground sm:block" />
              </div>
              <p className="mt-1 text-xs text-muted-foreground/70">{entry.timestamp ? formatDate(entry.timestamp) : "—"}</p>
            </div>

            {/* Arrow */}
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
          </button>
        ))}
      </div>
    </div>
  )
}
