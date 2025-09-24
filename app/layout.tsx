import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/lib/auth-context"
import { Toaster } from "@/components/ui/toaster"
import MockDataInit from "@/components/mock-data-init"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "AyurClinic - Traditional Ayurvedic Healthcare",
  description: "Comprehensive Ayurvedic clinic management system for doctors and patients",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <MockDataInit />
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  )
}
