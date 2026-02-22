/**
 * lib/watchlist-monitor.ts
 *
 * This module:
 *  1. Finds all watchlist entries whose nextCheckAt has arrived.
 *  2. Re-analyses each brand's sustainability score.
 *  3. If the score has dropped compared to the previous check, sends a notification.
 *  4. Records the result in scoreHistory and notificationLog.
 *  5. Pushes a new History entry (source = "watchlist-monitor").
 *  6. Schedules the next check.
 *
 * Run this via a cron job (e.g. every hour with node-cron, or a Vercel Cron).
 */

import mongoose from "mongoose"
import Watchlist, { IWatchlistItem } from "@/models/Watchlist"
import History from "@/models/History"
import { auditBrand } from "@/lib/audit-api"

// ─── Notification channels ────────────────────────────────────────────────────

async function sendInAppNotification(item: IWatchlistItem, previousScore: number, newScore: number) {
  // Store in DB so the frontend can poll /api/notifications
  console.log(
    `[IN-APP] ${item.brandName} score dropped ${previousScore} → ${newScore} (userId: ${item.userId})`
  )
  // e.g. await Notification.create({ userId: item.userId, message: ... })
}

async function sendEmailNotification(item: IWatchlistItem, previousScore: number, newScore: number) {
  // Plug in Resend / SendGrid / Nodemailer here
  console.log(
    `[EMAIL] Notifying userId ${item.userId}: ${item.brandName} dropped from ${previousScore} to ${newScore}`
  )
}

async function sendPushNotification(item: IWatchlistItem, previousScore: number, newScore: number) {
  // Plug in Firebase Cloud Messaging / web-push here
  console.log(
    `[PUSH] ${item.brandName} sustainability alert for userId ${item.userId}`
  )
}

async function dispatchNotification(
  item: IWatchlistItem,
  previousScore: number,
  newScore: number
) {
  const drop = previousScore - newScore
  const message = `⚠️ ${item.brandName}'s sustainability score dropped by ${drop} points (${previousScore} → ${newScore}).`

  // Log into the document
  item.notificationLog.push({
    previousScore,
    newScore,
    drop,
    sentAt: new Date(),
    channel: "in-app",
    message,
  })

  // Fire all channels (extend as needed)
  await Promise.allSettled([
    sendInAppNotification(item, previousScore, newScore),
    sendEmailNotification(item, previousScore, newScore),
    sendPushNotification(item, previousScore, newScore),
  ])
}

// ─── Core monitor function ────────────────────────────────────────────────────

export async function runWatchlistMonitor() {
  console.log("[Monitor] Starting watchlist monitor run at", new Date().toISOString())

  const now = new Date()

  // Only process entries whose check is due and have notifications enabled
  const dueItems = await Watchlist.find({
    notificationsEnabled: true,
    $or: [
      { nextCheckAt: { $lte: now } },
      { nextCheckAt: null },           // never checked before
    ],
  })

  console.log(`[Monitor] ${dueItems.length} watchlist item(s) due for check.`)

  for (const item of dueItems) {
    try {
      // 1. Re-analyse the brand via real GreenSignal backend
      const freshReport = await auditBrand(item.url)
      const newScore = freshReport.sustainabilityScore
      const previousScore = item.score

      // 2. Push snapshot into scoreHistory (cap at 90 entries)
      item.scoreHistory.push({ score: newScore, checkedAt: now })
      if (item.scoreHistory.length > 90) {
        item.scoreHistory = item.scoreHistory.slice(-90)
      }

      // 3. Check for score drop → send notification
      if (newScore < previousScore) {
        await dispatchNotification(item, previousScore, newScore)
      }

      // 4. Update the item with fresh data
      item.score = newScore
      item.report = freshReport as any
      item.lastCheckedAt = now

      // 5. Schedule next check
      const next = new Date(now)
      if (item.monitorFrequency === "daily") {
        next.setDate(next.getDate() + 1)
      } else {
        next.setDate(next.getDate() + 7)
      }
      item.nextCheckAt = next

      await item.save()

      // 6. Save to history so the user can review it later
      await History.create({
        userId: item.userId,
        brandName: item.brandName,
        url: item.url,
        score: newScore,
        report: freshReport,
        analyzedAt: now,
        source: "watchlist-monitor",
      })

      console.log(
        `[Monitor] ✓ ${item.brandName}: ${previousScore} → ${newScore}` +
        (newScore < previousScore ? " ⚠️  NOTIFICATION SENT" : " ✅ No drop")
      )
    } catch (err) {
      console.error(`[Monitor] ✗ Failed processing ${item.brandName}:`, err)
    }
  }

  console.log("[Monitor] Run complete.")
}

// ─── Entry point (for standalone execution with ts-node / tsx) ─────────────────

if (require.main === module) {
  const MONGODB_URI = process.env.MONGODB_URI!
  mongoose
    .connect(MONGODB_URI)
    .then(() => runWatchlistMonitor())
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error("[Monitor] Fatal error:", err)
      process.exit(1)
    })
}
