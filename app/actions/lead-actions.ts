"use server"

import { createClient } from "@/lib/supabase/server"
import { collectLeadsFromPubMed } from "@/lib/pubmed-api"
import {
  extractCompanyFromAffiliation,
  extractLocationFromAffiliation,
  inferTitle,
  classifySeniority,
  classifyCompanyType,
  getFundingStage,
  inferEmail,
  constructLinkedInUrl,
} from "@/lib/lead-enrichment"
import { calculateLeadScore } from "@/lib/lead-scoring"
import type { Lead } from "@/lib/types"
import { revalidatePath } from "next/cache"

export async function generateLeadsFromPubMed(queriesCount = 3) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      console.error("[v0] Auth error in generateLeadsFromPubMed:", authError)
      return { success: false, error: "Not authenticated" }
    }

    console.log("[v0] Starting lead generation for user:", user.id)

    // Fetch papers from PubMed
    const papers = await collectLeadsFromPubMed(queriesCount)

    console.log("[v0] Collected papers from PubMed:", papers.length)

    if (papers.length === 0) {
      return { success: false, error: "No papers found" }
    }

    // Process each paper and extract leads
    const leadsToInsert = []

    for (const paper of papers) {
      // Focus on corresponding and first authors
      const priorityAuthors = paper.authors.filter((author) => author.is_corresponding || author.is_first)

      for (const author of priorityAuthors) {
        if (!author.name || !author.affiliation) continue

        // Enrich author data
        const company = extractCompanyFromAffiliation(author.affiliation)
        const location = extractLocationFromAffiliation(author.affiliation)
        const inferredTitle = inferTitle(author.affiliation)
        const seniority = classifySeniority(inferredTitle, author.affiliation)
        const companyType = classifyCompanyType(company)
        const fundingStage = getFundingStage(company)
        const emailInferred = inferEmail(author.name, company)
        const linkedinUrl = constructLinkedInUrl(author.name, company)

        // Calculate score
        const scoreResult = calculateLeadScore(
          seniority,
          inferredTitle,
          paper.publication_date,
          paper.title,
          paper.abstract,
          companyType,
          fundingStage,
          location,
          location,
        )

        leadsToInsert.push({
          name: author.name,
          inferred_title: inferredTitle,
          seniority,
          location,
          company,
          company_type: companyType,
          company_hq: location,
          funding_stage: fundingStage,
          email_inferred: emailInferred,
          linkedin_url: linkedinUrl,
          paper_title: paper.title,
          paper_abstract: paper.abstract,
          publication_date: paper.publication_date,
          pmid: paper.pmid,
          author_role: author.is_corresponding ? "corresponding" : "first",
          total_score: scoreResult.total,
          priority_tier: scoreResult.tier,
          score_breakdown: scoreResult.breakdown,
          suggested_action: scoreResult.action,
          status: "new",
        })
      }
    }

    console.log("[v0] Inserting leads into database:", leadsToInsert.length)

    // Insert leads into database
    const { data, error } = await supabase.from("leads").insert(leadsToInsert).select()

    if (error) {
      console.error("[v0] Database insert error:", error)
      return { success: false, error: error.message }
    }

    console.log("[v0] Successfully inserted leads:", data?.length)

    revalidatePath("/dashboard")

    return {
      success: true,
      count: data?.length || 0,
      message: `Successfully generated ${data?.length || 0} leads from ${papers.length} papers`,
    }
  } catch (error) {
    console.error("[v0] Generate leads error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function getLeads(filters?: {
  minScore?: number
  search?: string
  companyType?: string
  priorityTier?: string
  status?: string
}) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: "Not authenticated", leads: [] }
    }

    let query = supabase.from("leads").select("*").order("total_score", { ascending: false })

    if (filters?.minScore) {
      query = query.gte("total_score", filters.minScore)
    }

    if (filters?.companyType) {
      query = query.eq("company_type", filters.companyType)
    }

    if (filters?.priorityTier) {
      query = query.eq("priority_tier", filters.priorityTier)
    }

    if (filters?.status) {
      query = query.eq("status", filters.status)
    }

    const { data, error } = await query

    if (error) {
      return { success: false, error: error.message, leads: [] }
    }

    // Apply search filter client-side for flexibility
    let leads = data || []
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase()
      leads = leads.filter(
        (lead) =>
          lead.name.toLowerCase().includes(searchLower) ||
          lead.company.toLowerCase().includes(searchLower) ||
          (lead.location && lead.location.toLowerCase().includes(searchLower)) ||
          (lead.inferred_title && lead.inferred_title.toLowerCase().includes(searchLower)),
      )
    }

    return { success: true, leads: leads as Lead[] }
  } catch (error) {
    console.error("[v0] Get leads error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      leads: [],
    }
  }
}

export async function updateLeadStatus(
  leadId: string,
  status: "new" | "contacted" | "qualified" | "disqualified",
  notes?: string,
) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: "Not authenticated" }
    }

    const { error } = await supabase.from("leads").update({ status, notes }).eq("id", leadId)

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function deleteAllLeads() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: "Not authenticated" }
    }

    const { error } = await supabase.from("leads").delete().neq("id", "00000000-0000-0000-0000-000000000000") // Delete all

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}
