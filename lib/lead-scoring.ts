import type { ScoreBreakdown } from "./types"

export function calculateRoleFitScore(
  seniority: string,
  inferredTitle: string | null,
): { score: number; reason: string } {
  const title = (inferredTitle || "").toLowerCase()

  if (seniority === "senior") {
    const relevantFunctions = ["toxicology", "safety", "preclinical", "translational medicine", "in vitro"]
    const hasRelevantFunction = relevantFunctions.some((func) => title.includes(func))

    if (hasRelevantFunction) {
      return { score: 30, reason: "Senior leadership in directly relevant function" }
    }
    return { score: 25, reason: "Senior leadership role" }
  }

  if (seniority === "mid") {
    const relevantFunctions = ["toxicology", "dmpk", "safety", "in vitro", "biology"]
    const hasRelevantFunction = relevantFunctions.some((func) => title.includes(func))

    if (hasRelevantFunction) {
      return { score: 20, reason: "Senior IC in relevant function" }
    }
    return { score: 15, reason: "Mid-level scientist" }
  }

  if (seniority === "junior") {
    return { score: 5, reason: "Junior researcher (limited authority)" }
  }

  return { score: 10, reason: "Role unclear" }
}

export function calculateScientificIntentScore(
  publicationDate: string | null,
  paperTitle: string,
  paperAbstract: string | null,
): { score: number; reason: string } {
  const pubYear = publicationDate ? Number.parseInt(publicationDate.split("-")[0]) : 2023
  const content = `${paperTitle} ${paperAbstract || ""}`.toLowerCase()

  // Relevance keywords
  const directKeywords = ["liver injury", "dili", "hepatotoxicity", "liver toxicity"]
  const techKeywords = ["3d", "organoid", "spheroid", "organ-on-chip", "microphysiological"]
  const safetyKeywords = ["toxicology", "safety assessment", "preclinical", "nam"]

  const isDirect = directKeywords.some((kw) => content.includes(kw))
  const isTech = techKeywords.some((kw) => content.includes(kw))
  const isSafety = safetyKeywords.some((kw) => content.includes(kw))

  if (pubYear >= 2024) {
    if (isDirect && isTech) {
      return { score: 40, reason: "Recent publication on directly relevant topic" }
    } else if (isDirect) {
      return { score: 35, reason: "Recent publication on liver toxicity" }
    } else if (isTech && isSafety) {
      return { score: 30, reason: "Recent publication on 3D safety models" }
    } else if (isSafety) {
      return { score: 25, reason: "Recent publication on toxicology" }
    }
    return { score: 20, reason: "Recent relevant publication" }
  } else if (pubYear >= 2023) {
    if (isDirect && isTech) {
      return { score: 30, reason: "2023 publication on directly relevant topic" }
    } else if (isDirect || (isTech && isSafety)) {
      return { score: 20, reason: "2023 publication on relevant topic" }
    }
    return { score: 15, reason: "2023 publication on related topic" }
  }

  return { score: 10, reason: "Older publication (lower priority)" }
}

export function calculateCompanyIntentScore(
  companyType: string,
  fundingStage: string | null,
): { score: number; reason: string } {
  const stage = (fundingStage || "").toLowerCase()

  if (stage.includes("series a") || stage.includes("series b")) {
    return { score: 20, reason: "Recently funded biotech (active buying mode)" }
  } else if (stage.includes("series c") || stage.includes("series d")) {
    return { score: 18, reason: "Well-funded growth-stage biotech" }
  } else if (stage.includes("public")) {
    if (companyType === "Big Pharma") {
      return { score: 15, reason: "Large pharma (established budget)" }
    }
    return { score: 16, reason: "Public biotech (strong financials)" }
  } else if (companyType === "Big Pharma") {
    return { score: 15, reason: "Big Pharma (consistent budget)" }
  } else if (companyType === "CRO") {
    return { score: 12, reason: "CRO (service provider expansion)" }
  } else if (companyType === "Academic") {
    return { score: 8, reason: "Academic institution (grant-dependent)" }
  }

  return { score: 10, reason: "Biotech company (likely funded)" }
}

export function calculateTechReadinessScore(
  paperTitle: string,
  paperAbstract: string | null,
): { score: number; reason: string } {
  const content = `${paperTitle} ${paperAbstract || ""}`.toLowerCase()

  const advancedTech = ["3d culture", "organoid", "spheroid", "organ-on-chip", "microphysiological", "bioprinted"]
  const basicInVitro = ["in vitro", "cell culture", "hepatocyte"]
  const inVivoOnly = ["in vivo", "animal model", "mouse model"]

  if (advancedTech.some((kw) => content.includes(kw))) {
    return { score: 15, reason: "Already using advanced 3D models (upsell opportunity)" }
  } else if (basicInVitro.some((kw) => content.includes(kw))) {
    return { score: 10, reason: "Uses basic in vitro (ready to upgrade to 3D)" }
  } else if (inVivoOnly.some((kw) => content.includes(kw))) {
    return { score: 5, reason: "Traditional in vivo focus (requires education)" }
  }

  return { score: 8, reason: "Technology approach unclear" }
}

export function calculateLeadScore(
  seniority: string,
  inferredTitle: string | null,
  publicationDate: string | null,
  paperTitle: string,
  paperAbstract: string | null,
  companyType: string,
  fundingStage: string | null,
  location: string | null,
  companyHq: string | null,
): { total: number; breakdown: ScoreBreakdown; tier: string; action: string } {
  const roleFit = calculateRoleFitScore(seniority, inferredTitle)
  const scientificIntent = calculateScientificIntentScore(publicationDate, paperTitle, paperAbstract)
  const companyIntent = calculateCompanyIntentScore(companyType, fundingStage)
  const techReadiness = calculateTechReadinessScore(paperTitle, paperAbstract)

  const locationScore = calculateLocationScoreInternal(location, companyHq)

  const total = Math.min(
    100,
    roleFit.score + scientificIntent.score + companyIntent.score + techReadiness.score + locationScore.score,
  )

  let tier: "HIGH PRIORITY" | "WARM LEAD" | "LONG-TERM NURTURE"
  let action: string

  if (total >= 80) {
    tier = "HIGH PRIORITY"
    action = "Immediate outreach - personalized email + LinkedIn"
  } else if (total >= 60) {
    tier = "WARM LEAD"
    action = "Add to nurture sequence"
  } else {
    tier = "LONG-TERM NURTURE"
    action = "Quarterly newsletter + content marketing"
  }

  return {
    total,
    tier,
    action,
    breakdown: {
      role_fit: roleFit,
      scientific_intent: scientificIntent,
      company_intent: companyIntent,
      tech_readiness: techReadiness,
      location: locationScore,
    },
  }
}

function calculateLocationScoreInternal(
  location: string | null,
  companyHq: string | null,
): { score: number; reason: string } {
  const searchText = `${location || ""} ${companyHq || ""}`.toLowerCase()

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
