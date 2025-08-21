"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { useBluetooth } from "@/hooks/use-bluetooth"
import { SpeechRecognitionManager } from "@/lib/speech-recognition"
import { TextToSpeechManager } from "@/lib/text-to-speech"
import { translationService } from "@/lib/groq-translation"
import {
  ArrowLeft,
  Mic,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Languages,
  Headphones,
  Activity,
  RotateCcw,
  Sparkles,
} from "lucide-react"

interface TranslationInterfaceProps {
  mode: "airpods" | "voice"
  onBack: () => void
}

interface TranscriptionEntry {
  id: string
  text: string
  translation: string
  timestamp: Date
  language: string
  isOriginal: boolean
}

const LANGUAGES = [
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "it", name: "Italiano", flag: "🇮🇹" },
  { code: "pt", name: "Português", flag: "🇵🇹" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
  { code: "zh", name: "中文", flag: "🇨🇳" },
  { code: "ar", name: "العربية", flag: "🇸🇦" },
]

export function TranslationInterface({ mode, onBack }: TranslationInterfaceProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [sourceLanguage, setSourceLanguage] = useState("es")
  const [targetLanguage, setTargetLanguage] = useState("en")
  const [transcriptions, setTranscriptions] = useState<TranscriptionEntry[]>([])
  const [currentText, setCurrentText] = useState("")
  const [isTranslating, setIsTranslating] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [interimText, setInterimText] = useState("")

  const { isConnected } = useBluetooth()
  const { toast } = useToast()
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const transcriptionsEndRef = useRef<HTMLDivElement>(null)
  const speechRecognitionRef = useRef<SpeechRecognitionManager | null>(null)
  const textToSpeechRef = useRef<TextToSpeechManager | null>(null)

  useEffect(() => {
    transcriptionsEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [transcriptions])

  useEffect(() => {
    speechRecognitionRef.current = new SpeechRecognitionManager()
    textToSpeechRef.current = new TextToSpeechManager()

    return () => {
      speechRecognitionRef.current?.stop()
      textToSpeechRef.current?.stop()
    }
  }, [])

  useEffect(() => {
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.setLanguage(sourceLanguage)
    }
  }, [sourceLanguage])

  useEffect(() => {
    if (isRecording && analyserRef.current) {
      const updateAudioLevel = () => {
        if (!analyserRef.current) return

        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
        analyserRef.current.getByteFrequencyData(dataArray)

        const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length
        setAudioLevel((average / 255) * 100)

        if (isRecording) {
          requestAnimationFrame(updateAudioLevel)
        }
      }
      updateAudioLevel()
    } else {
      setAudioLevel(0)
    }
  }, [isRecording])

  const startRecording = async () => {
    if (mode === "airpods" && !isConnected) {
      toast({
        title: "AirPods no conectados",
        description: "Conecta tus AirPods antes de iniciar la traducción",
        variant: "destructive",
      })
      return
    }

    if (!speechRecognitionRef.current?.isSupported()) {
      toast({
        title: "Reconocimiento de voz no soportado",
        description: "Tu navegador no soporta reconocimiento de voz",
        variant: "destructive",
      })
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100,
        },
      })

      audioContextRef.current = new AudioContext()
      const source = audioContextRef.current.createMediaStreamSource(stream)
      analyserRef.current = audioContextRef.current.createAnalyser()
      analyserRef.current.fftSize = 256
      source.connect(analyserRef.current)

      const success = speechRecognitionRef.current?.start(
        (result) => {
          if (result.isFinal) {
            handleFinalTranscription(result.text)
            setInterimText("")
          } else {
            setInterimText(result.text)
            setCurrentText(result.text)
          }
        },
        (error) => {
          console.error("Speech recognition error:", error)
          toast({
            title: "Error de reconocimiento",
            description: "Error en el reconocimiento de voz: " + error,
            variant: "destructive",
          })
        },
      )

      if (success) {
        setIsRecording(true)
        setIsListening(true)

        toast({
          title: "Grabación iniciada",
          description:
            mode === "airpods"
              ? "Habla naturalmente, la traducción se reproducirá en tus AirPods"
              : "Habla cerca del micrófono",
        })
      }
    } catch (error) {
      console.error("Error starting recording:", error)
      toast({
        title: "Error de micrófono",
        description: "No se pudo acceder al micrófono. Verifica los permisos.",
        variant: "destructive",
      })
    }
  }

  const stopRecording = () => {
    speechRecognitionRef.current?.stop()

    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }

    setIsRecording(false)
    setIsListening(false)
    setCurrentText("")
    setInterimText("")

    toast({
      title: "Grabación detenida",
      description: "La traducción se ha pausado",
    })
  }

  const handleFinalTranscription = async (text: string) => {
    if (!text.trim()) return

    setCurrentText(text)
    setIsTranslating(true)

    try {
      const result = await translationService.translateText(
        text,
        getLanguageName(sourceLanguage),
        getLanguageName(targetLanguage),
      )
      const translatedText = result.translatedText

      const newEntry: TranscriptionEntry = {
        id: Date.now().toString(),
        text: text,
        translation: translatedText,
        timestamp: new Date(),
        language: sourceLanguage,
        isOriginal: true,
      }

      setTranscriptions((prev) => [...prev, newEntry])
      setCurrentText("")
      setIsTranslating(false)

      if (!isMuted && textToSpeechRef.current) {
        await textToSpeechRef.current.speak(translatedText, targetLanguage)

        if (mode === "airpods") {
          toast({
            title: "Reproduciendo en AirPods",
            description: translatedText,
          })
        }
      }

      toast({
        title: "Traducción completada",
        description: `Traducido con IA: ${result.confidence * 100}% de confianza`,
      })
    } catch (error) {
      console.error("Translation error:", error)
      setIsTranslating(false)
      toast({
        title: "Error de traducción",
        description: "No se pudo traducir el texto. Verifica tu conexión.",
        variant: "destructive",
      })
    }
  }

  const swapLanguages = () => {
    const temp = sourceLanguage
    setSourceLanguage(targetLanguage)
    setTargetLanguage(temp)
  }

  const clearTranscriptions = () => {
    setTranscriptions([])
    toast({
      title: "Historial limpiado",
      description: "Se han eliminado todas las transcripciones",
    })
  }

  const getLanguageName = (code: string) => {
    return LANGUAGES.find((lang) => lang.code === code)?.name || code
  }

  const getLanguageFlag = (code: string) => {
    return LANGUAGES.find((lang) => lang.code === code)?.flag || "🌐"
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
            <div className="flex items-center gap-2">
              {mode === "airpods" ? (
                <Headphones className="h-5 w-5 text-primary" />
              ) : (
                <Mic className="h-5 w-5 text-accent" />
              )}
              <h1 className="text-xl font-bold">
                {mode === "airpods" ? "Traducción con AirPods" : "Traducción por Voz"}
              </h1>
              <Badge variant="secondary" className="bg-gradient-to-r from-primary/20 to-accent/20">
                <Sparkles className="h-3 w-3 mr-1" />
                IA Groq
              </Badge>
            </div>
            {isRecording && (
              <Badge variant="secondary" className="bg-red-100 text-red-800 animate-pulse">
                <Activity className="h-3 w-3 mr-1" />
                {isListening ? "Escuchando" : "Grabando"}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={clearTranscriptions} disabled={transcriptions.length === 0}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Limpiar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsMuted(!isMuted)}
              className={isMuted ? "text-red-600" : ""}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Languages className="h-5 w-5" />
                Configuración de idiomas
                <Badge variant="outline" className="ml-auto">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Traducción con IA
                </Badge>
              </CardTitle>
              <CardDescription>
                Selecciona los idiomas de origen y destino para la traducción con inteligencia artificial
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Idioma nativo (tu idioma)</label>
                  <Select value={sourceLanguage} onValueChange={setSourceLanguage}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map((lang) => (
                        <SelectItem key={lang.code} value={lang.code}>
                          <span className="flex items-center gap-2">
                            <span>{lang.flag}</span>
                            <span>{lang.name}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button variant="outline" size="sm" onClick={swapLanguages} className="mt-6 bg-transparent">
                  <RotateCcw className="h-4 w-4" />
                </Button>

                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Idioma de traducción</label>
                  <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map((lang) => (
                        <SelectItem key={lang.code} value={lang.code}>
                          <span className="flex items-center gap-2">
                            <span>{lang.flag}</span>
                            <span>{lang.name}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col items-center gap-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-2">
                    {isRecording ? (isListening ? "Escuchando..." : "Procesando...") : "Listo para traducir"}
                  </h3>
                  <p className="text-muted-foreground">
                    {mode === "airpods"
                      ? "La traducción con IA se reproducirá directamente en tus AirPods"
                      : "La traducción con IA se reproducirá por los altavoces del dispositivo"}
                  </p>
                </div>

                {isRecording && (
                  <div className="w-full max-w-xs">
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-500 to-red-500 transition-all duration-100"
                        style={{ width: `${audioLevel}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground text-center mt-1">Nivel de audio</p>
                  </div>
                )}

                {(currentText || interimText) && (
                  <div className="w-full max-w-md p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground mb-1">{interimText ? "Escuchando:" : "Procesando:"}</p>
                    <p className={`font-medium ${interimText ? "text-muted-foreground italic" : ""}`}>
                      {interimText || currentText}
                    </p>
                    {isTranslating && (
                      <div className="flex items-center justify-center gap-2 mt-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                        <span className="text-sm text-muted-foreground">Traduciendo con IA...</span>
                      </div>
                    )}
                  </div>
                )}

                <Button
                  size="mobile-record"
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`rounded-full ${
                    isRecording
                      ? "bg-red-500 hover:bg-red-600 text-white"
                      : mode === "airpods"
                        ? "bg-primary hover:bg-primary/90"
                        : "bg-accent hover:bg-accent/90"
                  }`}
                  disabled={mode === "airpods" && !isConnected}
                >
                  {isRecording ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
                </Button>

                <p className="text-sm text-muted-foreground">
                  {isRecording ? "Toca para pausar" : "Toca para iniciar"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Historial de traducción
                <Badge variant="outline" className="ml-auto">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Powered by Groq
                </Badge>
              </CardTitle>
              <CardDescription>
                Conversación entre {getLanguageFlag(sourceLanguage)} {getLanguageName(sourceLanguage)} y{" "}
                {getLanguageFlag(targetLanguage)} {getLanguageName(targetLanguage)} - Traducido con IA
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {transcriptions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Mic className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No hay traducciones aún</p>
                    <p className="text-sm">Inicia la grabación para comenzar a traducir</p>
                  </div>
                ) : (
                  transcriptions.map((entry) => (
                    <div key={entry.id} className="space-y-2">
                      <div className="flex items-start gap-3">
                        <div className="flex-1 space-y-2">
                          <div className="bg-primary/10 p-3 rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-medium text-primary">
                                {getLanguageFlag(sourceLanguage)} {getLanguageName(sourceLanguage)}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {entry.timestamp.toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-sm">{entry.text}</p>
                          </div>

                          <div className="bg-accent/10 p-3 rounded-lg ml-4">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-medium text-accent">
                                {getLanguageFlag(targetLanguage)} {getLanguageName(targetLanguage)}
                              </span>
                            </div>
                            <p className="text-sm">{entry.translation}</p>
                          </div>
                        </div>
                      </div>
                      <Separator />
                    </div>
                  ))
                )}
                <div ref={transcriptionsEndRef} />
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
