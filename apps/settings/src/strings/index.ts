import strings from './strings.json'

type SettingsStrings = typeof strings

type FlattenKeys<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends object ? FlattenKeys<T[K], `${Prefix}${K}.`> : `${Prefix}${K}`
}[keyof T & string]

export type SettingsStringPath = FlattenKeys<SettingsStrings>

export const getSettingsString = (path: SettingsStringPath, params?: Record<string, string | number>): string => {
  const keys = path.split('.')
  let value: unknown = strings

  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = (value as Record<string, unknown>)[key]
    } else {
      console.warn(`String path not found: ${path}`)
      return path
    }
  }

  if (typeof value !== 'string') {
    console.warn(`String path does not resolve to a string: ${path}`)
    return path
  }

  if (params) {
    return value.replace(/\{(\w+)\}/g, (match, key) => {
      return key in params ? String(params[key] ?? '') : match
    })
  }

  return value
}

export { strings as settingsStrings }
