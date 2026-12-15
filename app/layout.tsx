import type { ReactNode } from "react"
import "./globals.css"
import { SessionProvider } from "next-auth/react"

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  )
}
