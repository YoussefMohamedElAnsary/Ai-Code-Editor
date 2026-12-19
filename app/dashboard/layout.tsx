import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { getAllUserPlayGrounds } from '@/modules/dashboard/actions'
import { DashboardSidebar } from '@/modules/dashboard/components/dashboard-sidebar'
import React, { Suspense } from 'react'

async function DashboardSidebarData() {
  const playgroundData = await getAllUserPlayGrounds()

  const technologyIconMap: Record<string, string> = {
    REACT: "Zap",
    HONO: "FlameIcon",
    VUE: "Compass",
    ANGULAR: "Terminal",
    NEXTJS: "Lightbulb",
    EXPRESSJS: "Database"
  }

  const formattedPlaygroundData = playgroundData?.map((item) => ({
    id: item.id,
    name: item.title,
    starred:item.starMarks?.[0]?.isMarked || false,
    icon:technologyIconMap[item.template] || "Code2"
  }))

  return <DashboardSidebar initialPlaygroundData={formattedPlaygroundData || []}/>
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Suspense fallback={<DashboardSidebar initialPlaygroundData={[]}/>}>
        <DashboardSidebarData />
      </Suspense>
      <SidebarInset className="min-h-screen overflow-x-hidden">
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
