import { create } from 'zustand'
type Language = 'zh-CN' | 'ja-JP'
export const usePreferences = create<{
  language: Language
  setLanguage: (language: Language) => void
}>((set) => ({
  language: 'zh-CN',
  setLanguage: (language) => set({ language }),
}))
