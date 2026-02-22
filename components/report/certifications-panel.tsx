"use client"

import { CheckCircle2, XCircle, ExternalLink } from "lucide-react"
import type { CertificationCheck } from "@/lib/report-data"

export function CertificationsPanel({ certifications }: { certifications: CertificationCheck[] }) {
  const found = certifications.filter((c) => c.found).length
  const total = certifications.length

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between sm:mb-5">
        <div>
          <h3 className="text-base font-bold text-foreground sm:text-lg">Certification Databases Checked</h3>
          <p className="mt-0.5 text-xs text-muted-foreground sm:mt-1 sm:text-sm">
            {found} of {total} certifications found
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary sm:h-11 sm:w-11 sm:text-sm">
          {found}/{total}
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {certifications.map((cert, i) => (
          <div
            key={i}
            className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${
              cert.found
                ? "border-[#16A34A]/20 bg-[#16A34A]/5"
                : "border-border/40 bg-background/30"
            }`}
          >
            {cert.found ? (
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#16A34A]" />
            ) : (
              <XCircle className="h-4.5 w-4.5 shrink-0 text-muted-foreground/40" />
            )}
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-medium ${cert.found ? "text-foreground" : "text-muted-foreground"}`}>
                {cert.name}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <ExternalLink className="h-3 w-3 text-muted-foreground/50" />
                <p className="truncate text-xs text-muted-foreground/60">{cert.database}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
