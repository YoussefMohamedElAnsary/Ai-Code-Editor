import { SidebarProvider } from '@/components/ui/sidebar'
import { getAllUserPlayGrounds } from '@/modules/dashboard/actions'
import { DashboardSidebar } from '@/modules/dashboard/components/dashboard-sidebar'
import React from 'react'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {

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
    //add favorite
    starred:false,
    icon:technologyIconMap[item.template] || "Code2"
  }))

  return (
    <SidebarProvider>
      {/* @ts-ignore */}
      <DashboardSidebar initialPlaygroundData={formattedPlaygroundData}/>
      <div className='flex min-h-screen w-full overflow-x-hidden'>
        <main>
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}
