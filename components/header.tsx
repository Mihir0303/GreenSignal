"use client"

import { Leaf, Clock, Eye } from "lucide-react"
import { useStore } from "@/lib/store"

export type AppView = "idle" | "loading" | "report" | "history" | "watchlist" | "watchlist-report"

interface HeaderProps {
  currentView: AppView
  onNavigate: (view: AppView) => void
}

export function Header({ currentView, onNavigate }: HeaderProps) {
  const { watchlist } = useStore()

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <button
          type="button"
          onClick={() => onNavigate("idle")}
          className="flex cursor-pointer items-center gap-2"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary sm:h-9 sm:w-9">
            <Leaf className="h-4 w-4 text-primary-foreground sm:h-5 sm:w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            GreenSignal
          </span>
        </button>
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigate("history")}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              currentView === "history"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span className="hidden sm:inline">History</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("watchlist")}
            className={`relative flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              currentView === "watchlist" || currentView === "watchlist-report"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <Eye className="h-4 w-4" />
            <span className="hidden sm:inline">Watchlist</span>
            {watchlist.length > 0 && (
              <span
                className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold ${
                  currentView === "watchlist" || currentView === "watchlist-report"
                    ? "bg-primary-foreground text-primary"
                    : "bg-primary text-primary-foreground"
                }`}
              >
                {watchlist.length}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  )
}
