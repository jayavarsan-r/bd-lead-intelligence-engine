// Company classification database
const COMPANY_DATABASE = {
  "Big Pharma": [
    "pfizer",
    "merck",
    "novartis",
    "roche",
    "gsk",
    "glaxosmithkline",
    "astrazeneca",
    "bristol myers squibb",
    "bms",
    "johnson & johnson",
    "eli lilly",
    "abbvie",
    "takeda",
    "bayer",
    "boehringer ingelheim",
    "sanofi",
    "amgen",
    "gilead",
    "biogen",
  ],
  CRO: [
    "charles river",
    "wuxi apptec",
    "covance",
    "evotec",
    "envigo",
    "eurofins",
    "iqvia",
    "pra health",
    "ppd",
    "icon",
    "parexel",
  ],
}

// Funding database (curated sample data)
const FUNDING_DATABASE: Record<string, { stage: string; amount?: string }> = {
  "recursion pharmaceuticals": { stage: "Public", amount: "$500M IPO" },
  insitro: { stage: "Series D", amount: "$400M" },
  "ginkgo bioworks": { stage: "Public", amount: "$1.5B IPO" },
  "celsius therapeutics": { stage: "Series C", amount: "$85M" },
  "arsenal biosciences": { stage: "Series C", amount: "$85M" },
  "mammoth biosciences": { stage: "Series D", amount: "$195M" },
  "vir biotechnology": { stage: "Public" },
  "denali therapeutics": { stage: "Public" },
  "relay therapeutics": { stage: "Public" },
  alector: { stage: "Public" },
}

const TITLE_PATTERNS = {
  senior: [
    /director/i,
    /vp|vice president/i,
    /head of/i,
    /chief/i,
    /principal scientist/i,
    /senior scientist/i,
    /professor/i,
    /ceo|cto|cso/i,
  ],
  mid: [/scientist/i, /associate director/i, /lead scientist/i, /group leader/i, /research lead/i],
  junior: [/research associate/i, /phd student|graduate student/i, /postdoctoral|postdoc/i, /phd candidate/i],
}

const BIOTECH_HUBS = {
  tier1: {
    boston: 10,
    cambridge: 10,
    "cambridge ma": 10,
    "san francisco": 10,
    "south san francisco": 10,
    ssf: 10,
    basel: 10,
    "san diego": 10,
  },
  tier2: {
    "new york": 8,
    philadelphia: 8,
    seattle: 8,
    oxford: 8,
    london: 8,
    zurich: 7,
    "cambridge uk": 8,
  },
  tier3: {
    "research triangle park": 6,
    rtp: 6,
    boulder: 6,
    austin: 6,
    chicago: 5,
    "la jolla": 7,
  },
}

export function extractCompanyFromAffiliation(affiliation: string): string {
  if (!affiliation) return "Unknown"

  // Remove common prefixes
  const cleaned = affiliation
    .replace(/^Department of.*?,/i, "")
    .replace(/^Division of.*?,/i, "")
    .trim()

  // Extract company name (typically first entity before comma)
  const parts = cleaned.split(",")
  return parts[0].trim() || "Unknown"
}

export function extractLocationFromAffiliation(affiliation: string): string | null {
  if (!affiliation) return null

  // Common patterns: "Company, City, State, Country" or "University of City, City, Country"
  const parts = affiliation.split(",").map((p) => p.trim())

  if (parts.length >= 2) {
    // Typically city is second or third to last
    const possibleCity = parts[parts.length - 2]
    const possibleCountry = parts[parts.length - 1]

    return `${possibleCity}, ${possibleCountry}`
  }

  return null
}

export function inferTitle(affiliation: string): string | null {
  if (!affiliation) return null

  // Look for title patterns in affiliation
  const lowerAffiliation = affiliation.toLowerCase()

  for (const [level, patterns] of Object.entries(TITLE_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(affiliation)) {
        const match = affiliation.match(pattern)
        if (match) {
          // Try to extract surrounding context
          const startIndex = Math.max(0, match.index! - 20)
          const endIndex = Math.min(affiliation.length, match.index! + match[0].length + 30)
          return affiliation.substring(startIndex, endIndex).trim()
        }
      }
    }
  }

  return null
}

export function classifySeniority(title: string | null, affiliation: string): "senior" | "mid" | "junior" | "unknown" {
  const text = `${title || ""} ${affiliation}`.toLowerCase()

  for (const [level, patterns] of Object.entries(TITLE_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        return level as "senior" | "mid" | "junior"
      }
    }
  }

  return "unknown"
}

export function classifyCompanyType(company: string): "Big Pharma" | "Biotech" | "CRO" | "Academic" | "Unknown" {
  const lowerCompany = company.toLowerCase()

  // Check against known databases
  if (COMPANY_DATABASE["Big Pharma"].some((pharma) => lowerCompany.includes(pharma))) {
    return "Big Pharma"
  }

  if (COMPANY_DATABASE["CRO"].some((cro) => lowerCompany.includes(cro))) {
    return "CRO"
  }

  // Check for academic indicators
  if (
    lowerCompany.includes("university") ||
    lowerCompany.includes("institute") ||
    lowerCompany.includes("hospital") ||
    lowerCompany.includes("medical center") ||
    lowerCompany.includes("college")
  ) {
    return "Academic"
  }

  // Default to Biotech for others
  if (lowerCompany !== "unknown") {
    return "Biotech"
  }

  return "Unknown"
}

export function getFundingStage(company: string): string | null {
  const lowerCompany = company.toLowerCase()

  for (const [key, value] of Object.entries(FUNDING_DATABASE)) {
    if (lowerCompany.includes(key)) {
      return value.stage + (value.amount ? ` (${value.amount})` : "")
    }
  }

  return null
}

export function inferEmail(name: string, company: string): string | null {
  if (!name || !company || company === "Unknown") return null

  // Extract domain from company name
  const domain = company
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)[0]

  // Parse name
  const nameParts = name.trim().split(/\s+/)
  if (nameParts.length < 2) return null

  const firstName = nameParts[0].toLowerCase()
  const lastName = nameParts[nameParts.length - 1].toLowerCase()

  // Most common pattern in biotech
  return `${firstName}.${lastName}@${domain}.com`
}

export function constructLinkedInUrl(name: string, company: string): string {
  const searchQuery = encodeURIComponent(`${name} ${company}`)
  return `https://www.linkedin.com/search/results/people/?keywords=${searchQuery}`
}

export function calculateLocationScore(
  location: string | null,
  companyHq: string | null,
): { score: number; reason: string } {
  const searchText = `${location || ""} ${companyHq || ""}`.toLowerCase()

  for (const [hub, score] of Object.entries(BIOTECH_HUBS.tier1)) {
    if (searchText.includes(hub)) {
      return { score, reason: `Located in tier-1 biotech hub: ${hub}` }
    }
  }

  for (const [hub, score] of Object.entries(BIOTECH_HUBS.tier2)) {
    if (searchText.includes(hub)) {
      return { score, reason: `Located in tier-2 biotech hub: ${hub}` }
    }
  }

  for (const [hub, score] of Object.entries(BIOTECH_HUBS.tier3)) {
    if (searchText.includes(hub)) {
      return { score, reason: `Located in emerging biotech hub: ${hub}` }
    }
  }

  return { score: 3, reason: "Not in major biotech hub" }
}
