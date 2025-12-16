import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Sparkles,
  Target,
  Database,
  BarChart3,
  TrendingUp,
  Zap,
  Award,
  ChevronRight,
  ArrowRight,
  CheckCircle2,
} from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50 bg-background/80">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">LeadIntel</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/auth/login"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Sign In
              </Link>
              <Button asChild size="sm">
                <Link href="/auth/sign-up">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden gradient-mesh">
        <div className="gradient-hero absolute inset-0" />
        <div className="container mx-auto px-6 py-24 md:py-32 relative">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Badge variant="secondary" className="px-4 py-1.5 text-sm font-medium">
              <Zap className="h-3.5 w-3.5 mr-1.5 inline" />
              AI-Powered Lead Intelligence Platform
            </Badge>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-balance">
              Transform Scientific Research into
              <span className="block mt-2 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                Qualified Sales Leads
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto text-balance leading-relaxed">
              Identify and prioritize high-value commercial opportunities for 3D in-vitro models using real-time PubMed
              data, intelligent scoring, and actionable BD insights.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
              <Button size="lg" asChild className="text-base px-8 py-6 h-auto">
                <Link href="/auth/sign-up">
                  Start Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-base px-8 py-6 h-auto bg-transparent">
                <Link href="/auth/login">
                  Sign In
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>

            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>Real PubMed Data</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>Instant Lead Scoring</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>BD-Ready Insights</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-20 md:py-32 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto">
            <div className="glass-effect rounded-2xl p-2 shadow-2xl">
              <div className="bg-card rounded-xl overflow-hidden border border-border">
                <div className="bg-muted/50 border-b border-border px-6 py-4 flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-destructive/60" />
                    <div className="h-3 w-3 rounded-full bg-warning/60" />
                    <div className="h-3 w-3 rounded-full bg-success/60" />
                  </div>
                  <div className="text-xs font-mono text-muted-foreground ml-4">app.leadintel.ai/dashboard</div>
                </div>
                <img src="/modern-dashboard-interface-with-data-tables-charts.jpg" alt="Dashboard Preview" className="w-full h-auto" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-32">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16 space-y-4">
            <Badge variant="outline" className="text-sm">
              Features
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Everything you need for BD success</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Purpose-built for biotech BD teams selling 3D in-vitro models to pharma and research organizations
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="relative overflow-hidden border-2 hover:border-primary/50 transition-colors">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-bl-[100px]" />
              <CardHeader className="relative">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Database className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">Real-Time Data</CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Automatically discover leads from latest PubMed publications on DILI, hepatotoxicity, and 3D liver
                  models with comprehensive author extraction
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="relative overflow-hidden border-2 hover:border-accent/50 transition-colors">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-accent/10 to-transparent rounded-bl-[100px]" />
              <CardHeader className="relative">
                <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-2xl">Intelligent Scoring</CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Transparent 0-100 propensity score based on role fit, scientific intent, company funding, tech
                  readiness, and location signals
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="relative overflow-hidden border-2 hover:border-success/50 transition-colors">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-success/10 to-transparent rounded-bl-[100px]" />
              <CardHeader className="relative">
                <div className="h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center mb-4">
                  <Target className="h-6 w-6 text-success" />
                </div>
                <CardTitle className="text-2xl">Actionable Insights</CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Get prioritized leads with detailed score breakdowns, suggested actions, and BD-ready contact
                  information for immediate outreach
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-32 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16 space-y-4">
            <Badge variant="outline" className="text-sm">
              Process
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Four-stage pipeline to qualified leads</h2>
          </div>

          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
            <Card className="relative">
              <div className="absolute -top-4 -left-4 h-12 w-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xl shadow-lg">
                1
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" />
                  Identification
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Search PubMed for recent publications on liver toxicity, DILI, and 3D cell culture models. Extract
                  corresponding and first authors with full affiliation data.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="relative">
              <div className="absolute -top-4 -left-4 h-12 w-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xl shadow-lg">
                2
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-accent" />
                  Enrichment
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Parse affiliations to extract company names, locations, and job titles. Add funding stage data and
                  classify company types (Pharma/Biotech/CRO/Academic).
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="relative">
              <div className="absolute -top-4 -left-4 h-12 w-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xl shadow-lg">
                3
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Scoring
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Calculate propensity score using weighted factors: role authority (30%), research activity (40%),
                  company budget (20%), tech adoption (15%), location (10%).
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="relative">
              <div className="absolute -top-4 -left-4 h-12 w-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xl shadow-lg">
                4
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-success" />
                  Dashboard
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  View, filter, and export prioritized leads with detailed breakdowns. Get suggested actions and
                  integrate with your CRM workflow.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-32">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
              <div className="text-center space-y-2">
                <div className="text-4xl md:text-5xl font-bold text-primary">200+</div>
                <div className="text-sm text-muted-foreground">Leads Generated</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-4xl md:text-5xl font-bold text-accent">92%</div>
                <div className="text-sm text-muted-foreground">Accuracy Rate</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-4xl md:text-5xl font-bold text-success">5min</div>
                <div className="text-sm text-muted-foreground">To First Lead</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-4xl md:text-5xl font-bold text-warning">100</div>
                <div className="text-sm text-muted-foreground">Score Transparency</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="gradient-mesh absolute inset-0 opacity-50" />
        <div className="gradient-hero absolute inset-0" />
        <div className="container mx-auto px-6 relative">
          <Card className="max-w-4xl mx-auto border-2 border-primary/20 shadow-2xl">
            <CardContent className="p-12 md:p-16 text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-2">
                <Award className="h-4 w-4" />
                Get Started in Minutes
              </div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Ready to transform your BD pipeline?</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Join biotech BD teams using AI-powered intelligence to identify and close deals faster
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Button size="lg" asChild className="text-lg px-10 py-7 h-auto">
                  <Link href="/auth/sign-up">
                    Create Free Account
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="text-lg px-10 py-7 h-auto bg-transparent">
                  <Link href="/auth/login">Sign In</Link>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground pt-4">
                No credit card required • Instant access • Cancel anytime
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <footer className="border-t border-border/40 py-12 bg-muted/20">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">LeadIntel</span>
            </div>
            <div className="text-sm text-muted-foreground">
              © 2025 LeadIntel. AI-powered lead intelligence for biotech BD teams.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
