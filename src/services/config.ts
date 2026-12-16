import { createDefaultConfig } from '@/config/defaults'
import { parseConfig } from '@/config/validate'
import type { GameConfig } from '@/types'

const key = 'mahjong-cheki.config.v1'

export function loadConfig() {
  try {
    const saved = localStorage.getItem(key)
    if (saved !== null) return parseConfig(saved)
  } catch {
    return createDefaultConfig()
  }
  return createDefaultConfig()
}

export function saveConfig(config: GameConfig) {
  localStorage.setItem(key, JSON.stringify(config))
}
