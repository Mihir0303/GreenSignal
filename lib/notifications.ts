/**
 * Browser notification helpers for watchlist score alerts.
 */

export function requestNotificationPermission() {
  if (typeof window === "undefined") return
  if (!("Notification" in window)) return
  if (Notification.permission === "default") {
    Notification.requestPermission()
  }
}

export function notifyLowScore(brandName: string, score: number) {
  if (typeof window === "undefined") return
  if (!("Notification" in window)) return
  if (Notification.permission !== "granted") return

  new Notification("GreenSignal Alert", {
    body: `${brandName} sustainability score dropped to ${score}% -- below the 50% threshold.`,
    icon: "/favicon.ico",
  })
}

export function checkWatchlistScores(
  watchlist: { brandName: string; score: number }[],
) {
  for (const item of watchlist) {
    if (item.score < 50) {
      notifyLowScore(item.brandName, item.score)
    }
  }
}
