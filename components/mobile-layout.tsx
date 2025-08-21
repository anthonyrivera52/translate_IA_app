"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface MobileLayoutProps {
  children: ReactNode
  className?: string
  showHeader?: boolean
  headerTitle?: string
  headerActions?: ReactNode
  showBottomNav?: boolean
}

export function MobileLayout({
  children,
  className,
  showHeader = true,
  headerTitle = "TranslateAI",
  headerActions,
  showBottomNav = false,
}: MobileLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden">
      {showHeader && (
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 border-b border-border shadow-sm">
          <div className="flex h-16 items-center justify-between px-4 max-w-md mx-auto">
            <h1 className="text-xl font-bold font-serif text-foreground tracking-tight">{headerTitle}</h1>
            {headerActions && <div className="flex items-center gap-3">{headerActions}</div>}
          </div>
        </header>
      )}

      <main
        className={cn(
          "flex-1 flex flex-col relative",
          "max-w-md mx-auto w-full",
          "px-4 py-6",
          showBottomNav && "pb-20",
          className,
        )}
      >
        <div className="animate-fade-in">{children}</div>
      </main>

      {showBottomNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border">
          <div className="max-w-md mx-auto px-4 py-3">
            <div className="flex items-center justify-around">
              <button className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors">
                <div className="w-6 h-6 bg-primary rounded-full"></div>
                <span className="text-xs text-muted-foreground">Home</span>
              </button>
              <button className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors">
                <div className="w-6 h-6 bg-muted rounded-full"></div>
                <span className="text-xs text-muted-foreground">History</span>
              </button>
              <button className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors">
                <div className="w-6 h-6 bg-muted rounded-full"></div>
                <span className="text-xs text-muted-foreground">Settings</span>
              </button>
            </div>
          </div>
        </nav>
      )}
    </div>
  )
}
