"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { useSubscription } from "@/lib/subscription"
import { useToast } from "@/hooks/use-toast"
import { MobileLayout } from "@/components/mobile-layout"
import { ArrowLeft, Crown, Check, CreditCard, Smartphone, Shield, Lock, Apple, Calendar } from "lucide-react"

interface PaymentModuleProps {
  onBack: () => void
}

export function PaymentModule({ onBack }: PaymentModuleProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<"card" | "paypal" | "apple">("card")
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly")
  const [cardData, setCardData] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  })
  const [billingData, setBillingData] = useState({
    email: "",
    country: "US",
  })

  const { startPremium } = useSubscription()
  const { toast } = useToast()

  const pricing = {
    monthly: { price: 3, total: 3, savings: 0 },
    yearly: { price: 30, total: 30, savings: 6 }, // 2 months free
  }

  const handlePayment = async () => {
    setIsProcessing(true)

    // Simulate payment processing with validation
    setTimeout(() => {
      if (selectedPaymentMethod === "card" && (!cardData.number || !cardData.expiry || !cardData.cvv)) {
        toast({
          title: "Error de validación",
          description: "Por favor completa todos los campos de la tarjeta",
          variant: "destructive",
        })
        setIsProcessing(false)
        return
      }

      if (!billingData.email) {
        toast({
          title: "Error de validación",
          description: "Por favor ingresa tu email de facturación",
          variant: "destructive",
        })
        setIsProcessing(false)
        return
      }

      startPremium()
      setIsProcessing(false)
      toast({
        title: "¡Pago exitoso!",
        description: `Ahora tienes acceso Premium a TranslateAI (${billingCycle === "yearly" ? "anual" : "mensual"})`,
      })
      onBack()
    }, 2000)
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")
    const matches = v.match(/\d{4,16}/g)
    const match = (matches && matches[0]) || ""
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(" ")
    } else {
      return v
    }
  }

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")
    if (v.length >= 2) {
      return v.substring(0, 2) + "/" + v.substring(2, 4)
    }
    return v
  }

  return (
    <MobileLayout
      headerTitle="Actualizar a Premium"
      headerActions={
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
      }
    >
      <div className="px-4 pb-4 space-y-6">
        {/* Premium Features */}
        <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center mb-4">
              <Crown className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl">TranslateAI Premium</CardTitle>
            <CardDescription>Desbloquea todo el potencial de la traducción con IA</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check className="h-3 w-3 text-white" />
                </div>
                <span className="text-sm">Traducción ilimitada con IA Groq</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check className="h-3 w-3 text-white" />
                </div>
                <span className="text-sm">Soporte completo para AirPods</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check className="h-3 w-3 text-white" />
                </div>
                <span className="text-sm">50+ idiomas disponibles</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check className="h-3 w-3 text-white" />
                </div>
                <span className="text-sm">Traducción en tiempo real</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check className="h-3 w-3 text-white" />
                </div>
                <span className="text-sm">Sin límites de uso</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Billing Cycle Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Selecciona tu plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-3">
              <div
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  billingCycle === "monthly" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                }`}
                onClick={() => setBillingCycle("monthly")}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Plan Mensual</p>
                    <p className="text-sm text-muted-foreground">Facturación mensual</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">${pricing.monthly.price}</p>
                    <p className="text-sm text-muted-foreground">por mes</p>
                  </div>
                </div>
              </div>

              <div
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all relative ${
                  billingCycle === "yearly" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                }`}
                onClick={() => setBillingCycle("yearly")}
              >
                <Badge className="absolute -top-2 -right-2 bg-accent text-accent-foreground">
                  Ahorra ${pricing.yearly.savings}
                </Badge>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Plan Anual</p>
                    <p className="text-sm text-muted-foreground">2 meses gratis</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">${pricing.yearly.price}</p>
                    <p className="text-sm text-muted-foreground">por año</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Billing Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Información de facturación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email de facturación</Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                value={billingData.email}
                onChange={(e) => setBillingData({ ...billingData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">País</Label>
              <Select
                value={billingData.country}
                onValueChange={(value) => setBillingData({ ...billingData, country: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="US">Estados Unidos</SelectItem>
                  <SelectItem value="MX">México</SelectItem>
                  <SelectItem value="ES">España</SelectItem>
                  <SelectItem value="AR">Argentina</SelectItem>
                  <SelectItem value="CO">Colombia</SelectItem>
                  <SelectItem value="CL">Chile</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Método de pago
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <Button
                variant={selectedPaymentMethod === "card" ? "default" : "outline"}
                size="mobile"
                className="flex items-center gap-2"
                onClick={() => setSelectedPaymentMethod("card")}
              >
                <CreditCard className="h-4 w-4" />
                Tarjeta
              </Button>
              <Button
                variant={selectedPaymentMethod === "paypal" ? "default" : "outline"}
                size="mobile"
                className="flex items-center gap-2"
                onClick={() => setSelectedPaymentMethod("paypal")}
              >
                <Smartphone className="h-4 w-4" />
                PayPal
              </Button>
              <Button
                variant={selectedPaymentMethod === "apple" ? "default" : "outline"}
                size="mobile"
                className="flex items-center gap-2"
                onClick={() => setSelectedPaymentMethod("apple")}
              >
                <Apple className="h-4 w-4" />
                Apple Pay
              </Button>
            </div>

            {selectedPaymentMethod === "card" && (
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Número de tarjeta</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={cardData.number}
                    onChange={(e) => setCardData({ ...cardData, number: formatCardNumber(e.target.value) })}
                    maxLength={19}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiry">Fecha de expiración</Label>
                    <Input
                      id="expiry"
                      placeholder="MM/YY"
                      value={cardData.expiry}
                      onChange={(e) => setCardData({ ...cardData, expiry: formatExpiry(e.target.value) })}
                      maxLength={5}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      value={cardData.cvv}
                      onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, "") })}
                      maxLength={4}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cardName">Nombre en la tarjeta</Label>
                  <Input
                    id="cardName"
                    placeholder="Juan Pérez"
                    value={cardData.name}
                    onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
                  />
                </div>
              </div>
            )}

            {selectedPaymentMethod === "paypal" && (
              <div className="text-center py-8 text-muted-foreground">
                <Smartphone className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Serás redirigido a PayPal para completar el pago</p>
              </div>
            )}

            {selectedPaymentMethod === "apple" && (
              <div className="text-center py-8 text-muted-foreground">
                <Apple className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Usa Touch ID o Face ID para pagar con Apple Pay</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resumen del pedido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">TranslateAI Premium ({billingCycle === "yearly" ? "Anual" : "Mensual"})</span>
              <span className="text-sm font-medium">${pricing[billingCycle].price}</span>
            </div>
            {billingCycle === "yearly" && (
              <div className="flex items-center justify-between text-green-600">
                <span className="text-sm">Descuento (2 meses gratis)</span>
                <span className="text-sm font-medium">-${pricing.yearly.savings}</span>
              </div>
            )}
            <Separator />
            <div className="flex items-center justify-between font-medium">
              <span>Total</span>
              <span className="text-lg">${pricing[billingCycle].total}</span>
            </div>
          </CardContent>
        </Card>

        {/* Security Notice */}
        <Card className="bg-muted/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Shield className="h-4 w-4 text-green-600" />
              <div>
                <p className="font-medium text-foreground">Pago 100% seguro</p>
                <p>Protegido con encriptación SSL de 256 bits</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button size="mobile-lg" className="w-full" onClick={handlePayment} disabled={isProcessing}>
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Procesando pago...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Pagar ${pricing[billingCycle].total} {billingCycle === "yearly" ? "anual" : "mensual"}
              </div>
            )}
          </Button>
          <Button variant="outline" size="mobile" className="w-full bg-transparent" onClick={onBack}>
            Volver al dashboard
          </Button>
        </div>

        {/* Terms */}
        <div className="text-xs text-muted-foreground text-center space-y-1">
          <p>Al continuar, aceptas nuestros términos de servicio y política de privacidad.</p>
          <p>La suscripción se renovará automáticamente. Cancela en cualquier momento.</p>
        </div>
      </div>
    </MobileLayout>
  )
}
