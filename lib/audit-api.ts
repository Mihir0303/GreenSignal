/**
 * lib/audit-api.ts
 *
 * Calls /api/audit (our own Next.js proxy route) which forwards to the
 * real GreenSignal backend server-side — avoiding any CORS issues.
 */

import type { Report } from "@/lib/report-data"

export class AuditError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message)
    this.name = "AuditError"
  }
}

/**
 * Calls our local proxy POST /api/audit which forwards to the backend.
 * Throws AuditError on failure.
 */
export async function auditBrand(url: string): Promise<Report> {
  let response: Response

  try {
    response = await fetch("/api/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    })
  } catch (err) {
    throw new AuditError(
      "Could not connect to the server. Please check your internet connection and try again.",
    )
  }

  if (!response.ok) {
    let message = `Server returned ${response.status}`
    try {
      const json = await response.json()
      message = json?.error || json?.detail || json?.message || message
    } catch {}
    throw new AuditError(message, response.status)
  }

  const data = await response.json()

  // Normalise: backend may return sustainabilityScore or score
  const report: Report = {
    brandName: data.brandName,
    url: data.url,
    sustainabilityScore: data.sustainabilityScore ?? data.score ?? 0,
    claims: data.claims ?? [],
    certifications: data.certifications ?? [],
    redFlags: data.redFlags ?? [],
    scoreBreakdown: data.scoreBreakdown ?? [],
    recommendation: data.recommendation ?? {
      verdict: "Conditional",
      score: data.sustainabilityScore ?? data.score ?? 0,
      reasons: [],
      summary: "",
    },
  }

  return report
}
