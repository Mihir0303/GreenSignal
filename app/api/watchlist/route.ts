/**
 * app/api/watchlist/route.ts  (updated to use Mongoose + monitoring fields)
 */

import { NextResponse } from "next/server"
import mongoose from "mongoose"
import Watchlist from "@/models/Watchlist"

async function connect() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI!)
  }
}

// GET – return all watchlist entries for a user
export async function GET(request: Request) {
  try {
    await connect()
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId") ?? "anonymous"

    const items = await Watchlist.find({ userId }).sort({ addedAt: -1 }).lean()
    const mapped = items.map(({ _id, addedAt, ...rest }) => ({
      id: _id!.toString(),
      timestamp: addedAt ? new Date(addedAt).getTime() : Date.now(),
      ...rest,
    }))
    return NextResponse.json(mapped)
  } catch (err) {
    console.error("GET /api/watchlist error:", err)
    return NextResponse.json({ error: "Failed to fetch watchlist" }, { status: 500 })
  }
}

// POST – add a brand to the watchlist
export async function POST(request: Request) {
  try {
    await connect()
    const body = await request.json()
    const userId = body.userId ?? "anonymous"

    const existing = await Watchlist.findOne({ userId, url: body.url.toLowerCase() })
    if (existing) {
      const obj = existing.toObject()
      return NextResponse.json({
        id: existing._id!.toString(),
        timestamp: obj.addedAt ? new Date(obj.addedAt).getTime() : Date.now(),
        ...obj,
      })
    }

    const now = new Date()
    const nextCheck = new Date(now)
    nextCheck.setDate(nextCheck.getDate() + (body.monitorFrequency === "daily" ? 1 : 7))

    const doc = await Watchlist.create({
      userId,
      brandName: body.brandName,
      url: body.url,
      score: body.score,
      report: body.report,
      monitorFrequency: body.monitorFrequency ?? "weekly",
      nextCheckAt: nextCheck,
      scoreHistory: [{ score: body.score, checkedAt: now }],
    })

    const obj = doc.toObject()
    return NextResponse.json({
      id: doc._id!.toString(),
      timestamp: obj.addedAt ? new Date(obj.addedAt).getTime() : Date.now(),
      ...obj,
    }, { status: 201 })
  } catch (err) {
    console.error("POST /api/watchlist error:", err)
    return NextResponse.json({ error: "Failed to add to watchlist" }, { status: 500 })
  }
}

// DELETE – remove by id
export async function DELETE(request: Request) {
  try {
    await connect()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

    await Watchlist.findByIdAndDelete(id)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("DELETE /api/watchlist error:", err)
    return NextResponse.json({ error: "Failed to remove from watchlist" }, { status: 500 })
  }
}

// PATCH – update frequency or re-score a watchlist entry
export async function PATCH(request: Request) {
  try {
    await connect()
    const body = await request.json()
    const userId = body.userId ?? "anonymous"

    const update: Record<string, unknown> = {}
    if (body.score !== undefined) update.score = body.score
    if (body.report !== undefined) update.report = body.report
    if (body.monitorFrequency !== undefined) {
      update.monitorFrequency = body.monitorFrequency
      const next = new Date()
      next.setDate(next.getDate() + (body.monitorFrequency === "daily" ? 1 : 7))
      update.nextCheckAt = next
    }
    if (body.notificationsEnabled !== undefined)
      update.notificationsEnabled = body.notificationsEnabled

    await Watchlist.findOneAndUpdate(
      { userId, url: body.url.toLowerCase() },
      { $set: update }
    )

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("PATCH /api/watchlist error:", err)
    return NextResponse.json({ error: "Failed to update watchlist" }, { status: 500 })
  }
}
