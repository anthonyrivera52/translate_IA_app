"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown, X, Sparkles, Zap } from "lucide-react"

interface TrialExpiredModalProps {
  isOpen: boolean
  onClose: () => void
  onUpgrade: () => void
}

export function TrialExpiredModal({ isOpen, onClose, onUpgrade }: TrialExpiredModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-sm mx-auto">
        <CardHeader className="text-center relative">
          <Button variant="ghost" size="sm" className="absolute right-0 top-0 h-8 w-8 p-0" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center mb-4">
            <Crown className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-xl">Período de prueba expirado</CardTitle>
          <CardDescription>
            Tu prueba gratuita de 30 días ha terminado. Actualiza a Premium para continuar usando TranslateAI.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Traducción ilimitada con IA</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Zap className="h-4 w-4 text-accent" />
              <span>Soporte para AirPods</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Crown className="h-4 w-4 text-primary" />
              <span>50+ idiomas disponibles</span>
            </div>
          </div>

          <div className="text-center py-4">
            <div className="text-3xl font-bold text-primary">$3</div>
            <div className="text-sm text-muted-foreground">por mes</div>
            <Badge variant="secondary" className="mt-2">
              Cancela cuando quieras
            </Badge>
          </div>

          <div className="space-y-2">
            <Button className="w-full" onClick={onUpgrade}>
              Actualizar a Premium
            </Button>
            <Button variant="outline" className="w-full bg-transparent" onClick={onClose}>
              Tal vez después
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
