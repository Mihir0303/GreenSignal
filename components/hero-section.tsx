"use client"

import { useState } from "react"
import { Search, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface HeroSectionProps {
  onAnalyse: (url: string) => void
  isLoading: boolean
  error?: string | null
}

export function HeroSection({ onAnalyse, isLoading, error }: HeroSectionProps) {
  const [url, setUrl] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (url.trim()) {
      onAnalyse(url.trim())
    }
  }

  return (
    <section className="flex flex-col items-center px-4 pb-8 pt-12 text-center sm:px-6 sm:pb-10 sm:pt-16 md:pb-16 md:pt-24">
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm sm:mb-4 sm:px-4 sm:py-1.5 sm:text-sm">
        <span className="inline-block h-2 w-2 rounded-full bg-[#4CAF50]" />
        AI-Powered Sustainability Audit
      </div>

      <h1 className="mx-auto max-w-3xl text-balance text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
        Verify Sustainability Claims in Seconds
      </h1>

      <p className="mx-auto mt-4 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:mt-5 sm:text-base md:text-lg">
        Paste a product or brand URL and let our AI agent cross-reference certifications, flag greenwashing, and deliver a full audit report.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 flex w-full max-w-xl flex-col items-stretch gap-3 sm:mt-10 sm:flex-row sm:gap-0"
      >
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="url"
            placeholder="https://brand.com/product"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="h-13 rounded-lg border-border bg-card pl-12 pr-4 text-base shadow-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-primary/30 sm:rounded-r-none sm:border-r-0"
            disabled={isLoading}
            required
          />
        </div>
        <Button
          type="submit"
          disabled={isLoading || !url.trim()}
          className="h-13 cursor-pointer gap-2 rounded-lg bg-primary px-8 text-base font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md sm:rounded-l-none"
        >
          Analyse
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-4 text-xs text-muted-foreground/70">
        Works with any D2C brand or product page
      </p>

      {/* Error banner */}
      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400">
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}
    </section>
  )
}
