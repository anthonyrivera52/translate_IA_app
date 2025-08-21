"use client"

import { groq } from "@ai-sdk/groq"
import { generateText } from "ai"

export interface TranslationResult {
  translatedText: string
  confidence: number
  detectedLanguage?: string
}

export class GroqTranslationService {
  private static instance: GroqTranslationService

  static getInstance(): GroqTranslationService {
    if (!GroqTranslationService.instance) {
      GroqTranslationService.instance = new GroqTranslationService()
    }
    return GroqTranslationService.instance
  }

  async translateText(text: string, fromLanguage: string, toLanguage: string): Promise<TranslationResult> {
    try {
      const { text: translatedText } = await generateText({
        model: groq("llama-3.1-8b-instant"),
        prompt: `Translate the following text from ${fromLanguage} to ${toLanguage}. Only return the translation, no explanations:

Text to translate: "${text}"

Translation:`,
        temperature: 0.1,
        maxTokens: 500,
      })

      return {
        translatedText: translatedText.trim(),
        confidence: 0.95,
        detectedLanguage: fromLanguage,
      }
    } catch (error) {
      console.error("Translation error:", error)
      throw new Error("Translation failed. Please try again.")
    }
  }

  async detectLanguage(text: string): Promise<string> {
    try {
      const { text: detectedLang } = await generateText({
        model: groq("llama-3.1-8b-instant"),
        prompt: `Detect the language of this text and return only the language name in English (e.g., "Spanish", "French", "German"):

Text: "${text}"

Language:`,
        temperature: 0.1,
        maxTokens: 50,
      })

      return detectedLang.trim()
    } catch (error) {
      console.error("Language detection error:", error)
      return "Unknown"
    }
  }
}

export const translationService = GroqTranslationService.getInstance()
