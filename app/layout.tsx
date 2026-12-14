import type { ReactNode } from "react"
import "./globals.css"
import { SessionProvider } from "next-auth/react"
import { auth } from "@/auth"

export default async function RootLayout({ children }: { children: ReactNode }) {


  return (
    <html lang="en">
      <body>
          {children}
      </body>
    </html>
  )
}
