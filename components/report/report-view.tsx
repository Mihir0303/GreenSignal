"use client"

import { ExternalLink, Leaf, Eye, EyeOff } from "lucide-react"
import type { Report } from "@/lib/report-data"
import { useStore } from "@/lib/store"
import { notifyLowScore } from "@/lib/notifications"
import { ClaimsPanel } from "./claims-panel"
import { CertificationsPanel } from "./certifications-panel"
import { RedFlagsPanel } from "./red-flags-panel"
import { ScorePanel } from "./score-panel"
import { ScorePieChart } from "./score-pie-chart"
import { RecommendationPanel } from "./recommendation-panel"

function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" })
  }
}

export function ReportView({ report }: { report: Report }) {
  const { addToWatchlist, removeFromWatchlist, isInWatchlist, watchlist } = useStore()
  const watching = isInWatchlist(report.url)

  const verifiedCount = report.claims.filter((c) => c.status === "verified").length
  const flaggedCount = report.claims.filter((c) => c.status === "misleading").length

  async function handleToggleWatch() {
    if (watching) {
      const entry = watchlist.find((w) => w.url === report.url)
      if (entry) await removeFromWatchlist(entry.id)
    } else {
      await addToWatchlist(report)
      if (report.sustainabilityScore < 50) {
        notifyLowScore(report.brandName, report.sustainabilityScore)
      }
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-8 animate-in fade-in slide-in-from-bottom-4 duration-700 sm:px-6 md:pt-10">
      {/* Report header */}
      <div className="mb-6 rounded-xl border border-border bg-card p-4 shadow-sm sm:mb-8 sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3 sm:items-center">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary sm:h-12 sm:w-12">
              <Leaf className="h-5 w-5 text-primary-foreground sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-foreground sm:text-2xl">
                Audit Report: {report.brandName}
              </h2>
              <a
                href={report.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
              >
                <span className="truncate">{report.url}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
            {/* Watch toggle */}
            <button
              type="button"
              onClick={handleToggleWatch}
              className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all active:scale-95 ${
                watching
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {watching ? (
                <>
                  <Eye className="h-4 w-4" />
                  <span className="hidden sm:inline">Watching</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4" />
                  <span className="hidden sm:inline">Watch</span>
                </>
              )}
            </button>
          </div>
          <div className="flex flex-wrap gap-2 text-sm sm:gap-3">
            <button
              type="button"
              onClick={() => scrollToSection("section-claims")}
              className="cursor-pointer rounded-lg bg-[#16A34A]/10 px-3 py-1.5 transition-all hover:bg-[#16A34A]/20 hover:shadow-sm active:scale-95"
            >
              <span className="font-bold text-[#16A34A]">{verifiedCount}</span>
              <span className="ml-1 text-[#16A34A]/80">Verified</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("section-claims")}
              className="cursor-pointer rounded-lg bg-[#DC2626]/10 px-3 py-1.5 transition-all hover:bg-[#DC2626]/20 hover:shadow-sm active:scale-95"
            >
              <span className="font-bold text-[#DC2626]">{flaggedCount}</span>
              <span className="ml-1 text-[#DC2626]/80">Misleading</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("section-red-flags")}
              className="cursor-pointer rounded-lg bg-[#D97706]/10 px-3 py-1.5 transition-all hover:bg-[#D97706]/20 hover:shadow-sm active:scale-95"
            >
              <span className="font-bold text-[#D97706]">{report.redFlags.length}</span>
              <span className="ml-1 text-[#D97706]/80">Red Flags</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sustainability Score + Pie Chart side by side on large screens */}
      <div className="mb-6 grid gap-6 md:grid-cols-2">
        <ScorePanel score={report.sustainabilityScore} breakdown={report.scoreBreakdown} />
        <ScorePieChart breakdown={report.scoreBreakdown} />
      </div>

      {/* Claim Verification */}
      <div id="section-claims" className="mb-6 scroll-mt-20">
        <ClaimsPanel claims={report.claims} />
      </div>

      {/* Red Flags (swapped position with Certifications) */}
      <div id="section-red-flags" className="mb-6 scroll-mt-20">
        <RedFlagsPanel redFlags={report.redFlags} />
      </div>

      {/* Certifications */}
      <div id="section-certifications" className="mb-6 scroll-mt-20">
        <CertificationsPanel certifications={report.certifications} />
      </div>

      {/* AI Recommendation */}
      <div id="section-recommendation" className="scroll-mt-20">
        <RecommendationPanel recommendation={report.recommendation} />
      </div>
    </div>
  )
}
