/**
 * app/api/history/route.ts  (updated to use Mongoose)
 */

import { NextResponse } from "next/server"
import mongoose from "mongoose"
import History from "@/models/History"

async function connect() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI!)
  }
}

// GET – return history for a user, newest first
export async function GET(request: Request) {
  try {
    await connect()
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId") ?? "anonymous"

    const items = await History.find({ userId }).sort({ analyzedAt: -1 }).lean()
    const mapped = items.map(({ _id, analyzedAt, ...rest }) => ({
      id: _id!.toString(),
      timestamp: analyzedAt ? new Date(analyzedAt).getTime() : Date.now(),
      ...rest,
    }))
    return NextResponse.json(mapped)
  } catch (err) {
    console.error("GET /api/history error:", err)
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 })
  }
}

// POST – save a new history entry (manual analysis)
export async function POST(request: Request) {
  try {
    await connect()
    const body = await request.json()

    const doc = await History.create({
      userId: body.userId ?? "anonymous",
      brandName: body.brandName,
      url: body.url,
      score: body.score,
      report: body.report,
      analyzedAt: new Date(),
      source: body.source ?? "manual",
    })

    const obj = doc.toObject()
    return NextResponse.json({
      id: doc._id!.toString(),
      timestamp: obj.analyzedAt ? new Date(obj.analyzedAt).getTime() : Date.now(),
      ...obj,
    }, { status: 201 })
  } catch (err) {
    console.error("POST /api/history error:", err)
    return NextResponse.json({ error: "Failed to save history" }, { status: 500 })
  }
}
