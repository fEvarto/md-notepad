export const APP_THEMES = ['none', 'christmas'] as const

export type AppTheme = (typeof APP_THEMES)[number]

export function parseAppTheme(value: unknown): AppTheme {
  if (typeof value === 'string' && (APP_THEMES as readonly string[]).includes(value)) {
    return value as AppTheme
  }
  return 'none'
}
