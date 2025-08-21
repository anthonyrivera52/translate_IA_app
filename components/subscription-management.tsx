"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useSubscription } from "@/lib/subscription"
import { useToast } from "@/hooks/use-toast"
import { MobileLayout } from "@/components/mobile-layout"
import {
  ArrowLeft,
  Crown,
  Calendar,
  CreditCard,
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  Sparkles,
} from "lucide-react"

interface SubscriptionManagementProps {
  onBack: () => void
}

interface PaymentHistory {
  id: string
  date: Date
  amount: number
  status: "paid" | "pending" | "failed"
  method: string
}

export function SubscriptionManagement({ onBack }: SubscriptionManagementProps) {
  const { status } = useSubscription()
  const { toast } = useToast()
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  // Simulated payment history
  const paymentHistory: PaymentHistory[] = [
    {
      id: "1",
      date: new Date(2024, 11, 15),
      amount: 3,
      status: "paid",
      method: "Visa •••• 4242",
    },
    {
      id: "2",
      date: new Date(2024, 10, 15),
      amount: 3,
      status: "paid",
      method: "Visa •••• 4242",
    },
    {
      id: "3",
      date: new Date(2024, 9, 15),
      amount: 3,
      status: "paid",
      method: "Visa •••• 4242",
    },
  ]

  const handleCancelSubscription = async () => {
    setIsProcessing(true)

    // Simulate cancellation process
    setTimeout(() => {
      localStorage.removeItem("premiumUntil")
      setIsProcessing(false)
      setShowCancelConfirm(false)
      toast({
        title: "Suscripción cancelada",
        description: "Tu suscripción se cancelará al final del período actual",
      })
      onBack()
    }, 1500)
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Pagado
          </Badge>
        )
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Pendiente
          </Badge>
        )
      case "failed":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Fallido
          </Badge>
        )
      default:
        return null
    }
  }

  return (
    <MobileLayout
      headerTitle="Mi Suscripción"
      headerActions={
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
      }
    >
      <div className="px-4 pb-4 space-y-6">
        {/* Current Subscription Status */}
        <Card className={status.isPremium ? "bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {status.isPremium ? (
                <Crown className="h-5 w-5 text-primary" />
              ) : (
                <Clock className="h-5 w-5 text-muted-foreground" />
              )}
              Estado de la suscripción
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Plan actual:</span>
              <Badge variant={status.isPremium ? "default" : "secondary"}>
                {status.isPremium ? "Premium" : status.isTrialExpired ? "Expirado" : "Prueba gratuita"}
              </Badge>
            </div>

            {status.isPremium && status.subscriptionEndsAt && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Próxima renovación:</span>
                <span className="text-sm font-medium">{formatDate(status.subscriptionEndsAt)}</span>
              </div>
            )}

            {!status.isPremium && !status.isTrialExpired && status.trialEndsAt && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Prueba termina:</span>
                <span className="text-sm font-medium">{formatDate(status.trialEndsAt)}</span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Días restantes:</span>
              <span className="text-sm font-medium">{status.daysRemaining} días</span>
            </div>

            {status.isPremium && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Precio mensual:</span>
                <span className="text-sm font-medium">$3.00 USD</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Premium Features */}
        {status.isPremium && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Funciones Premium activas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Traducción ilimitada con IA Groq</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Soporte completo para AirPods</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">50+ idiomas disponibles</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Traducción en tiempo real</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Payment Method */}
        {status.isPremium && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Método de pago
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-6 bg-gradient-to-r from-blue-600 to-blue-800 rounded flex items-center justify-center">
                    <span className="text-white text-xs font-bold">VISA</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">•••• •••• •••• 4242</p>
                    <p className="text-xs text-muted-foreground">Expira 12/27</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Cambiar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Payment History */}
        {status.isPremium && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Historial de pagos
              </CardTitle>
              <CardDescription>Últimos pagos realizados</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentHistory.map((payment, index) => (
                  <div key={payment.id}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">${payment.amount}.00 USD</span>
                          {getStatusBadge(payment.status)}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{formatDate(payment.date)}</span>
                          <span>•</span>
                          <span>{payment.method}</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                    {index < paymentHistory.length - 1 && <Separator className="mt-4" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="space-y-3">
          {status.isPremium ? (
            <>
              <Button variant="outline" className="w-full bg-transparent">
                <CreditCard className="h-4 w-4 mr-2" />
                Actualizar método de pago
              </Button>
              <Button
                variant="outline"
                className="w-full bg-transparent text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => setShowCancelConfirm(true)}
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Cancelar suscripción
              </Button>
            </>
          ) : (
            <Button className="w-full">
              <Crown className="h-4 w-4 mr-2" />
              Actualizar a Premium
            </Button>
          )}
        </div>

        {/* Terms */}
        <div className="text-xs text-muted-foreground text-center">
          <p>¿Necesitas ayuda? Contacta nuestro soporte técnico</p>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mb-4">
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-xl">¿Cancelar suscripción?</CardTitle>
              <CardDescription>
                Tu suscripción Premium se cancelará al final del período actual. Perderás acceso a todas las funciones
                Premium.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• Perderás acceso a traducción ilimitada</p>
                <p>• No podrás usar AirPods para traducir</p>
                <p>• Volverás al plan gratuito limitado</p>
              </div>

              <div className="space-y-2">
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={handleCancelSubscription}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Cancelando...
                    </div>
                  ) : (
                    "Sí, cancelar suscripción"
                  )}
                </Button>
                <Button variant="outline" className="w-full bg-transparent" onClick={() => setShowCancelConfirm(false)}>
                  Mantener suscripción
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </MobileLayout>
  )
}
