import mongoose, { Schema, Document, Model } from "mongoose"

// ─── Sub-schemas (mirror report-data.ts types) ────────────────────────────────

const ClaimSchema = new Schema(
  {
    claim: { type: String, required: true },
    status: {
      type: String,
      enum: ["verified", "unverified", "misleading"],
      required: true,
    },
    source: { type: String, required: true },
    detail: { type: String, required: true },
  },
  { _id: false }
)

const CertificationSchema = new Schema(
  {
    name: { type: String, required: true },
    found: { type: Boolean, required: true },
    database: { type: String, required: true },
  },
  { _id: false }
)

const RedFlagSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    severity: { type: String, enum: ["high", "medium", "low"], required: true },
  },
  { _id: false }
)

const ScoreBreakdownSchema = new Schema(
  {
    parameter: { type: String, required: true },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    color: { type: String, required: true },
  },
  { _id: false }
)

const RecommendationSchema = new Schema(
  {
    verdict: {
      type: String,
      enum: ["Approved", "Conditional", "Rejected"],
      required: true,
    },
    score: { type: Number, required: true },
    reasons: [{ type: String }],
    summary: { type: String, required: true },
  },
  { _id: false }
)

const ReportSchema = new Schema(
  {
    brandName: { type: String, required: true },
    url: { type: String, required: true },
    claims: [ClaimSchema],
    certifications: [CertificationSchema],
    redFlags: [RedFlagSchema],
    sustainabilityScore: { type: Number, required: true, min: 0, max: 100 },
    scoreBreakdown: [ScoreBreakdownSchema],
    recommendation: RecommendationSchema,
  },
  { _id: false }
)

// ─── Score Snapshot (for historical score tracking) ───────────────────────────

const ScoreSnapshotSchema = new Schema(
  {
    score: { type: Number, required: true },
    checkedAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false }
)

// ─── Notification Log (record of alerts sent) ─────────────────────────────────

const NotificationLogSchema = new Schema(
  {
    previousScore: { type: Number, required: true },
    newScore: { type: Number, required: true },
    drop: { type: Number, required: true },          // previousScore - newScore
    sentAt: { type: Date, required: true, default: Date.now },
    channel: {
      type: String,
      enum: ["email", "push", "in-app"],
      default: "in-app",
    },
    message: { type: String },
  },
  { _id: false }
)

// ─── Watchlist Document ────────────────────────────────────────────────────────

export interface IWatchlistItem extends Document {
  userId: string                  // owner of the watchlist entry
  brandName: string
  url: string                     // unique per userId
  score: number                   // latest sustainability score
  report: typeof ReportSchema     // latest full report
  addedAt: Date

  // monitoring config
  monitorFrequency: "daily" | "weekly"
  lastCheckedAt: Date | null
  nextCheckAt: Date | null

  // score history (keeps last 90 snapshots)
  scoreHistory: Array<{ score: number; checkedAt: Date }>

  // alerts
  notificationsEnabled: boolean
  notificationLog: Array<{
    previousScore: number
    newScore: number
    drop: number
    sentAt: Date
    channel: "email" | "push" | "in-app"
    message?: string
  }>
}

const WatchlistSchema = new Schema<IWatchlistItem>(
  {
    userId: { type: String, required: true, index: true },
    brandName: { type: String, required: true, trim: true },
    url: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    score: { type: Number, required: true, min: 0, max: 100 },
    report: { type: ReportSchema, required: true },
    addedAt: { type: Date, default: Date.now },

    // ── Monitoring ──────────────────────────────────────────────────────────
    monitorFrequency: {
      type: String,
      enum: ["daily", "weekly"],
      default: "weekly",
    },
    lastCheckedAt: { type: Date, default: null },
    nextCheckAt: { type: Date, default: null },     // set by the cron job

    // ── Score history ────────────────────────────────────────────────────────
    scoreHistory: {
      type: [ScoreSnapshotSchema],
      default: [],
    },

    // ── Notifications ────────────────────────────────────────────────────────
    notificationsEnabled: { type: Boolean, default: true },
    notificationLog: {
      type: [NotificationLogSchema],
      default: [],
    },
  },
  {
    timestamps: true,   // adds createdAt + updatedAt
    collection: "watchlist",
  }
)

// ── Compound unique index: one entry per brand URL per user ──────────────────
WatchlistSchema.index({ userId: true, url: 1 }, { unique: true })

// ── Index for cron job queries ───────────────────────────────────────────────
WatchlistSchema.index({ nextCheckAt: 1, notificationsEnabled: 1 })

// ── Helper: calculate nextCheckAt from now based on frequency ───────────────
WatchlistSchema.methods.scheduleNextCheck = function () {
  const now = new Date()
  if (this.monitorFrequency === "daily") {
    now.setDate(now.getDate() + 1)
  } else {
    now.setDate(now.getDate() + 7)
  }
  this.nextCheckAt = now
}

const Watchlist: Model<IWatchlistItem> =
  mongoose.models.Watchlist ||
  mongoose.model<IWatchlistItem>("Watchlist", WatchlistSchema)

export default Watchlist
