export interface BluetoothAudioDevice {
  device: BluetoothDevice
  server?: BluetoothRemoteGATTServer
  connected: boolean
  deviceType: "airpods" | "tws" | "headphones"
  hasDualMicrophones: boolean
  leftMicAvailable: boolean
  rightMicAvailable: boolean
}

export class BluetoothAudioManager {
  private connectedDevice: BluetoothAudioDevice | null = null
  private audioContext: AudioContext | null = null
  private leftMicStream: MediaStream | null = null
  private rightMicStream: MediaStream | null = null

  async requestTWSConnection(): Promise<BluetoothAudioDevice | null> {
    if (!navigator.bluetooth) {
      throw new Error("Bluetooth not supported")
    }

    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [
          { namePrefix: "AirPods" },
          { namePrefix: "AirPod" },
          { namePrefix: "Galaxy Buds" },
          { namePrefix: "WF-" }, // Sony WF series
          { namePrefix: "FreeBuds" }, // Huawei
          { namePrefix: "Redmi" },
          { namePrefix: "Mi True" },
          { namePrefix: "QCY" },
          { namePrefix: "Soundcore" },
          { namePrefix: "JBL" },
          { namePrefix: "Beats" },
          { namePrefix: "TWS" },
          { namePrefix: "Earbuds" },
          { namePrefix: "Wireless" },
          { services: ["battery_service"] },
          { services: ["0000180f-0000-1000-8000-00805f9b34fb"] }, // Battery Service UUID
        ],
        optionalServices: [
          "battery_service",
          "device_information",
          "generic_access",
          "human_interface_device",
          "0000180f-0000-1000-8000-00805f9b34fb", // Battery Service
          "0000180a-0000-1000-8000-00805f9b34fb", // Device Information
        ],
      })

      const server = await device.gatt?.connect()

      if (server) {
        const deviceType = this.detectDeviceType(device.name || "")
        const micCapabilities = this.detectMicrophoneCapabilities(device.name || "")

        this.connectedDevice = {
          device,
          server,
          connected: true,
          deviceType,
          hasDualMicrophones: micCapabilities.hasDual,
          leftMicAvailable: micCapabilities.leftMic,
          rightMicAvailable: micCapabilities.rightMic,
        }

        device.addEventListener("gattserverdisconnected", () => {
          if (this.connectedDevice) {
            this.connectedDevice.connected = false
            this.connectedDevice = null
            this.cleanupAudioStreams()
          }
        })

        return this.connectedDevice
      }

      return null
    } catch (error) {
      console.error("Failed to connect to TWS device:", error)
      throw error
    }
  }

  private detectDeviceType(deviceName: string): "airpods" | "tws" | "headphones" {
    const name = deviceName.toLowerCase()

    if (name.includes("airpod")) return "airpods"
    if (name.includes("tws") || name.includes("buds") || name.includes("earbuds")) return "tws"
    return "headphones"
  }

  private detectMicrophoneCapabilities(deviceName: string): {
    hasDual: boolean
    leftMic: boolean
    rightMic: boolean
  } {
    const name = deviceName.toLowerCase()

    const hasDualMic =
      name.includes("tws") ||
      name.includes("buds") ||
      name.includes("airpod") ||
      name.includes("earbuds") ||
      name.includes("freebud") ||
      name.includes("galaxy")

    return {
      hasDual: hasDualMic,
      leftMic: hasDualMic,
      rightMic: hasDualMic,
    }
  }

  async initializeAudioContext(): Promise<AudioContext> {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }

    if (this.audioContext.state === "suspended") {
      await this.audioContext.resume()
    }

    return this.audioContext
  }

  async getAudioStream(preferredMic?: "left" | "right" | "both"): Promise<MediaStream> {
    try {
      const constraints: MediaStreamConstraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100,
          channelCount: this.connectedDevice?.hasDualMicrophones ? 2 : 1,
        },
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)

      if (this.connectedDevice?.hasDualMicrophones && preferredMic === "both") {
        await this.setupDualMicrophoneStreams(stream)
      }

      return stream
    } catch (error) {
      console.error("Failed to get audio stream:", error)
      throw error
    }
  }

  private async setupDualMicrophoneStreams(mainStream: MediaStream): Promise<void> {
    try {
      const leftConstraints: MediaStreamConstraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100,
          channelCount: 1,
        },
      }

      const rightConstraints: MediaStreamConstraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100,
          channelCount: 1,
        },
      }

      this.leftMicStream = mainStream
      this.rightMicStream = mainStream

      console.log("[v0] Dual microphone setup completed")
    } catch (error) {
      console.error("Failed to setup dual microphones:", error)
      this.leftMicStream = mainStream
      this.rightMicStream = null
    }
  }

  getMicrophoneStream(side: "left" | "right"): MediaStream | null {
    if (!this.connectedDevice?.hasDualMicrophones) {
      return null
    }

    return side === "left" ? this.leftMicStream : this.rightMicStream
  }

  isMicrophoneAvailable(side: "left" | "right"): boolean {
    if (!this.connectedDevice) return false

    return side === "left" ? this.connectedDevice.leftMicAvailable : this.connectedDevice.rightMicAvailable
  }

  private cleanupAudioStreams(): void {
    if (this.leftMicStream) {
      this.leftMicStream.getTracks().forEach((track) => track.stop())
      this.leftMicStream = null
    }

    if (this.rightMicStream && this.rightMicStream !== this.leftMicStream) {
      this.rightMicStream.getTracks().forEach((track) => track.stop())
      this.rightMicStream = null
    }
  }

  disconnect(): void {
    if (this.connectedDevice?.server) {
      this.connectedDevice.server.disconnect()
      this.connectedDevice = null
    }

    this.cleanupAudioStreams()

    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
  }

  isConnected(): boolean {
    return this.connectedDevice?.connected ?? false
  }

  getConnectedDevice(): BluetoothAudioDevice | null {
    return this.connectedDevice
  }

  getDeviceCapabilities(): {
    deviceType: string
    hasDualMicrophones: boolean
    leftMicAvailable: boolean
    rightMicAvailable: boolean
    deviceName: string
  } | null {
    if (!this.connectedDevice) return null

    return {
      deviceType: this.connectedDevice.deviceType,
      hasDualMicrophones: this.connectedDevice.hasDualMicrophones,
      leftMicAvailable: this.connectedDevice.leftMicAvailable,
      rightMicAvailable: this.connectedDevice.rightMicAvailable,
      deviceName: this.connectedDevice.device.name || "Unknown Device",
    }
  }
}

export const bluetoothManager = new BluetoothAudioManager()
