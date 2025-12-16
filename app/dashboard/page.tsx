import { createClient } from "@/lib/supabase/server"
import { LeadDashboard } from "@/components/lead-dashboard"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Only redirect if explicitly not authenticated
  if (!user) {
    redirect("/auth/login")
  }

  return <LeadDashboard />
}

export const dynamic = "force-dynamic"
export const revalidate = 0
