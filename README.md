# BD Lead Intelligence Web Agent

AI-powered lead generation and prioritization system for 3D in-vitro models business development teams.

## Overview

This system identifies and scores commercial leads by analyzing recent scientific publications from PubMed, enriching with company and funding data, and calculating transparent propensity scores based on role fit, scientific intent, company readiness, tech adoption, and location.

## Features

- **Real PubMed Integration**: Automatically collects leads from recent publications on DILI, hepatotoxicity, 3D liver models, and organ-on-chip research
- **Intelligent Enrichment**: Extracts company names, locations, job titles, and funding stages from author affiliations
- **Transparent Scoring**: 0-100 propensity score with detailed breakdowns across 5 weighted factors
- **Professional Dashboard**: Filter, search, sort, and export qualified leads with actionable insights
- **Secure Authentication**: Supabase Auth with Row Level Security for data protection

## Scoring Methodology

### Weighted Factors (0-100 scale)

1. **Role Fit (30%)**: Seniority + function relevance
   - Senior leadership in toxicology/safety = 30 points
   - Mid-level scientists = 10-20 points
   - Junior researchers = 5 points

2. **Scientific Intent (40%)**: Publication recency + topic relevance
   - 2024 paper on DILI + 3D models = 40 points
   - Recent toxicology publication = 20-35 points
   - Older publications = 10-15 points

3. **Company Intent (20%)**: Funding stage + company type
   - Series A/B biotech = 20 points (active buying mode)
   - Big Pharma = 15 points (established budget)
   - Academic = 8 points (grant-dependent)

4. **Tech Readiness (15%)**: Current technology adoption
   - Already using 3D models = 15 points (upsell opportunity)
   - Basic in vitro = 10 points (ready to upgrade)
   - In vivo only = 5 points (requires education)

5. **Location (10%)**: Proximity to biotech hubs
   - Tier 1 hubs (Boston, SF, Basel, San Diego) = 10 points
   - Tier 2 hubs (NYC, Philadelphia, London) = 7-8 points
   - Other locations = 3 points

## Quick Start

### Prerequisites

- Node.js 18+ installed
- Supabase project connected (already configured in this workspace)

### Setup

1. **Run Database Migration**
   - The SQL script `scripts/001_create_leads_schema.sql` will be executed automatically
   - This creates the leads table with proper RLS policies

2. **Create an Account**
   - Navigate to `/auth/sign-up`
   - Create your account and verify your email
   - Sign in at `/auth/login`

3. **Generate Leads**
   - Click "Generate Leads from PubMed" in the dashboard
   - The system will search PubMed for recent publications
   - Leads will be scored and displayed in the table

4. **Filter and Export**
   - Use filters to find high-priority leads
   - Click on any lead to see detailed score breakdown
   - Export to CSV for CRM integration

## Data Sources

### Real Data
- **PubMed API**: 200+ papers from 2023-2025 on liver toxicity, DILI, 3D models
- **Curated Company Database**: Top 100 biotechs with funding stages

### Inferred Data (Clearly Marked)
- **Email addresses**: Pattern-based inference (firstname.lastname@company.com)
- **Job titles**: Extracted from affiliation text patterns
- **LinkedIn URLs**: Constructed search URLs for easy lookup

## Architecture

```
┌─────────────────────────────────────────────────┐
│  STAGE 1: IDENTIFICATION (PubMed API)          │
│  - Search recent publications                   │
│  - Extract corresponding & first authors        │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│  STAGE 2: ENRICHMENT                            │
│  - Parse affiliations → company, location       │
│  - Infer titles, classify seniority            │
│  - Add funding data, generate contact info      │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│  STAGE 3: SCORING                               │
│  - Calculate 5-factor propensity score          │
│  - Generate detailed breakdowns                 │
│  - Assign priority tiers + actions              │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│  STAGE 4: DASHBOARD                             │
│  - View, filter, search leads                   │
│  - Export to CSV                                │
│  - Track engagement status                      │
└─────────────────────────────────────────────────┘
```

## Tech Stack

- **Frontend**: Next.js 16, React 19, TailwindCSS
- **Backend**: Next.js Server Actions, Supabase
- **Database**: PostgreSQL (via Supabase)
- **Auth**: Supabase Auth with RLS
- **Data Source**: PubMed E-utilities API
- **UI Components**: shadcn/ui

## Example: High-Score Lead

```
Dr. Sarah Chen
Director of In Vitro Toxicology @ Insitro (Series D, $743M raised)
Published: "3D HepaRG spheroids for DILI prediction" (Jan 2024)
Location: South San Francisco, CA

Score Breakdown:
✓ Role Fit: 30/30 - Senior leadership in directly relevant function
✓ Scientific Intent: 40/40 - Recent publication on directly relevant topic
✓ Company Intent: 18/20 - Well-funded growth-stage biotech
✓ Tech Readiness: 15/15 - Already using advanced 3D models
✓ Location: 10/10 - Located in tier-1 biotech hub
Total: 92/100 → HIGH PRIORITY

Suggested Action: Immediate personalized outreach
```

## How BD Teams Use This

**Weekly Workflow**:
1. Open dashboard Monday morning
2. Filter for Score ≥80 in target regions
3. Export top 20 leads to CSV
4. Import to CRM (HubSpot/Salesforce)
5. Craft personalized outreach: "I noticed your recent publication on [topic]..."
6. Track engagement and update status

## Data Ethics & Compliance

- ✅ PubMed: Public API, no ToS violations
- ✅ Email Inference: Clearly marked as "INFERRED" in UI
- ✅ LinkedIn: Constructed search URLs only, no scraping
- ✅ Transparency: Full disclosure of real vs. inferred data
- ✅ RLS: Row Level Security protects all data

## Future Enhancements

### Phase 2 (3-6 months)
- LinkedIn Sales Navigator integration
- Conference attendee lists (SOT, ACS, ASCPT)
- CRM two-way sync (HubSpot/Salesforce)
- Email verification service
- Daily automated refresh

### Phase 3 (6-12 months)
- AI-powered email personalization
- Intent signal tracking (job postings, press releases)
- Competitive intelligence
- ROI analytics by score tier
- Multi-channel enrichment

## Support

For questions or issues, please contact jayavarsanr@gmail.com.

## License

Copyright © 2025. All rights reserved.
