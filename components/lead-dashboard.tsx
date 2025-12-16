"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { generateLeadsFromPubMed, getLeads, deleteAllLeads } from "@/app/actions/lead-actions"
import type { Lead } from "@/lib/types"
import {
  Search,
  Download,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Users,
  Target,
  BarChart3,
  Trash2,
  ExternalLink,
  Mail,
  Filter,
  Activity,
  Zap,
  Award,
  Building2,
  Briefcase,
  MapPin,
  Calendar,
  FileText,
  LogOut,
  ChevronRight,
  TrendingDown,
  Minus,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export function LeadDashboard() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [minScore, setMinScore] = useState(0)
  const [companyTypeFilter, setCompanyTypeFilter] = useState<string>("all")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const router = useRouter()

  useEffect(() => {
    loadLeads()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [leads, searchQuery, minScore, companyTypeFilter, priorityFilter])

  const loadLeads = async () => {
    setIsLoading(true)
    const result = await getLeads()
    if (result.success) {
      setLeads(result.leads)
    }
    setIsLoading(false)
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    const result = await generateLeadsFromPubMed(3)
    if (result.success) {
      await loadLeads()
    } else {
      alert(result.error || "Failed to generate leads")
    }
    setIsGenerating(false)
  }

  const handleClearAll = async () => {
    if (!confirm("Are you sure you want to delete all leads? This cannot be undone.")) {
      return
    }
    const result = await deleteAllLeads()
    if (result.success) {
      await loadLeads()
    }
  }

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  const applyFilters = () => {
    let filtered = [...leads]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (lead) =>
          lead.name.toLowerCase().includes(query) ||
          lead.company.toLowerCase().includes(query) ||
          lead.location?.toLowerCase().includes(query) ||
          lead.inferred_title?.toLowerCase().includes(query),
      )
    }

    if (minScore > 0) {
      filtered = filtered.filter((lead) => lead.total_score >= minScore)
    }

    if (companyTypeFilter !== "all") {
      filtered = filtered.filter((lead) => lead.company_type === companyTypeFilter)
    }

    if (priorityFilter !== "all") {
      filtered = filtered.filter((lead) => lead.priority_tier === priorityFilter)
    }

    setFilteredLeads(filtered)
  }

  const exportToCSV = () => {
    const headers = [
      "Name",
      "Title",
      "Company",
      "Company Type",
      "Location",
      "Score",
      "Priority",
      "Email",
      "LinkedIn",
      "Paper Title",
      "Pub Date",
    ]

    const rows = filteredLeads.map((lead) => [
      lead.name,
      lead.inferred_title || "",
      lead.company,
      lead.company_type,
      lead.location || "",
      lead.total_score,
      lead.priority_tier,
      lead.email_inferred || "",
      lead.linkedin_url || "",
      lead.paper_title,
      lead.publication_date || "",
    ])

    const csv = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `leads-export-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  const stats = {
    total: leads.length,
    highPriority: leads.filter((l) => l.priority_tier === "HIGH PRIORITY").length,
    warmLeads: leads.filter((l) => l.priority_tier === "WARM LEAD").length,
    avgScore: leads.length > 0 ? Math.round(leads.reduce((sum, l) => sum + l.total_score, 0) / leads.length) : 0,
    recent: leads.filter((l) => {
      const pubYear = l.pub_date ? Number.parseInt(l.pub_date.split("-")[0]) : 0
      return pubYear >= 2024
    }).length,
  }

  const getPriorityColor = (tier: string) => {
    switch (tier) {
      case "HIGH PRIORITY":
        return "bg-green-100 text-green-800 border-green-200"
      case "WARM LEAD":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getScoreGradient = (score: number) => {
    if (score >= 80) return "from-emerald-500 to-green-600"
    if (score >= 60) return "from-amber-500 to-orange-500"
    return "from-slate-500 to-slate-600"
  }

  const getScoreTrend = (score: number) => {
    if (score >= 80) return <TrendingUp className="h-4 w-4 text-emerald-500" />
    if (score >= 60) return <Minus className="h-4 w-4 text-amber-500" />
    return <TrendingDown className="h-4 w-4 text-slate-400" />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <header className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
        <div className="container mx-auto px-6">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Lead Intelligence</h1>
                <p className="text-xs text-slate-400">BD Analytics Platform</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Leads
                  </>
                )}
              </Button>

              <Button onClick={handleSignOut} variant="ghost" className="text-slate-400 hover:text-white">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8 grid gap-4 md:grid-cols-5">
          <Card className="border-white/10 bg-slate-900/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-400">Total Leads</CardTitle>
                <Users className="h-4 w-4 text-blue-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{stats.total}</div>
              <p className="mt-1 text-xs text-slate-500">All qualified contacts</p>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-gradient-to-br from-emerald-500/10 to-green-600/10 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-emerald-400">High Priority</CardTitle>
                <Target className="h-4 w-4 text-emerald-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{stats.highPriority}</div>
              <p className="mt-1 text-xs text-emerald-500">Score ≥80 • Ready to engage</p>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-gradient-to-br from-amber-500/10 to-orange-500/10 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-amber-400">Warm Leads</CardTitle>
                <Activity className="h-4 w-4 text-amber-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{stats.warmLeads}</div>
              <p className="mt-1 text-xs text-amber-500">Score 60-79 • Nurture sequence</p>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-slate-900/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-400">Avg Score</CardTitle>
                <BarChart3 className="h-4 w-4 text-purple-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{stats.avgScore}</div>
              <Progress value={stats.avgScore} className="mt-2 h-1" />
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-slate-900/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-400">2024 Pubs</CardTitle>
                <Zap className="h-4 w-4 text-blue-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{stats.recent}</div>
              <p className="mt-1 text-xs text-slate-500">Recent publications</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6 border-white/10 bg-slate-900/50 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 items-center gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search by name, company, location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="border-white/10 bg-slate-800/50 pl-10 text-white placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select value={minScore.toString()} onValueChange={(v) => setMinScore(Number(v))}>
                  <SelectTrigger className="w-[160px] border-white/10 bg-slate-800/50 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">All Scores</SelectItem>
                    <SelectItem value="80">High (≥80)</SelectItem>
                    <SelectItem value="60">Warm (≥60)</SelectItem>
                    <SelectItem value="40">Long-term (≥40)</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={companyTypeFilter} onValueChange={setCompanyTypeFilter}>
                  <SelectTrigger className="w-[160px] border-white/10 bg-slate-800/50 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Companies</SelectItem>
                    <SelectItem value="Big Pharma">Big Pharma</SelectItem>
                    <SelectItem value="Biotech">Biotech</SelectItem>
                    <SelectItem value="CRO">CRO</SelectItem>
                    <SelectItem value="Academic">Academic</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-[160px] border-white/10 bg-slate-800/50 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="HIGH PRIORITY">High Priority</SelectItem>
                    <SelectItem value="WARM LEAD">Warm Lead</SelectItem>
                    <SelectItem value="LONG-TERM NURTURE">Long-term</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  onClick={exportToCSV}
                  variant="outline"
                  className="border-white/10 bg-slate-800/50 text-white hover:bg-slate-800"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>

                {leads.length > 0 && (
                  <Button
                    onClick={handleClearAll}
                    variant="outline"
                    className="border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Clear All
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
              <Filter className="h-4 w-4" />
              Showing {filteredLeads.length} of {leads.length} leads
            </div>
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-slate-900/50 backdrop-blur-sm">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex h-96 items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
              </div>
            ) : filteredLeads.length === 0 ? (
              <div className="flex h-96 flex-col items-center justify-center gap-4">
                <Target className="h-16 w-16 text-slate-700" />
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-white">No leads found</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {leads.length === 0
                      ? "Click 'Generate Leads' to start discovering qualified prospects"
                      : "Try adjusting your filters to see more results"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-transparent">
                      <TableHead className="text-slate-400">Rank</TableHead>
                      <TableHead className="text-slate-400">Score</TableHead>
                      <TableHead className="text-slate-400">Lead</TableHead>
                      <TableHead className="text-slate-400">Company</TableHead>
                      <TableHead className="text-slate-400">Location</TableHead>
                      <TableHead className="text-slate-400">Publication</TableHead>
                      <TableHead className="text-slate-400">Priority</TableHead>
                      <TableHead className="text-right text-slate-400">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLeads.map((lead, index) => (
                      <TableRow
                        key={lead.id}
                        className="cursor-pointer border-white/5 transition-colors hover:bg-slate-800/50"
                        onClick={() => setSelectedLead(lead)}
                      >
                        <TableCell className="font-mono text-sm text-slate-500">#{index + 1}</TableCell>

                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              {getScoreTrend(lead.total_score)}
                              <div
                                className={`flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br ${getScoreGradient(lead.total_score)}`}
                              >
                                <span className="text-sm font-bold text-white">{lead.total_score}</span>
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <div className="font-semibold text-white">{lead.name}</div>
                            <div className="flex items-center gap-1 text-xs text-slate-400">
                              <Briefcase className="h-3 w-3" />
                              {lead.inferred_title || "Researcher"}
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <div className="font-medium text-white">{lead.company}</div>
                            <Badge
                              variant="secondary"
                              className="w-fit border-white/10 bg-slate-800 text-xs text-slate-300"
                            >
                              {lead.company_type}
                            </Badge>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-slate-300">
                            <MapPin className="h-3 w-3 text-slate-500" />
                            {lead.location || "Unknown"}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="max-w-xs">
                            <div className="truncate text-sm text-slate-300">{lead.paper_title}</div>
                            <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                              <Calendar className="h-3 w-3" />
                              {lead.pub_date}
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge className={getPriorityColor(lead.priority_tier)}>{lead.priority_tier}</Badge>
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {lead.email_inferred && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0 text-slate-400 hover:text-white"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  window.location.href = `mailto:${lead.email_inferred}`
                                }}
                              >
                                <Mail className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-white"
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedLead(lead)
                              }}
                            >
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={!!selectedLead} onOpenChange={() => setSelectedLead(null)}>
        <DialogContent className="max-w-3xl border-white/10 bg-slate-900 text-white">
          {selectedLead && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <DialogTitle className="text-2xl font-bold">{selectedLead.name}</DialogTitle>
                    <DialogDescription className="mt-2 text-slate-400">
                      {selectedLead.inferred_title || "Researcher"} at {selectedLead.company}
                    </DialogDescription>
                  </div>
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br ${getScoreGradient(selectedLead.total_score)}`}
                  >
                    <div className="text-center">
                      <div className="text-2xl font-bold">{selectedLead.total_score}</div>
                      <div className="text-xs opacity-80">Score</div>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="mt-6 space-y-6">
                {/* Contact & Company Info */}
                <div className="grid gap-4 md:grid-cols-2">
                  <Card className="border-white/10 bg-slate-800/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm text-slate-400">Contact Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {selectedLead.email_inferred && (
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-slate-500" />
                          <a href={`mailto:${selectedLead.email_inferred}`} className="text-blue-400 hover:underline">
                            {selectedLead.email_inferred}
                          </a>
                          <Badge variant="secondary" className="text-xs">
                            Inferred
                          </Badge>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-slate-500" />
                        <span className="text-slate-300">{selectedLead.location || "Unknown"}</span>
                      </div>
                      {selectedLead.linkedin_url && (
                        <div className="flex items-center gap-2 text-sm">
                          <ExternalLink className="h-4 w-4 text-slate-500" />
                          <a
                            href={selectedLead.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:underline"
                          >
                            LinkedIn Profile
                          </a>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="border-white/10 bg-slate-800/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm text-slate-400">Company Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Building2 className="h-4 w-4 text-slate-500" />
                        <span className="text-slate-300">{selectedLead.company}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Award className="h-4 w-4 text-slate-500" />
                        <Badge variant="secondary">{selectedLead.company_type}</Badge>
                      </div>
                      {selectedLead.funding_stage && (
                        <div className="flex items-center gap-2 text-sm">
                          <TrendingUp className="h-4 w-4 text-slate-500" />
                          <span className="text-slate-300">{selectedLead.funding_stage}</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Publication Info */}
                <Card className="border-white/10 bg-slate-800/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-slate-400">Recent Publication</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-3">
                      <FileText className="mt-1 h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-medium text-white">{selectedLead.paper_title}</p>
                        <p className="mt-1 text-sm text-slate-400">Published: {selectedLead.pub_date}</p>
                        {selectedLead.pmid && (
                          <a
                            href={`https://pubmed.ncbi.nlm.nih.gov/${selectedLead.pmid}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-sm text-blue-400 hover:underline"
                          >
                            View on PubMed
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Score Breakdown */}
                <Card className="border-white/10 bg-slate-800/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-slate-400">Propensity Score Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {selectedLead.score_breakdown &&
                      Object.entries(selectedLead.score_breakdown).map(([key, value]: [string, any]) => (
                        <div key={key}>
                          <div className="mb-2 flex items-center justify-between text-sm">
                            <span className="font-medium capitalize text-white">{key.replace(/_/g, " ")}</span>
                            <span className="text-slate-300">{value.score} pts</span>
                          </div>
                          <Progress value={(value.score / 40) * 100} className="h-2" />
                          <p className="mt-1 text-xs text-slate-400">{value.reason}</p>
                        </div>
                      ))}
                  </CardContent>
                </Card>

                {/* Action Recommendation */}
                <Card className="border-blue-500/20 bg-blue-500/10">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-blue-400">Recommended Action</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-white">{selectedLead.action}</p>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
