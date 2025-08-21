import { translationService } from "@/lib/groq-translation"

export interface SpeechRecognitionResult {
  text: string
  confidence: number
  isFinal: boolean
}

export class SpeechRecognitionManager {
  private recognition: any = null
  private isListening = false
  private onResult?: (result: SpeechRecognitionResult) => void
  private onError?: (error: string) => void

  constructor() {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition()
        this.setupRecognition()
      }
    }
  }

  private setupRecognition() {
    if (!this.recognition) return

    this.recognition.continuous = true
    this.recognition.interimResults = true
    this.recognition.maxAlternatives = 1

    this.recognition.onresult = (event: any) => {
      const result = event.results[event.results.length - 1]
      const transcript = result[0].transcript
      const confidence = result[0].confidence || 0.9
      const isFinal = result.isFinal

      if (this.onResult) {
        this.onResult({
          text: transcript,
          confidence,
          isFinal,
        })
      }
    }

    this.recognition.onerror = (event: any) => {
      if (this.onError) {
        this.onError(event.error)
      }
    }

    this.recognition.onend = () => {
      this.isListening = false
    }
  }

  setLanguage(languageCode: string) {
    if (this.recognition) {
      // Map our language codes to speech recognition language codes
      const languageMap: Record<string, string> = {
        en: "en-US",
        es: "es-ES",
        fr: "fr-FR",
        de: "de-DE",
        it: "it-IT",
        pt: "pt-BR",
        ja: "ja-JP",
        ko: "ko-KR",
        zh: "zh-CN",
        ar: "ar-SA",
      }

      this.recognition.lang = languageMap[languageCode] || languageCode
    }
  }

  start(onResult: (result: SpeechRecognitionResult) => void, onError?: (error: string) => void) {
    if (!this.recognition) {
      onError?.("Speech recognition not supported")
      return false
    }

    this.onResult = onResult
    this.onError = onError

    try {
      this.recognition.start()
      this.isListening = true
      return true
    } catch (error) {
      onError?.("Failed to start speech recognition")
      return false
    }
  }

  stop() {
    if (this.recognition && this.isListening) {
      this.recognition.stop()
      this.isListening = false
    }
  }

  isSupported(): boolean {
    return !!this.recognition
  }

  getIsListening(): boolean {
    return this.isListening
  }
}

export async function translateText(text: string, fromLang: string, toLang: string): Promise<string> {
  try {
    // Use the real Groq translation service
    const result = await translationService.translateText(text, fromLang, toLang)
    return result.translatedText
  } catch (error) {
    console.error("Translation error:", error)

    // Fallback to mock translations if Groq fails
    const mockTranslations: Record<string, Record<string, string>> = {
      // Spanish to other languages
      hola: { en: "hello", fr: "salut", de: "hallo", it: "ciao", pt: "olá" },
      "¿cómo estás?": {
        en: "how are you?",
        fr: "comment ça va?",
        de: "wie geht es dir?",
        it: "come stai?",
        pt: "como você está?",
      },
      "¿dónde está el restaurante?": {
        en: "where is the restaurant?",
        fr: "où est le restaurant?",
        de: "wo ist das restaurant?",
        it: "dove è il ristorante?",
        pt: "onde fica o restaurante?",
      },
      gracias: { en: "thank you", fr: "merci", de: "danke", it: "grazie", pt: "obrigado" },

      // English to other languages
      hello: { es: "hola", fr: "salut", de: "hallo", it: "ciao", pt: "olá" },
      "how are you": {
        es: "¿cómo estás?",
        fr: "comment ça va?",
        de: "wie geht es dir?",
        it: "come stai?",
        pt: "como você está?",
      },
      "thank you": { es: "gracias", fr: "merci", de: "danke", it: "grazie", pt: "obrigado" },
    }

    // Normalize text for lookup
    const normalizedText = text.toLowerCase().trim()
    const exactMatch = mockTranslations[normalizedText]?.[toLang]

    if (exactMatch) {
      return exactMatch
    }

    // Check for partial matches
    for (const [key, translations] of Object.entries(mockTranslations)) {
      if (normalizedText.includes(key) && translations[toLang]) {
        return translations[toLang]
      }
    }

    // Final fallback
    const languageNames: Record<string, string> = {
      en: "English",
      es: "Spanish",
      fr: "French",
      de: "German",
      it: "Italian",
      pt: "Portuguese",
      ja: "Japanese",
      ko: "Korean",
      zh: "Chinese",
      ar: "Arabic",
    }

    return `[${languageNames[toLang] || toLang}]: ${text}`
  }
}
