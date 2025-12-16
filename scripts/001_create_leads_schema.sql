-- Create leads table for storing identified prospects
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  
  -- Person data
  name text not null,
  inferred_title text,
  seniority text check (seniority in ('senior', 'mid', 'junior', 'unknown')),
  location text,
  
  -- Company data
  company text not null,
  company_type text check (company_type in ('Big Pharma', 'Biotech', 'CRO', 'Academic', 'Unknown')),
  company_hq text,
  funding_stage text,
  
  -- Contact data (inferred)
  email_inferred text,
  linkedin_url text,
  
  -- Publication data
  paper_title text not null,
  paper_abstract text,
  publication_date date,
  pmid text,
  author_role text check (author_role in ('corresponding', 'first', 'other')),
  
  -- Scoring data
  total_score integer check (total_score >= 0 and total_score <= 100),
  priority_tier text check (priority_tier in ('HIGH PRIORITY', 'WARM LEAD', 'LONG-TERM NURTURE')),
  
  -- Score breakdown (stored as JSONB for flexibility)
  score_breakdown jsonb,
  
  -- Suggested action
  suggested_action text,
  
  -- Status tracking
  status text default 'new' check (status in ('new', 'contacted', 'qualified', 'disqualified')),
  notes text
);

-- Create index for common queries
create index if not exists idx_leads_score on public.leads(total_score desc);
create index if not exists idx_leads_company on public.leads(company);
create index if not exists idx_leads_tier on public.leads(priority_tier);
create index if not exists idx_leads_status on public.leads(status);
create index if not exists idx_leads_created on public.leads(created_at desc);

-- Enable RLS
alter table public.leads enable row level security;

-- Allow read access to all authenticated users
create policy "Allow authenticated users to view leads"
  on public.leads for select
  using (auth.role() = 'authenticated');

-- Allow insert for authenticated users
create policy "Allow authenticated users to insert leads"
  on public.leads for insert
  with check (auth.role() = 'authenticated');

-- Allow update for authenticated users
create policy "Allow authenticated users to update leads"
  on public.leads for update
  using (auth.role() = 'authenticated');

-- Allow delete for authenticated users
create policy "Allow authenticated users to delete leads"
  on public.leads for delete
  using (auth.role() = 'authenticated');

-- Create a function to update the updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Create trigger to automatically update updated_at
create trigger update_leads_updated_at
  before update on public.leads
  for each row
  execute function update_updated_at_column();
