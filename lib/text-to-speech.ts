export class TextToSpeechManager {
  private synth: SpeechSynthesis | null = null
  private voices: SpeechSynthesisVoice[] = []

  constructor() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this.synth = window.speechSynthesis
      this.loadVoices()
    }
  }

  private loadVoices() {
    if (!this.synth) return

    const updateVoices = () => {
      this.voices = this.synth!.getVoices()
    }

    updateVoices()

    // Some browsers load voices asynchronously
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = updateVoices
    }
  }

  private getVoiceForLanguage(languageCode: string): SpeechSynthesisVoice | null {
    // Map language codes to more specific voice languages
    const languageMap: Record<string, string[]> = {
      en: ["en-US", "en-GB", "en"],
      es: ["es-ES", "es-MX", "es-US", "es"],
      fr: ["fr-FR", "fr-CA", "fr"],
      de: ["de-DE", "de"],
      it: ["it-IT", "it"],
      pt: ["pt-BR", "pt-PT", "pt"],
      ja: ["ja-JP", "ja"],
      ko: ["ko-KR", "ko"],
      zh: ["zh-CN", "zh-TW", "zh"],
      ar: ["ar-SA", "ar"],
    }

    const preferredLanguages = languageMap[languageCode] || [languageCode]

    for (const lang of preferredLanguages) {
      const voice = this.voices.find((v) => v.lang.startsWith(lang))
      if (voice) return voice
    }

    return null
  }

  async speak(text: string, languageCode: string): Promise<void> {
    if (!this.synth || !text.trim()) return

    // Stop any current speech
    this.synth.cancel()

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text)

      // Set voice based on language
      const voice = this.getVoiceForLanguage(languageCode)
      if (voice) {
        utterance.voice = voice
      }

      utterance.lang = languageCode
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 1

      utterance.onend = () => resolve()
      utterance.onerror = (event) => reject(event.error)

      this.synth!.speak(utterance)
    })
  }

  stop() {
    if (this.synth) {
      this.synth.cancel()
    }
  }

  isSupported(): boolean {
    return !!this.synth
  }

  getAvailableVoices(): SpeechSynthesisVoice[] {
    return this.voices
  }
}
