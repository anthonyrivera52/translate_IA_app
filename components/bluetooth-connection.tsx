"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Bluetooth, BluetoothConnected, AlertCircle, CheckCircle, Mic, MicOff } from "lucide-react"
import { bluetoothManager } from "@/lib/bluetooth"

interface BluetoothDevice {
  id: string
  name: string
  connected: boolean
  deviceType?: "airpods" | "tws" | "headphones"
  hasDualMicrophones?: boolean
  leftMicAvailable?: boolean
  rightMicAvailable?: boolean
}

export function BluetoothConnection() {
  const [isConnecting, setIsConnecting] = useState(false)
  const [connectedDevice, setConnectedDevice] = useState<BluetoothDevice | null>(null)
  const [isSupported, setIsSupported] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    // Check if Web Bluetooth API is supported
    if (!navigator.bluetooth) {
      setIsSupported(false)
    }
  }, [])

  const connectToTWSDevice = async () => {
    if (!navigator.bluetooth) {
      toast({
        title: "Bluetooth no soportado",
        description: "Tu navegador no soporta la API de Bluetooth Web",
        variant: "destructive",
      })
      return
    }

    setIsConnecting(true)

    try {
      const device = await bluetoothManager.requestTWSConnection()

      if (device) {
        const capabilities = bluetoothManager.getDeviceCapabilities()

        const mockDevice: BluetoothDevice = {
          id: device.device.id,
          name: device.device.name || "Auriculares TWS",
          connected: true,
          deviceType: capabilities?.deviceType as any,
          hasDualMicrophones: capabilities?.hasDualMicrophones,
          leftMicAvailable: capabilities?.leftMicAvailable,
          rightMicAvailable: capabilities?.rightMicAvailable,
        }

        setConnectedDevice(mockDevice)

        toast({
          title: "Conectado exitosamente",
          description: `${mockDevice.name} conectados correctamente`,
        })

        // Listen for disconnection
        device.device.addEventListener("gattserverdisconnected", () => {
          setConnectedDevice(null)
          toast({
            title: "Desconectado",
            description: "Los auriculares se han desconectado",
            variant: "destructive",
          })
        })
      }
    } catch (error) {
      console.error("Error connecting to Bluetooth device:", error)
      toast({
        title: "Error de conexión",
        description: "No se pudo conectar a los auriculares. Asegúrate de que estén en modo de emparejamiento.",
        variant: "destructive",
      })
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnectDevice = () => {
    if (connectedDevice) {
      bluetoothManager.disconnect()
      setConnectedDevice(null)
      toast({
        title: "Desconectado",
        description: "Auriculares desconectados manualmente",
      })
    }
  }

  if (!isSupported) {
    return (
      <Card className="border-destructive/20 bg-destructive/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            Bluetooth no disponible
          </CardTitle>
          <CardDescription>
            Tu navegador no soporta la conexión Bluetooth. Usa Chrome, Edge o un navegador compatible.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {connectedDevice ? (
            <BluetoothConnected className="h-5 w-5 text-primary" />
          ) : (
            <Bluetooth className="h-5 w-5 text-muted-foreground" />
          )}
          Estado de Auriculares TWS
        </CardTitle>
        <CardDescription>
          {connectedDevice
            ? "Tus auriculares están conectados y listos para traducir"
            : "Conecta tus auriculares TWS (AirPods, Galaxy Buds, etc.) para usar la traducción de audio"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {connectedDevice ? (
              <>
                <CheckCircle className="h-4 w-4 text-green-500" />
                <div>
                  <p className="font-medium">{connectedDevice.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {connectedDevice.deviceType === "airpods" && "AirPods"}
                    {connectedDevice.deviceType === "tws" && "Auriculares TWS"}
                    {connectedDevice.deviceType === "headphones" && "Auriculares"}
                    {" - Conectado y listo"}
                  </p>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Conectado
                </Badge>
              </>
            ) : (
              <>
                <div className="h-4 w-4 rounded-full bg-muted-foreground/20" />
                <div>
                  <p className="font-medium text-muted-foreground">Sin dispositivo</p>
                  <p className="text-sm text-muted-foreground">No hay auriculares conectados</p>
                </div>
                <Badge variant="outline">Desconectado</Badge>
              </>
            )}
          </div>

          <div className="flex gap-2">
            {connectedDevice ? (
              <Button variant="outline" onClick={disconnectDevice}>
                Desconectar
              </Button>
            ) : (
              <Button onClick={connectToTWSDevice} disabled={isConnecting}>
                {isConnecting ? "Conectando..." : "Conectar Auriculares"}
              </Button>
            )}
          </div>
        </div>

        {connectedDevice?.hasDualMicrophones && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Mic className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">Micrófonos Detectados</span>
            </div>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-1">
                {connectedDevice.leftMicAvailable ? (
                  <Mic className="h-3 w-3 text-green-600" />
                ) : (
                  <MicOff className="h-3 w-3 text-red-600" />
                )}
                <span className={connectedDevice.leftMicAvailable ? "text-green-700" : "text-red-700"}>
                  Micrófono Izquierdo
                </span>
              </div>
              <div className="flex items-center gap-1">
                {connectedDevice.rightMicAvailable ? (
                  <Mic className="h-3 w-3 text-green-600" />
                ) : (
                  <MicOff className="h-3 w-3 text-red-600" />
                )}
                <span className={connectedDevice.rightMicAvailable ? "text-green-700" : "text-red-700"}>
                  Micrófono Derecho
                </span>
              </div>
            </div>
          </div>
        )}

        {!connectedDevice && (
          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Instrucciones:</strong> Asegúrate de que tus auriculares TWS estén en modo de emparejamiento. Para
              AirPods: mantén presionado el botón en el estuche hasta que la luz parpadee en blanco. Para otros TWS:
              consulta el manual de tu dispositivo.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
