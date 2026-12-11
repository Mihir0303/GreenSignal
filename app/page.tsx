"use client"

import { useState, useCallback, useEffect } from "react"
import { Header, type AppView } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { AnalysisLoader } from "@/components/analysis-loader"
import { ReportView } from "@/components/report/report-view"
import { HistoryView } from "@/components/history-view"
import { WatchlistView } from "@/components/watchlist-view"
import { type Report } from "@/lib/report-data"
import { auditBrand, AuditError } from "@/lib/audit-api"
import { StoreProvider, useStore } from "@/lib/store"
import { requestNotificationPermission, notifyLowScore } from "@/lib/notifications"
import { Leaf } from "lucide-react"

function AppContent() {
  const [appState, setAppState] = useState<AppView>("idle")
  const [report, setReport] = useState<Report | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { addToHistory, updateWatchlistReport, isInWatchlist } = useStore()

  /* Request notification permission on first interaction */
  useEffect(() => {
    requestNotificationPermission()
  }, [])

  const handleAnalyse = useCallback(
    async (url: string) => {
      setAppState("loading")
      setReport(null)
      setError(null)

      try {
        // Call the real GreenSignal backend
        const data = await auditBrand(url)

        setReport(data)
        setAppState("report")

        // Saving is best-effort: a database failure must not hide the report
        try {
          await addToHistory(data)

          // If brand is already in watchlist, update its stored report
          if (isInWatchlist(url)) {
            await updateWatchlistReport(url, data)
            if (data.sustainabilityScore < 50) {
              notifyLowScore(data.brandName, data.sustainabilityScore)
            }
          }
        } catch (saveErr) {
          console.error("Saving audit failed:", saveErr)
        }
      } catch (err) {
        const message =
          err instanceof AuditError
            ? err.message
            : "Something went wrong. Please try again."
        setError(message)
        setAppState("idle")
      }
    },
    [addToHistory, updateWatchlistReport, isInWatchlist],
  )

  const handleReset = useCallback(() => {
    setAppState("idle")
    setReport(null)
    setError(null)
  }, [])

  const handleNavigate = useCallback(
    (view: AppView) => {
      if (view === "idle") {
        handleReset()
      } else {
        setAppState(view)
      }
    },
    [handleReset],
  )

  const handleViewReport = useCallback((r: Report) => {
    setReport(r)
    setAppState("report")
  }, [])

  const handleViewWatchlistReport = useCallback((r: Report) => {
    setReport(r)
    setAppState("watchlist-report")
  }, [])

  const showHero = appState === "idle" || appState === "loading"

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header currentView={appState} onNavigate={handleNavigate} />

      <main className="flex-1">
        {/* Hero */}
        {showHero && (
          <HeroSection
            onAnalyse={handleAnalyse}
            isLoading={appState === "loading"}
            error={error}
          />
        )}

        {/* Loading state */}
        {appState === "loading" && <AnalysisLoader />}

        {/* Report (from analysis or history) */}
        {(appState === "report" || appState === "watchlist-report") && report && (
          <>
            <div className="flex flex-wrap items-center justify-center gap-2 border-b border-border bg-secondary/40 px-4 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
              <Leaf className="h-4 w-4 text-primary" />
              <p className="text-xs text-muted-foreground sm:text-sm">
                Viewing audit for{" "}
                <span className="font-semibold text-foreground">{report.brandName}</span>
              </p>
              <button
                onClick={handleReset}
                className="ml-1 cursor-pointer rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:ml-2 sm:px-3"
              >
                New Analysis
              </button>
              {appState === "watchlist-report" && (
                <button
                  onClick={() => setAppState("watchlist")}
                  className="ml-1 cursor-pointer rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:ml-2 sm:px-3"
                >
                  Back to Watchlist
                </button>
              )}
            </div>
            <ReportView report={report} />
          </>
        )}

        {/* History */}
        {appState === "history" && <HistoryView onViewReport={handleViewReport} />}

        {/* Watchlist */}
        {appState === "watchlist" && (
          <WatchlistView onViewReport={handleViewWatchlistReport} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 px-4 py-5 sm:px-6 sm:py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 sm:flex-row sm:gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary">
              <Leaf className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold text-foreground">GreenSignal</span>
          </div>
          <p className="text-xs text-muted-foreground">
            AI-powered sustainability claims verification for conscious consumers
          </p>
        </div>
      </footer>
    </div>
  )
}

export default function Home() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  )
}
