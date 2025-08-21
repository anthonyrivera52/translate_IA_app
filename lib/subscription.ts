"use client"

import { useState, useEffect } from "react"

export interface SubscriptionStatus {
  isActive: boolean
  isPremium: boolean
  trialEndsAt: Date | null
  subscriptionEndsAt: Date | null
  daysRemaining: number
  isTrialExpired: boolean
}

export function useSubscription() {
  const [status, setStatus] = useState<SubscriptionStatus>({
    isActive: false,
    isPremium: false,
    trialEndsAt: null,
    subscriptionEndsAt: null,
    daysRemaining: 0,
    isTrialExpired: false,
  })

  useEffect(() => {
    const trialStarted = localStorage.getItem("trialStarted")
    const premiumUntil = localStorage.getItem("premiumUntil")

    if (!trialStarted) {
      // Start trial for new users
      const trialStart = new Date()
      const trialEnd = new Date(trialStart.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days
      localStorage.setItem("trialStarted", trialStart.toISOString())
      localStorage.setItem("trialEndsAt", trialEnd.toISOString())
    }

    const trialEndsAt = new Date(localStorage.getItem("trialEndsAt") || Date.now())
    const now = new Date()
    const daysRemaining = Math.max(0, Math.ceil((trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
    const isTrialExpired = now > trialEndsAt

    let isPremium = false
    let subscriptionEndsAt = null

    if (premiumUntil) {
      subscriptionEndsAt = new Date(premiumUntil)
      isPremium = now < subscriptionEndsAt
    }

    setStatus({
      isActive: !isTrialExpired || isPremium,
      isPremium,
      trialEndsAt,
      subscriptionEndsAt,
      daysRemaining: isPremium
        ? Math.ceil((subscriptionEndsAt!.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        : daysRemaining,
      isTrialExpired,
    })
  }, [])

  const startPremium = () => {
    const now = new Date()
    const premiumEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days
    localStorage.setItem("premiumUntil", premiumEnd.toISOString())

    setStatus((prev) => ({
      ...prev,
      isPremium: true,
      isActive: true,
      subscriptionEndsAt: premiumEnd,
      daysRemaining: 30,
    }))
  }

  return { status, startPremium }
}
