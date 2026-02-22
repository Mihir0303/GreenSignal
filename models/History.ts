import mongoose, { Schema, Document, Model } from "mongoose"

// ─── Sub-schemas (reuse same structure as Watchlist) ─────────────────────────

const ClaimSchema = new Schema(
  {
    claim: { type: String, required: true },
    status: { type: String, enum: ["verified", "unverified", "misleading"], required: true },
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
    verdict: { type: String, enum: ["Approved", "Conditional", "Rejected"], required: true },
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

// ─── History Document ─────────────────────────────────────────────────────────

export interface IHistoryItem extends Document {
  userId: string          // optional – for multi-user support
  brandName: string
  url: string
  score: number           // sustainability score at time of analysis
  report: typeof ReportSchema
  analyzedAt: Date        // when the user triggered this scan
  source: "manual" | "watchlist-monitor"   // how was this analysis triggered?
}

const HistorySchema = new Schema<IHistoryItem>(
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
    analyzedAt: { type: Date, default: Date.now },
    source: {
      type: String,
      enum: ["manual", "watchlist-monitor"],
      default: "manual",
    },
  },
  {
    timestamps: true,
    collection: "history",
  }
)

// ── Indexes for common query patterns ────────────────────────────────────────
HistorySchema.index({ userId: 1, analyzedAt: -1 })   // user's history feed
HistorySchema.index({ userId: 1, url: 1 })            // history for a specific brand

// ── TTL: auto-delete history entries older than 1 year (optional) ────────────
// HistorySchema.index({ analyzedAt: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 })

const History: Model<IHistoryItem> =
  mongoose.models.History ||
  mongoose.model<IHistoryItem>("History", HistorySchema)

export default History
