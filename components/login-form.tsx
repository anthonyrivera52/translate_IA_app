"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"
import { MobileLayout } from "@/components/mobile-layout"
import { Smartphone, Mail, Lock, User, Sparkles } from "lucide-react"

export function LoginForm() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(false)
  const { login, register } = useAuth()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const success = isLogin ? await login(email, password) : await register(email, password, name)

      if (success) {
        toast({
          title: isLogin ? "Bienvenido" : "Cuenta creada",
          description: isLogin ? "Has iniciado sesión correctamente" : "Tu cuenta ha sido creada exitosamente",
        })
      } else {
        toast({
          title: "Error",
          description: "Credenciales inválidas",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Algo salió mal. Inténtalo de nuevo.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <MobileLayout
      showHeader={false}
      className="justify-center px-6 py-8 bg-gradient-to-br from-background via-background to-muted/20"
    >
      <div className="w-full max-w-sm mx-auto space-y-8 animate-slide-in-up">
        <div className="text-center space-y-6">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-primary via-secondary to-accent rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/25 relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-3xl blur-xl"></div>
            <Smartphone className="h-10 w-10 text-white relative z-10" />
            <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-accent animate-pulse-soft" />
          </div>
          <div className="space-y-3">
            <h1 className="text-4xl font-bold font-serif text-foreground tracking-tight">TranslateAI</h1>
            <p className="text-muted-foreground text-base leading-relaxed max-w-xs mx-auto">
              {isLogin ? "Bienvenido de vuelta" : "Únete a miles de usuarios que confían en nuestra IA"}
            </p>
            {!isLogin && (
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-primary/10 to-accent/10 rounded-full border border-primary/20">
                <Sparkles className="h-3 w-3 text-primary" />
                <span className="text-xs font-medium text-primary">30 días gratis</span>
              </div>
            )}
          </div>
        </div>

        <Card className="border-0 shadow-2xl shadow-black/5 bg-card/80 backdrop-blur-sm">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {!isLogin && (
                <div className="space-y-3">
                  <Label htmlFor="name" className="text-sm font-semibold text-foreground">
                    Nombre completo
                  </Label>
                  <div className="relative">
                    <User className="absolute left-4 top-4 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="Tu nombre completo"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required={!isLogin}
                      className="pl-12 h-14 text-base bg-background/50 border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
                    />
                  </div>
                </div>
              )}
              <div className="space-y-3">
                <Label htmlFor="email" className="text-sm font-semibold text-foreground">
                  Correo electrónico
                </Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-4 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="tu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-12 h-14 text-base bg-background/50 border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <Label htmlFor="password" className="text-sm font-semibold text-foreground">
                  Contraseña
                </Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-4 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-12 h-14 text-base bg-background/50 border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
                  />
                </div>
              </div>
              <Button
                type="submit"
                size="mobile-lg"
                className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg shadow-primary/25 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Procesando...
                  </div>
                ) : isLogin ? (
                  "Iniciar sesión"
                ) : (
                  "Crear cuenta gratis"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button
            variant="ghost"
            size="mobile"
            onClick={() => setIsLogin(!isLogin)}
            className="hover:bg-muted/50 transition-colors duration-200"
          >
            {isLogin ? "¿No tienes cuenta? Regístrate gratis" : "¿Ya tienes cuenta? Inicia sesión"}
          </Button>
        </div>

        {!isLogin && (
          <div className="text-center text-sm text-muted-foreground px-6 leading-relaxed">
            Al crear una cuenta, aceptas nuestros <span className="text-primary font-medium">términos de servicio</span>{" "}
            y <span className="text-primary font-medium">política de privacidad</span>.
            <br />
            <span className="font-semibold text-foreground">✨ 30 días de prueba gratuita incluidos</span>
          </div>
        )}
      </div>
    </MobileLayout>
  )
}
