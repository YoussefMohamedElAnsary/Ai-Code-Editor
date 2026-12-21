import type { ReactNode } from "react"
import "./globals.css"
import { SessionProvider } from "next-auth/react"
import { ThemeProvider } from "@/components/providers/theme-providers"
import { Toaster } from "sonner"


export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <html lang="en" suppressHydrationWarning>
        <body>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >

            <div className="flex min-h-screen w-full flex-col">
              <Toaster/>
              <div className="flex w-full flex-1 flex-col">
                {children}
              </div>
            </div>
          </ThemeProvider>
        </body>
      </html>
    </SessionProvider>
  )
}
