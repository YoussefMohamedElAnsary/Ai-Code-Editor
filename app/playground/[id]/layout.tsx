import { SidebarProvider } from '@/components/ui/sidebar'
import React from 'react'

export default function PlayGroundLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      {children}
    </SidebarProvider>
  )
}
