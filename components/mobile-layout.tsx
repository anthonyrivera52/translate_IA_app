"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface MobileLayoutProps {
  children: ReactNode
  className?: string
  showHeader?: boolean
  headerTitle?: string
  headerActions?: ReactNode
}

export function MobileLayout({
  children,
  className,
  showHeader = true,
  headerTitle = "TranslateAI",
  headerActions,
}: MobileLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {showHeader && (
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
          <div className="flex h-14 items-center justify-between px-4">
            <h1 className="text-lg font-semibold text-foreground">{headerTitle}</h1>
            {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
          </div>
        </header>
      )}

      <main className={cn("flex-1 flex flex-col", className)}>{children}</main>
    </div>
  )
}
