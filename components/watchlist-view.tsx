"use client"

import { useState, useCallback } from "react"
import { Eye, X, TrendingDown, AlertTriangle, Bell, BellOff, ChevronDown } from "lucide-react"
import { useStore, type WatchlistEntry } from "@/lib/store"
import { notifyLowScore, requestNotificationPermission } from "@/lib/notifications"
import type { Report } from "@/lib/report-data"

function scoreColor(score: number): string {
  if (score >= 75) return "#16A34A"
  if (score >= 50) return "#D97706"
  return "#DC2626"
}

function scoreBgClass(score: number): string {
  if (score >= 75) return "bg-[#16A34A]/10"
  if (score >= 50) return "bg-[#D97706]/10"
  return "bg-[#DC2626]/10"
}

function scoreTextClass(score: number): string {
  if (score >= 75) return "text-[#16A34A]"
  if (score >= 50) return "text-[#D97706]"
  return "text-[#DC2626]"
}

/* ── In-app alert popup ────────────────────────────────────────────── */
interface AlertPopupProps {
  brandName: string
  previousScore: number
  newScore: number
  onClose: () => void
}

function AlertPopup({ brandName, previousScore, newScore, onClose }: AlertPopupProps) {
  const drop = previousScore - newScore

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-6 sm:pt-10 pointer-events-none">
      <div
        className="pointer-events-auto w-full max-w-md animate-in slide-in-from-top-4 fade-in duration-300
          rounded-2xl border-2 border-[#DC2626]/30 bg-white dark:bg-zinc-900 shadow-2xl shadow-red-500/10"
      >
        {/* Red header bar */}
        <div className="flex items-center gap-3 rounded-t-2xl bg-[#DC2626] px-5 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
            <AlertTriangle className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-white">⚠️ Sustainability Score Alert</p>
            <p className="text-xs text-red-100">GreenSignal Watchlist Notification</p>
          </div>
          <button
            onClick={onClose}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          <p className="text-base font-semibold text-foreground">
            <span className="text-[#DC2626]">{brandName}</span> sustainability score dropped!
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            This brand's sustainability rating has decreased significantly.
          </p>

          {/* Score comparison */}
          <div className="mt-4 flex items-center justify-center gap-4 rounded-xl bg-secondary/50 px-6 py-4">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Previous</p>
              <p className="text-2xl font-bold text-[#16A34A]">{previousScore}</p>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ChevronDown className="h-5 w-5 text-[#DC2626]" />
              <span className="rounded-full bg-[#DC2626]/10 px-2 py-0.5 text-xs font-bold text-[#DC2626]">
                −{drop} pts
              </span>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Now</p>
              <p className="text-2xl font-bold text-[#DC2626]">{newScore}</p>
            </div>
          </div>

          <p className="mt-3 text-xs text-muted-foreground text-center">
            Consider reviewing this brand's sustainability practices before purchasing.
          </p>

          <button
            onClick={onClose}
            className="mt-4 w-full cursor-pointer rounded-xl bg-[#DC2626] py-2.5 text-sm font-semibold text-white
              transition-all hover:bg-[#DC2626]/90 active:scale-95"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Main WatchlistView ─────────────────────────────────────────────── */
interface Props {
  onViewReport: (report: Report) => void
}

export function WatchlistView({ onViewReport }: Props) {
  const { watchlist, watchlistLoading, removeFromWatchlist, simulateScoreDrop } = useStore()

  const [alert, setAlert] = useState<{
    brandName: string
    previousScore: number
    newScore: number
  } | null>(null)

  const [droppingId, setDroppingId] = useState<string | null>(null)
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    typeof window !== "undefined" && "Notification" in window
      ? Notification.permission
      : "default"
  )

  const handleRequestNotif = useCallback(async () => {
    const perm = await Notification.requestPermission()
    setNotifPermission(perm)
  }, [])

  const handleSimulateDrop = useCallback(
    async (e: React.MouseEvent, entry: WatchlistEntry) => {
      e.stopPropagation()
      setDroppingId(entry.id)

      try {
        const { previousScore, newScore } = await simulateScoreDrop(entry)

        // Show in-app popup
        setAlert({ brandName: entry.brandName, previousScore, newScore })

        // Fire browser push notification
        requestNotificationPermission()
        if (Notification.permission === "granted") {
          new Notification("⚠️ GreenSignal Alert", {
            body: `${entry.brandName} sustainability score dropped from ${previousScore} to ${newScore}!`,
            icon: "/favicon.ico",
            badge: "/favicon.ico",
            tag: `score-drop-${entry.id}`,
          })
        }

        // Also use the helper for the low-score check
        if (newScore < 50) {
          notifyLowScore(entry.brandName, newScore)
        }
      } finally {
        setDroppingId(null)
      }
    },
    [simulateScoreDrop]
  )

  if (watchlistLoading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-8 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-secondary" />
          <div className="space-y-2">
            <div className="h-5 w-28 animate-pulse rounded bg-secondary" />
            <div className="h-3 w-20 animate-pulse rounded bg-secondary" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center rounded-xl border border-border bg-card p-5">
              <div className="mb-3 h-14 w-14 animate-pulse rounded-full bg-secondary" />
              <div className="mb-2 h-4 w-20 animate-pulse rounded bg-secondary" />
              <div className="h-16 w-16 animate-pulse rounded-full bg-secondary" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (watchlist.length === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-12 sm:px-6">
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-12 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
            <Eye className="h-7 w-7 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-bold text-foreground">Your watchlist is empty</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Add brands to your watchlist from any report to track their sustainability scores.
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* In-app alert popup */}
      {alert && (
        <AlertPopup
          brandName={alert.brandName}
          previousScore={alert.previousScore}
          newScore={alert.newScore}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-8 animate-in fade-in slide-in-from-bottom-4 duration-500 sm:px-6">
        {/* Header row */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Eye className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground sm:text-xl">Watchlist</h2>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Tracking {watchlist.length} {watchlist.length === 1 ? "brand" : "brands"}
              </p>
            </div>
          </div>

          {/* Notification permission toggle */}
          <button
            onClick={handleRequestNotif}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors
              ${notifPermission === "granted"
                ? "border-[#16A34A]/30 bg-[#16A34A]/10 text-[#16A34A]"
                : "border-border bg-card text-muted-foreground hover:bg-secondary"
              }`}
          >
            {notifPermission === "granted"
              ? <><Bell className="h-3.5 w-3.5" /> Notifications on</>
              : <><BellOff className="h-3.5 w-3.5" /> Enable notifications</>
            }
          </button>
        </div>

        {/* Demo banner */}
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#D97706]/30 bg-[#D97706]/5 px-4 py-3">
          <TrendingDown className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
          <p className="text-xs text-[#D97706]">
            <span className="font-semibold">Demo mode:</span> Click{" "}
            <span className="font-semibold">"Simulate Drop"</span> on any brand card to trigger a
            score drop alert — both as a browser notification and an in-app popup.
          </p>
        </div>

        {/* Brand cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {watchlist.filter(Boolean).map((entry: WatchlistEntry) => (
            <div
              key={entry.id}
              className="group relative flex cursor-pointer flex-col items-center rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
              onClick={() => entry.report && onViewReport(entry.report)}
            >
              {/* Remove button */}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); removeFromWatchlist(entry.id) }}
                className="absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-secondary text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                aria-label={`Remove ${entry.brandName} from watchlist`}
              >
                <X className="h-3.5 w-3.5" />
              </button>

              {/* Brand avatar */}
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary">
                <span className="text-xl font-bold text-primary-foreground">
                  {entry.brandName.charAt(0).toUpperCase()}
                </span>
              </div>

              {/* Brand name */}
              <h3 className="mb-1 max-w-full truncate text-center text-sm font-semibold text-foreground">
                {entry.brandName}
              </h3>
              <p className="mb-3 max-w-full truncate text-center text-xs text-muted-foreground">
                {entry.url}
              </p>

              {/* Score circle */}
              <div className="relative h-16 w-16">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-secondary" />
                  <circle
                    cx="32" cy="32" r="28" fill="none"
                    stroke={scoreColor(entry.score)}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${(entry.score / 100) * 175.93} 175.93`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-sm font-bold ${scoreTextClass(entry.score)}`}>
                    {entry.score}%
                  </span>
                </div>
              </div>

              {/* Status label */}
              <div className={`mt-2 rounded-full px-2.5 py-0.5 text-xs font-medium ${scoreBgClass(entry.score)} ${scoreTextClass(entry.score)}`}>
                {entry.score >= 75 ? "Good" : entry.score >= 50 ? "Moderate" : "At Risk"}
              </div>

              {/* ── Simulate Drop Button ─────────────────────────── */}
              <button
                type="button"
                onClick={(e) => handleSimulateDrop(e, entry)}
                disabled={droppingId === entry.id}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg
                  border border-[#DC2626]/30 bg-[#DC2626]/5 px-3 py-2 text-xs font-semibold text-[#DC2626]
                  transition-all hover:bg-[#DC2626]/10 hover:shadow-sm active:scale-95
                  disabled:cursor-not-allowed disabled:opacity-60"
              >
                {droppingId === entry.id ? (
                  <>
                    <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.416" strokeDashoffset="10" />
                    </svg>
                    Dropping…
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-3.5 w-3.5" />
                    Simulate Score Drop
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
