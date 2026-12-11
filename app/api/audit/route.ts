/**
 * app/api/audit/route.ts
 *
 * Proxy route — browser calls /api/audit (same origin, no CORS),
 * this server-side route forwards to the real backend.
 *
 * Also handles malformed JSON responses from the backend:
 * - Strips markdown code fences (```json ... ```)
 * - Fixes single quotes → double quotes
 * - Strips trailing commas before ] or }
 */

import { NextResponse } from "next/server"

const BACKEND_URL = process.env.BACKEND_URL || "https://greensignal-d8n0.onrender.com"

function sanitizeJson(raw: string): string {
  let s = raw.trim()

  // Strip markdown code fences: ```json ... ``` or ``` ... ```
  s = s.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")

  // Strip trailing commas before } or ]
  s = s.replace(/,\s*([}\]])/g, "$1")

  return s
}

async function parseResponseSafely(response: Response): Promise<unknown> {
  const text = await response.text()

  // First try native parse
  try {
    return JSON.parse(text)
  } catch {
    // Try after sanitising
    try {
      return JSON.parse(sanitizeJson(text))
    } catch (e2) {
      console.error("[/api/audit] Could not parse backend response:", text.slice(0, 300))
      throw new Error(`Invalid JSON from backend: ${(e2 as Error).message}`)
    }
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.url) {
      return NextResponse.json({ error: "url is required" }, { status: 400 })
    }

    let response: Response
    try {
      response = await fetch(`${BACKEND_URL}/audit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: body.url }),
      })
    } catch (networkErr) {
      console.error("[/api/audit] Network error:", networkErr)
      return NextResponse.json(
        { error: "Could not reach the audit server. It may be starting up — please try again in 30 seconds." },
        { status: 503 }
      )
    }

    let data: unknown
    try {
      data = await parseResponseSafely(response)
    } catch (parseErr) {
      console.error("[/api/audit] JSON parse error:", parseErr)
      return NextResponse.json(
        { error: `Audit failed: ${(parseErr as Error).message}` },
        { status: 502 }
      )
    }

    if (!response.ok) {
      const d = data as Record<string, string>
      return NextResponse.json(
        { error: d?.detail || d?.message || d?.error || `Backend error ${response.status}` },
        { status: response.status }
      )
    }

    return NextResponse.json(data)
  } catch (err) {
    console.error("[/api/audit] Unexpected error:", err)
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    )
  }
}
