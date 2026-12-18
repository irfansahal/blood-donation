import type { ReactNode } from "react"

import DashboardSidebar from "@/components/dashboard/DashboardSidebar"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  return (
    <SidebarProvider>
      <DashboardSidebar />
      <main className="min-w-0 flex-1">
        <div className="sticky top-16 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur">
          <SidebarTrigger />
          <span className="text-sm font-bold tracking-wider text-[#dc2626] uppercase">
            Dashboard
          </span>
        </div>
        <div className="p-4 sm:p-6">{children}</div>
      </main>
    </SidebarProvider>
  )
}

export default DashboardLayout
