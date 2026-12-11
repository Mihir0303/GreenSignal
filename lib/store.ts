"use client"

import {
  createContext,
  useContext,
  useCallback,
  type ReactNode,
} from "react"
import React from "react"
import useSWR, { mutate } from "swr"
import type { Report } from "./report-data"

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface HistoryEntry {
  id: string
  brandName: string
  url: string
  score: number
  timestamp: number
  report: Report
}

export interface WatchlistEntry {
  id: string
  brandName: string
  url: string
  score: number
  timestamp: number
  report: Report
}

interface StoreValue {
  history: HistoryEntry[]
  watchlist: WatchlistEntry[]
  historyLoading: boolean
  watchlistLoading: boolean
  addToHistory: (report: Report) => Promise<void>
  addToWatchlist: (report: Report) => Promise<void>
  removeFromWatchlist: (id: string) => Promise<void>
  isInWatchlist: (url: string) => boolean
  updateWatchlistReport: (url: string, report: Report) => Promise<void>
  simulateScoreDrop: (entry: WatchlistEntry) => Promise<{ previousScore: number; newScore: number }>
}

/* ------------------------------------------------------------------ */
/*  SWR fetcher                                                        */
/* ------------------------------------------------------------------ */

const fetcher = async (url: string) => {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`Request failed: ${r.status}`)
  return r.json()
}

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const { data: history = [], isLoading: historyLoading } = useSWR<HistoryEntry[]>(
    "/api/history",
    fetcher,
  )
  const { data: watchlist = [], isLoading: watchlistLoading } = useSWR<WatchlistEntry[]>(
    "/api/watchlist",
    fetcher,
  )

  /* ----- actions -------------------------------------------------- */

  const addToHistory = useCallback(async (report: Report) => {
    const body = {
      brandName: report.brandName,
      url: report.url,
      score: report.sustainabilityScore,
      timestamp: Date.now(),
      report,
    }
    await fetch("/api/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    mutate("/api/history")
  }, [])

  const addToWatchlist = useCallback(async (report: Report) => {
    const body = {
      brandName: report.brandName,
      url: report.url,
      score: report.sustainabilityScore,
      report,
    }
    await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    mutate("/api/watchlist")
  }, [])

  const removeFromWatchlist = useCallback(async (id: string) => {
    await fetch(`/api/watchlist?id=${encodeURIComponent(id)}`, { method: "DELETE" })
    mutate("/api/watchlist")
  }, [])

  const isInWatchlist = useCallback(
    (url: string) => watchlist.some((w) => w.url === url),
    [watchlist],
  )

  const updateWatchlistReport = useCallback(async (url: string, report: Report) => {
    await fetch("/api/watchlist", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url,
        score: report.sustainabilityScore,
        report,
      }),
    })
    mutate("/api/watchlist")
  }, [])

  /** Drops a watchlist entry's score by 8–18 points for demo purposes */
  const simulateScoreDrop = useCallback(async (entry: WatchlistEntry) => {
    const drop = Math.floor(Math.random() * 11) + 8   // 8–18 point drop
    const previousScore = entry.score
    const newScore = Math.max(0, previousScore - drop)

    const updatedReport: Report = {
      ...entry.report,
      sustainabilityScore: newScore,
      recommendation: {
        ...entry.report.recommendation,
        score: newScore,
        verdict: newScore >= 75 ? "Approved" : newScore >= 45 ? "Conditional" : "Rejected",
      },
    }

    await fetch("/api/watchlist", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: entry.url,
        score: newScore,
        report: updatedReport,
      }),
    })
    mutate("/api/watchlist")

    return { previousScore, newScore }
  }, [])

  return React.createElement(
    StoreContext.Provider,
    {
      value: {
        history,
        watchlist,
        historyLoading,
        watchlistLoading,
        addToHistory,
        addToWatchlist,
        removeFromWatchlist,
        isInWatchlist,
        updateWatchlistReport,
        simulateScoreDrop,
      },
    },
    children,
  )
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within <StoreProvider>")
  return ctx
}
