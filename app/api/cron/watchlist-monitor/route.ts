/**
 * app/api/cron/watchlist-monitor/route.ts
 *
 * Trigger the watchlist monitor on a schedule.
 *
 * ── Option A: Vercel Cron ──────────────────────────────────────────────────
 * Add this to vercel.json:
 * {
 *   "crons": [
 *     {
 *       "path": "/api/cron/watchlist-monitor",
 *       "schedule": "0 8 * * *"        ← daily at 08:00 UTC
 *     }
 *   ]
 * }
 *
 * ── Option B: node-cron (standalone server) ────────────────────────────────
 * In your server entry point:
 *
 *   import cron from "node-cron"
 *   import { runWatchlistMonitor } from "@/lib/watchlist-monitor"
 *
 *   // Daily at 08:00
 *   cron.schedule("0 8 * * *", runWatchlistMonitor)
 *
 *   // Weekly on Monday at 08:00
 *   cron.schedule("0 8 * * 1", runWatchlistMonitor)
 */

import { NextResponse } from "next/server"
import { runWatchlistMonitor } from "@/lib/watchlist-monitor"

// Protect this route with a secret token so only Vercel/cron callers can invoke it.
const CRON_SECRET = process.env.CRON_SECRET

export async function GET(request: Request) {
  // Verify caller
  const authHeader = request.headers.get("authorization")
  if (CRON_SECRET && authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    await runWatchlistMonitor()
    return NextResponse.json({ success: true, ranAt: new Date().toISOString() })
  } catch (err) {
    console.error("[/api/cron/watchlist-monitor] Error:", err)
    return NextResponse.json({ error: "Monitor run failed" }, { status: 500 })
  }
}
