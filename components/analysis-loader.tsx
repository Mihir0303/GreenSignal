"use client"

import { useState, useEffect } from "react"
import { Leaf, Globe, ShieldCheck, Database, BarChart3 } from "lucide-react"

const STEPS = [
  { icon: Globe, label: "Browsing product page...", detail: "Extracting sustainability claims" },
  { icon: Database, label: "Checking certification databases...", detail: "Cross-referencing with EPA, FSC, GOTS, B Corp" },
  { icon: ShieldCheck, label: "Verifying claims...", detail: "Analyzing evidence and certifications" },
  { icon: BarChart3, label: "Computing sustainability score...", detail: "Evaluating across 6 parameters" },
  { icon: Leaf, label: "Generating audit report...", detail: "Compiling findings and recommendations" },
]

export function AnalysisLoader() {
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev < STEPS.length - 1) return prev + 1
        return prev
      })
    }, 1400)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="mx-auto mt-6 flex w-full max-w-md flex-col items-center px-4 sm:mt-10 sm:px-6">
      {/* Animated leaf spinner */}
      <div className="relative mb-8">
        <div className="relative flex h-20 w-20 items-center justify-center">
          {/* Rotating ring */}
          <svg className="absolute inset-0 h-20 w-20 animate-spin" style={{ animationDuration: "3s" }} viewBox="0 0 80 80">
            <circle
              cx="40" cy="40" r="36"
              fill="none"
              stroke="#D4C4A8"
              strokeWidth="3"
              strokeDasharray="226"
              strokeDashoffset="60"
              strokeLinecap="round"
            />
            <circle
              cx="40" cy="40" r="36"
              fill="none"
              stroke="#5C4033"
              strokeWidth="3"
              strokeDasharray="226"
              strokeDashoffset="170"
              strokeLinecap="round"
            />
          </svg>
          {/* Pulsing leaf */}
          <div className="animate-pulse">
            <Leaf className="h-8 w-8 text-primary" />
          </div>
        </div>
      </div>

      {/* Step list */}
      <div className="w-full space-y-3">
        {STEPS.map((step, i) => {
          const Icon = step.icon
          const isActive = i === activeStep
          const isDone = i < activeStep

          return (
            <div
              key={i}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 transition-all duration-500 ${
                isActive
                  ? "border-primary/40 bg-card shadow-sm"
                  : isDone
                  ? "border-border/50 bg-secondary/50 opacity-60"
                  : "border-transparent bg-transparent opacity-30"
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-500 ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : isDone
                    ? "bg-[#4CAF50]/15 text-[#4CAF50]"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {isDone ? (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-medium ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                  {step.label}
                </p>
                {isActive && (
                  <p className="mt-0.5 text-xs text-muted-foreground animate-in fade-in slide-in-from-bottom-1 duration-300">
                    {step.detail}
                  </p>
                )}
              </div>
              {isActive && (
                <div className="flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: "0ms" }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: "150ms" }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: "300ms" }} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
