import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { BloodInventoryChart } from "@/components/dashboard/blood-inventory-chart"
import { EmergencyRequests } from "@/components/dashboard/emergency-requests"
import { QuickActions } from "@/components/dashboard/quick-actions"

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        <main className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <StatsCards />
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <BloodInventoryChart />
                <EmergencyRequests />
              </div>
              <RecentActivity />
            </div>
            <div className="lg:col-span-1">
              <QuickActions />
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
