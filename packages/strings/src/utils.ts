const warnedKeys = new Set<string>()

export const escapeHtml = (value: unknown): string => {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export const escapeVars = (vars?: Record<string, unknown>): Record<string, unknown> | undefined => {
  if (!vars) return undefined
  return Object.fromEntries(Object.entries(vars).map(([key, value]) => [key, escapeHtml(value)]))
}

export const warnMissingKeyOnce = (key: string): void => {
  if (warnedKeys.has(key)) return
  warnedKeys.add(key)
  console.warn(`String key not found: ${key}`)
}

export const resetWarnedKeys = (): void => {
  warnedKeys.clear()
}
