"use client"

import { useSubscription } from "@/lib/subscription"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Crown, Clock, Zap } from "lucide-react"

interface SubscriptionBannerProps {
  onUpgrade: () => void
}

export function SubscriptionBanner({ onUpgrade }: SubscriptionBannerProps) {
  const { status } = useSubscription()

  if (status.isPremium) {
    return (
      <Card className="mx-4 mb-4 p-4 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
        <div className="flex items-center gap-3">
          <Crown className="h-5 w-5 text-primary" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">Premium Active</p>
            <p className="text-xs text-muted-foreground">{status.daysRemaining} days remaining</p>
          </div>
        </div>
      </Card>
    )
  }

  if (!status.isTrialExpired) {
    return (
      <Card className="mx-4 mb-4 p-4 bg-gradient-to-r from-accent/10 to-primary/10 border-accent/20">
        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-accent" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">Free Trial</p>
            <p className="text-xs text-muted-foreground">{status.daysRemaining} days remaining</p>
          </div>
          <Button size="sm" variant="outline" onClick={onUpgrade}>
            Upgrade
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="mx-4 mb-4 p-4 bg-gradient-to-r from-destructive/10 to-accent/10 border-destructive/20">
      <div className="flex items-center gap-3">
        <Zap className="h-5 w-5 text-destructive" />
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">Trial Expired</p>
          <p className="text-xs text-muted-foreground">Upgrade to continue using TranslateAI</p>
        </div>
        <Button size="sm" onClick={onUpgrade}>
          Upgrade Now
        </Button>
      </div>
    </Card>
  )
}
