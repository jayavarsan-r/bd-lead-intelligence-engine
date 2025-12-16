export interface Lead {
  id: string
  created_at: string
  updated_at: string
  name: string
  inferred_title: string | null
  seniority: "senior" | "mid" | "junior" | "unknown"
  location: string | null
  company: string
  company_type: "Big Pharma" | "Biotech" | "CRO" | "Academic" | "Unknown"
  company_hq: string | null
  funding_stage: string | null
  email_inferred: string | null
  linkedin_url: string | null
  paper_title: string
  paper_abstract: string | null
  publication_date: string | null
  pmid: string | null
  author_role: "corresponding" | "first" | "other"
  total_score: number
  priority_tier: "HIGH PRIORITY" | "WARM LEAD" | "LONG-TERM NURTURE"
  score_breakdown: ScoreBreakdown
  suggested_action: string | null
  status: "new" | "contacted" | "qualified" | "disqualified"
  notes: string | null
}

export interface ScoreBreakdown {
  role_fit: { score: number; reason: string }
  scientific_intent: { score: number; reason: string }
  company_intent: { score: number; reason: string }
  tech_readiness: { score: number; reason: string }
  location: { score: number; reason: string }
}

export interface PubMedPaper {
  pmid: string
  title: string
  abstract: string
  publication_date: string
  authors: PubMedAuthor[]
}

export interface PubMedAuthor {
  name: string
  affiliation: string
  is_corresponding: boolean
  is_first: boolean
}
