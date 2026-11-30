import { copySettings, DEFAULT_SETTINGS, sanitizeSettings, SETTINGS_STORAGE_KEY, type Settings } from './settingsSchema'

export function exportSettingsToFile(settings: Settings): void {
  const exportedSettings = copySettings(settings)
  const blob = new Blob([JSON.stringify(exportedSettings, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'md-notepad-settings.json'
  anchor.click()
  URL.revokeObjectURL(url)
}

export function readSettingsFromFile(): Promise<Partial<Settings>> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,application/json'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) {
        reject(new Error('No file selected'))
        return
      }

      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const text = event.target?.result as string
          const parsed = sanitizeSettings(JSON.parse(text) as Partial<Settings>)
          try {
            const current = localStorage.getItem(SETTINGS_STORAGE_KEY)
            const existing = current ? JSON.parse(current) : {}
            const merged = {
              ...DEFAULT_SETTINGS,
              ...sanitizeSettings(existing as Partial<Settings>),
              ...parsed,
            }
            localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(merged))
          } catch (error) {
            console.error('Failed to save imported settings:', error)
          }
          resolve(parsed)
        } catch {
          reject(new Error('Invalid settings file'))
        }
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsText(file)
    }
    input.click()
  })
}
