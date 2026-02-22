export type ClaimStatus = "verified" | "unverified" | "misleading"
export type Verdict = "Approved" | "Conditional" | "Rejected"

export interface Claim {
  claim: string
  status: ClaimStatus
  source: string
  detail: string
}

export interface CertificationCheck {
  name: string
  found: boolean
  database: string
}

export interface RedFlag {
  title: string
  description: string
  severity: "high" | "medium" | "low"
}

export interface ScoreBreakdown {
  parameter: string
  score: number
  maxScore: number
  color: string
}

export interface Recommendation {
  verdict: Verdict
  score: number
  reasons: string[]
  summary: string
}

export interface Report {
  brandName: string
  url: string
  claims: Claim[]
  certifications: CertificationCheck[]
  redFlags: RedFlag[]
  sustainabilityScore: number
  scoreBreakdown: ScoreBreakdown[]
  recommendation: Recommendation
}

export function generateMockReport(url: string): Report {
  const domain = (() => {
    try {
      return new URL(url).hostname.replace("www.", "")
    } catch {
      return url
    }
  })()

  const score = 62

  return {
    brandName: domain.split(".")[0].charAt(0).toUpperCase() + domain.split(".")[0].slice(1),
    url,
    claims: [
      {
        claim: "100% Organic Cotton",
        status: "verified",
        source: "GOTS (Global Organic Textile Standard)",
        detail: "Certificate #GOTS-2024-78432 verified with valid expiry date of Dec 2026.",
      },
      {
        claim: "Carbon Neutral Operations",
        status: "unverified",
        source: "Self-declared",
        detail: "No third-party carbon offset certificates found. No PAS 2060 compliance evidence.",
      },
      {
        claim: "Plastic-Free Packaging",
        status: "verified",
        source: "FSC Certification",
        detail: "FSC-certified packaging materials confirmed. Chain of custody certification #FSC-C123456.",
      },
      {
        claim: "Vegan & Cruelty-Free",
        status: "verified",
        source: "Leaping Bunny / PETA",
        detail: "Listed in both Leaping Bunny and PETA cruelty-free databases as of Jan 2026.",
      },
      {
        claim: "Zero Waste to Landfill",
        status: "misleading",
        source: "Company Sustainability Report 2025",
        detail: "Claim references manufacturing only, not distribution or retail waste. Scope is narrower than implied.",
      },
      {
        claim: "Ethically Sourced Materials",
        status: "unverified",
        source: "No external verification",
        detail: "No Fair Trade, SA8000 or WRAP certifications found. Supply chain transparency data is insufficient.",
      },
    ],
    certifications: [
      { name: "GOTS (Organic Textile)", found: true, database: "global-standard.org" },
      { name: "FSC (Forest Stewardship)", found: true, database: "fsc.org/en/certificate-check" },
      { name: "B Corp Certification", found: false, database: "bcorporation.net" },
      { name: "Fair Trade Certified", found: false, database: "fairtradecertified.org" },
      { name: "Leaping Bunny (Cruelty-Free)", found: true, database: "leapingbunny.org" },
      { name: "OEKO-TEX Standard 100", found: true, database: "oeko-tex.com" },
      { name: "Bluesign System Partner", found: false, database: "bluesign.com" },
      { name: "Cradle to Cradle Certified", found: false, database: "c2ccertified.org" },
    ],
    redFlags: [
      {
        title: "Vague Carbon Neutrality Claim",
        description: "The brand claims 'carbon neutral operations' without providing third-party verification, offset details, or PAS 2060 compliance documentation.",
        severity: "high",
      },
      {
        title: "Misleading Scope on Zero Waste",
        description: "Zero waste claim applies only to manufacturing, excluding packaging, distribution, and retail operations. This narrow scope is not disclosed to consumers.",
        severity: "high",
      },
      {
        title: "No Supply Chain Transparency",
        description: "Ethical sourcing claims lack verifiable supply chain data. No Tier 2/3 supplier disclosures, factory audit results, or worker welfare certifications.",
        severity: "medium",
      },
      {
        title: "Inconsistent Reporting Period",
        description: "Sustainability claims reference data from different years (2023-2025) without a unified reporting framework.",
        severity: "low",
      },
    ],
    sustainabilityScore: score,
    scoreBreakdown: [
      { parameter: "Materials & Sourcing", score: 18, maxScore: 25, color: "#4CAF50" },
      { parameter: "Certifications", score: 14, maxScore: 20, color: "#2196F3" },
      { parameter: "Carbon & Energy", score: 8, maxScore: 20, color: "#FF9800" },
      { parameter: "Waste & Packaging", score: 10, maxScore: 15, color: "#9C7A4D" },
      { parameter: "Supply Chain Ethics", score: 5, maxScore: 10, color: "#E57373" },
      { parameter: "Transparency & Reporting", score: 7, maxScore: 10, color: "#7E57C2" },
    ],
    recommendation: {
      verdict: "Conditional",
      score,
      reasons: [
        "Strong material certifications (GOTS, FSC) support core product claims.",
        "Carbon neutrality claim lacks third-party verification -- requires offset documentation.",
        "Zero waste scope is misleadingly narrow and needs correction or clarification.",
        "Supply chain ethics scoring is below threshold due to missing certifications.",
        "Recommend approval contingent on resolving carbon and supply chain transparency issues within 90 days.",
      ],
      summary: "This product demonstrates genuine commitment to sustainable materials but falls short on carbon transparency and supply chain ethics. Conditional approval recommended pending verification of outstanding claims.",
    },
  }
}
