"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth"
import { useBluetooth } from "@/hooks/use-bluetooth"
import { useSubscription } from "@/lib/subscription"
import { BluetoothConnection } from "@/components/bluetooth-connection"
import { TranslationInterface } from "@/components/translation-interface"
import { SubscriptionBanner } from "@/components/subscription-banner"
import { TrialExpiredModal } from "@/components/trial-expired-modal"
import { SubscriptionManagement } from "@/components/subscription-management"
import { SettingsPanel } from "@/components/settings-panel"
import { MobileLayout } from "@/components/mobile-layout"
import { Headphones, Mic, Settings, LogOut, Activity, Clock, Globe } from "lucide-react"
import { PaymentModule } from "@/components/payment-module"

export function Dashboard() {
  const { user, logout } = useAuth()
  const { isConnected } = useBluetooth()
  const { status } = useSubscription()
  const [currentView, setCurrentView] = useState<
    "dashboard" | "airpods" | "voice" | "upgrade" | "subscription" | "settings"
  >("dashboard")
  const [showTrialExpired, setShowTrialExpired] = useState(false)

  const canUseTranslation = status.isActive

  const handleTranslationAccess = (mode: "airpods" | "voice") => {
    if (!canUseTranslation) {
      setShowTrialExpired(true)
      return
    }
    setCurrentView(mode)
  }

  const handleUpgrade = () => {
    setCurrentView("upgrade")
  }

  const handleSettings = () => {
    setCurrentView("settings")
  }

  const handleSubscriptionManagement = () => {
    setCurrentView("subscription")
  }

  if (currentView === "airpods") {
    return <TranslationInterface mode="airpods" onBack={() => setCurrentView("dashboard")} />
  }

  if (currentView === "voice") {
    return <TranslationInterface mode="voice" onBack={() => setCurrentView("dashboard")} />
  }

  if (currentView === "upgrade") {
    return <PaymentModule onBack={() => setCurrentView("dashboard")} />
  }

  if (currentView === "subscription") {
    return <SubscriptionManagement onBack={() => setCurrentView("dashboard")} />
  }

  if (currentView === "settings") {
    return (
      <SettingsPanel
        onBack={() => setCurrentView("dashboard")}
        onSubscriptionManagement={handleSubscriptionManagement}
      />
    )
  }

  return (
    <MobileLayout
      headerTitle="TranslateAI"
      headerActions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSettings}>
            <Settings className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      }
    >
      <SubscriptionBanner onUpgrade={handleUpgrade} />

      <div className="px-4 pb-4">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-bold">Hola, {user?.name}</h2>
            {isConnected && (
              <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                <Activity className="h-3 w-3 mr-1" />
                AirPods
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground text-sm">Selecciona el modo de traducción que deseas usar</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="p-3">
              <div className="text-center">
                <Globe className="h-5 w-5 text-primary mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">Idiomas</p>
                <p className="text-lg font-bold">50+</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-accent/5 to-accent/10 border-accent/20">
            <CardContent className="p-3">
              <div className="text-center">
                <Clock className="h-5 w-5 text-accent mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">Respuesta</p>
                <p className="text-lg font-bold">{"<1s"}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500/5 to-green-500/10 border-green-500/20">
            <CardContent className="p-3">
              <div className="text-center">
                <Activity className="h-5 w-5 text-green-600 mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">Estado</p>
                <p className="text-lg font-bold text-green-600">Activo</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bluetooth Connection Status */}
        <BluetoothConnection />

        {/* Translation Options */}
        <div className="space-y-4 mt-6">
          <Card
            className={`cursor-pointer transition-all duration-300 ${
              canUseTranslation && isConnected
                ? "hover:shadow-lg hover:scale-[1.02] border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10"
                : "opacity-75"
            }`}
            onClick={() => handleTranslationAccess("airpods")}
          >
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-3 text-lg">
                <div
                  className={`p-2 rounded-xl transition-colors ${
                    canUseTranslation && isConnected
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  <Headphones className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <span>Traducción con AirPods</span>
                  {isConnected && canUseTranslation && (
                    <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 text-xs">
                      Listo
                    </Badge>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-muted-foreground mb-3">
                {canUseTranslation
                  ? isConnected
                    ? "Traducción en tiempo real usando tus AirPods conectados"
                    : "Conecta tus AirPods primero para usar esta función"
                  : "Actualiza a Premium para usar esta función"}
              </p>
              <Button
                className="w-full h-10"
                disabled={!canUseTranslation || !isConnected}
                variant={canUseTranslation && isConnected ? "default" : "secondary"}
              >
                {!canUseTranslation
                  ? "Requiere Premium"
                  : isConnected
                    ? "Iniciar traducción"
                    : "Conecta AirPods primero"}
              </Button>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all duration-300 ${
              canUseTranslation
                ? "hover:shadow-lg hover:scale-[1.02] border-accent/20 bg-gradient-to-br from-accent/5 to-accent/10"
                : "opacity-75"
            }`}
            onClick={() => handleTranslationAccess("voice")}
          >
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-3 text-lg">
                <div className="p-2 bg-accent text-accent-foreground rounded-xl">
                  <Mic className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <span>Traducción por Voz</span>
                  {canUseTranslation && (
                    <Badge variant="secondary" className="ml-2 bg-blue-100 text-blue-800 text-xs">
                      Disponible
                    </Badge>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-muted-foreground mb-3">
                {canUseTranslation
                  ? "Traducción usando el micrófono y altavoces del dispositivo"
                  : "Actualiza a Premium para usar esta función"}
              </p>
              <Button
                variant={canUseTranslation ? "outline" : "secondary"}
                className={`w-full h-10 ${
                  canUseTranslation
                    ? "bg-transparent border-accent text-accent hover:bg-accent hover:text-accent-foreground"
                    : ""
                }`}
                disabled={!canUseTranslation}
              >
                {canUseTranslation ? "Iniciar traducción" : "Requiere Premium"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Tips Section */}
        <Card className="mt-6 bg-muted/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Consejos para mejor traducción</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3 text-sm text-muted-foreground">
              <div>
                <h4 className="font-medium text-foreground mb-1">Para AirPods:</h4>
                <p className="text-xs">Habla claramente y evita ambientes ruidosos</p>
              </div>
              <div>
                <h4 className="font-medium text-foreground mb-1">Para traducción por voz:</h4>
                <p className="text-xs">Permite acceso al micrófono y mantén el dispositivo cerca</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <TrialExpiredModal
        isOpen={showTrialExpired}
        onClose={() => setShowTrialExpired(false)}
        onUpgrade={handleUpgrade}
      />
    </MobileLayout>
  )
}
