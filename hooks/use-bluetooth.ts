"use client"

import { useState, useEffect, useCallback } from "react"
import { bluetoothManager, type BluetoothAudioDevice } from "@/lib/bluetooth"

export function useBluetooth() {
  const [connectedDevice, setConnectedDevice] = useState<BluetoothAudioDevice | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [isSupported, setIsSupported] = useState(true)

  useEffect(() => {
    // Check if Web Bluetooth API is supported
    if (!navigator.bluetooth) {
      setIsSupported(false)
    }
  }, [])

  const connect = useCallback(async () => {
    if (!navigator.bluetooth) {
      throw new Error("Bluetooth not supported")
    }

    setIsConnecting(true)
    try {
      const device = await bluetoothManager.requestTWSConnection()
      setConnectedDevice(device)
      return device
    } catch (error) {
      console.error("Connection failed:", error)
      throw error
    } finally {
      setIsConnecting(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    bluetoothManager.disconnect()
    setConnectedDevice(null)
  }, [])

  const checkConnection = useCallback(() => {
    const device = bluetoothManager.getConnectedDevice()
    setConnectedDevice(device)
    return device
  }, [])

  const getMicrophoneStream = useCallback(async (side?: "left" | "right" | "both") => {
    if (!bluetoothManager.isConnected()) {
      throw new Error("No device connected")
    }
    return await bluetoothManager.getAudioStream(side)
  }, [])

  const isMicrophoneAvailable = useCallback((side: "left" | "right") => {
    return bluetoothManager.isMicrophoneAvailable(side)
  }, [])

  const getDeviceCapabilities = useCallback(() => {
    return bluetoothManager.getDeviceCapabilities()
  }, [])

  return {
    connectedDevice,
    isConnecting,
    isSupported,
    connect,
    disconnect,
    checkConnection,
    getMicrophoneStream,
    isMicrophoneAvailable,
    getDeviceCapabilities,
    isConnected: bluetoothManager.isConnected(),
  }
}
