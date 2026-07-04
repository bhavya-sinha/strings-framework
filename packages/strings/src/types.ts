export type StringKeys = string

export type StringVars = Record<string, string | number | boolean | null | undefined>

export interface UseStringsReturn {
  getString: (key: StringKeys, vars?: StringVars) => string
}
