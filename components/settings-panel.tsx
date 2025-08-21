"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { useAuth } from "@/lib/auth"
import { useSubscription } from "@/lib/subscription"
import { useToast } from "@/hooks/use-toast"
import { MobileLayout } from "@/components/mobile-layout"
import {
  ArrowLeft,
  Volume2,
  Globe,
  Bell,
  Shield,
  User,
  HelpCircle,
  FileText,
  Headphones,
  Smartphone,
  Crown,
  Settings,
  Moon,
  Sun,
} from "lucide-react"

interface SettingsPanelProps {
  onBack: () => void
  onSubscriptionManagement: () => void
}

export function SettingsPanel({ onBack, onSubscriptionManagement }: SettingsPanelProps) {
  const { user } = useAuth()
  const { status } = useSubscription()
  const { toast } = useToast()

  // Settings state
  const [settings, setSettings] = useState({
    // Audio Settings
    volume: [75],
    audioQuality: "high",
    voiceSpeed: [1],

    // Language Settings
    defaultSourceLanguage: "es",
    defaultTargetLanguage: "en",
    autoDetectLanguage: true,

    // Notification Settings
    translationNotifications: true,
    connectionNotifications: true,
    subscriptionNotifications: true,

    // Privacy Settings
    saveTranslationHistory: true,
    shareUsageData: false,

    // App Settings
    darkMode: false,
    hapticFeedback: true,

    // AirPods Settings
    autoConnect: true,
    noiseCancellation: true,
  })

  const updateSetting = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
    toast({
      title: "Configuración actualizada",
      description: "Los cambios se han guardado correctamente",
    })
  }

  const languages = [
    { code: "es", name: "Español" },
    { code: "en", name: "English" },
    { code: "fr", name: "Français" },
    { code: "de", name: "Deutsch" },
    { code: "it", name: "Italiano" },
    { code: "pt", name: "Português" },
  ]

  return (
    <MobileLayout
      headerTitle="Configuraciones"
      headerActions={
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
      }
    >
      <div className="px-4 pb-4 space-y-6">
        {/* Account Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Cuenta
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{user?.name}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
              <Badge variant={status.isPremium ? "default" : "secondary"}>
                {status.isPremium ? (
                  <div className="flex items-center gap-1">
                    <Crown className="h-3 w-3" />
                    Premium
                  </div>
                ) : (
                  "Gratuito"
                )}
              </Badge>
            </div>
            <Button variant="outline" className="w-full bg-transparent" onClick={onSubscriptionManagement}>
              <Settings className="h-4 w-4 mr-2" />
              Gestionar suscripción
            </Button>
          </CardContent>
        </Card>

        {/* Audio Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Volume2 className="h-5 w-5" />
              Audio
            </CardTitle>
            <CardDescription>Configuraciones de audio y voz</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Volumen</label>
                <span className="text-sm text-muted-foreground">{settings.volume[0]}%</span>
              </div>
              <Slider
                value={settings.volume}
                onValueChange={(value) => updateSetting("volume", value)}
                max={100}
                step={5}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Calidad de audio</label>
              <Select value={settings.audioQuality} onValueChange={(value) => updateSetting("audioQuality", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baja (ahorra batería)</SelectItem>
                  <SelectItem value="medium">Media</SelectItem>
                  <SelectItem value="high">Alta (recomendado)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Velocidad de voz</label>
                <span className="text-sm text-muted-foreground">{settings.voiceSpeed[0]}x</span>
              </div>
              <Slider
                value={settings.voiceSpeed}
                onValueChange={(value) => updateSetting("voiceSpeed", value)}
                min={0.5}
                max={2}
                step={0.1}
                className="w-full"
              />
            </div>
          </CardContent>
        </Card>

        {/* Language Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Idiomas
            </CardTitle>
            <CardDescription>Configuraciones de idioma por defecto</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Idioma nativo por defecto</label>
              <Select
                value={settings.defaultSourceLanguage}
                onValueChange={(value) => updateSetting("defaultSourceLanguage", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Idioma de traducción por defecto</label>
              <Select
                value={settings.defaultTargetLanguage}
                onValueChange={(value) => updateSetting("defaultTargetLanguage", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Detección automática de idioma</p>
                <p className="text-xs text-muted-foreground">Detecta automáticamente el idioma hablado</p>
              </div>
              <Switch
                checked={settings.autoDetectLanguage}
                onCheckedChange={(checked) => updateSetting("autoDetectLanguage", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* AirPods Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Headphones className="h-5 w-5" />
              AirPods
              {!status.isPremium && (
                <Badge variant="outline" className="ml-2">
                  <Crown className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              )}
            </CardTitle>
            <CardDescription>Configuraciones específicas para AirPods</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Conexión automática</p>
                <p className="text-xs text-muted-foreground">Conecta automáticamente cuando estén disponibles</p>
              </div>
              <Switch
                checked={settings.autoConnect}
                onCheckedChange={(checked) => updateSetting("autoConnect", checked)}
                disabled={!status.isPremium}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Cancelación de ruido inteligente</p>
                <p className="text-xs text-muted-foreground">Mejora la calidad de traducción</p>
              </div>
              <Switch
                checked={settings.noiseCancellation}
                onCheckedChange={(checked) => updateSetting("noiseCancellation", checked)}
                disabled={!status.isPremium}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notificaciones
            </CardTitle>
            <CardDescription>Gestiona qué notificaciones recibir</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Notificaciones de traducción</p>
                <p className="text-xs text-muted-foreground">Cuando se complete una traducción</p>
              </div>
              <Switch
                checked={settings.translationNotifications}
                onCheckedChange={(checked) => updateSetting("translationNotifications", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Notificaciones de conexión</p>
                <p className="text-xs text-muted-foreground">Cuando se conecten/desconecten AirPods</p>
              </div>
              <Switch
                checked={settings.connectionNotifications}
                onCheckedChange={(checked) => updateSetting("connectionNotifications", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Notificaciones de suscripción</p>
                <p className="text-xs text-muted-foreground">Recordatorios y ofertas especiales</p>
              </div>
              <Switch
                checked={settings.subscriptionNotifications}
                onCheckedChange={(checked) => updateSetting("subscriptionNotifications", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Privacy */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Privacidad
            </CardTitle>
            <CardDescription>Controla tu privacidad y datos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Guardar historial de traducciones</p>
                <p className="text-xs text-muted-foreground">Mantiene un registro local de tus traducciones</p>
              </div>
              <Switch
                checked={settings.saveTranslationHistory}
                onCheckedChange={(checked) => updateSetting("saveTranslationHistory", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Compartir datos de uso</p>
                <p className="text-xs text-muted-foreground">Ayuda a mejorar la aplicación (anónimo)</p>
              </div>
              <Switch
                checked={settings.shareUsageData}
                onCheckedChange={(checked) => updateSetting("shareUsageData", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* App Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Aplicación
            </CardTitle>
            <CardDescription>Configuraciones generales de la app</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Modo oscuro</p>
                <p className="text-xs text-muted-foreground">Cambia la apariencia de la aplicación</p>
              </div>
              <div className="flex items-center gap-2">
                <Sun className="h-4 w-4 text-muted-foreground" />
                <Switch checked={settings.darkMode} onCheckedChange={(checked) => updateSetting("darkMode", checked)} />
                <Moon className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Vibración háptica</p>
                <p className="text-xs text-muted-foreground">Feedback táctil en interacciones</p>
              </div>
              <Switch
                checked={settings.hapticFeedback}
                onCheckedChange={(checked) => updateSetting("hapticFeedback", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Support & Legal */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              Soporte y Legal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start bg-transparent">
              <HelpCircle className="h-4 w-4 mr-2" />
              Centro de ayuda
            </Button>
            <Button variant="outline" className="w-full justify-start bg-transparent">
              <FileText className="h-4 w-4 mr-2" />
              Términos de servicio
            </Button>
            <Button variant="outline" className="w-full justify-start bg-transparent">
              <Shield className="h-4 w-4 mr-2" />
              Política de privacidad
            </Button>
          </CardContent>
        </Card>

        {/* App Info */}
        <Card className="bg-muted/30">
          <CardContent className="p-4 text-center">
            <div className="space-y-2">
              <p className="text-sm font-medium">TranslateAI</p>
              <p className="text-xs text-muted-foreground">Versión 1.0.0</p>
              <p className="text-xs text-muted-foreground">Desarrollado con ❤️ para la comunicación global</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MobileLayout>
  )
}
