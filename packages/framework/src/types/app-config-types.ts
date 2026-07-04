export interface AppConfig {
  theme?: 'light' | 'dark'
  locale?: string
  [key: string]: unknown
}
