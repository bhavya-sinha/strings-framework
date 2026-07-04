import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { i18n } from './i18n'
import type { StringKeys, StringVars, UseStringsReturn } from './types'
import { warnMissingKeyOnce } from './utils'

const resolveKey = (key: StringKeys): { namespace: string; keyPath: string } => {
  const dotIndex = key.indexOf('.')
  if (dotIndex === -1) {
    return { namespace: key, keyPath: key }
  }
  return {
    namespace: key.slice(0, dotIndex),
    keyPath: key.slice(dotIndex + 1)
  }
}

export const getString = (key: StringKeys, vars?: StringVars): string => {
  const { namespace, keyPath } = resolveKey(key)
  const result = i18n.t(keyPath, { ...vars, ns: namespace, defaultValue: key })

  if (result === key) {
    warnMissingKeyOnce(key)
  }

  return result
}

export const useStrings = (): UseStringsReturn => {
  useTranslation()

  const getStringCallback = useCallback((key: StringKeys, vars?: StringVars) => getString(key, vars), [])

  return { getString: getStringCallback }
}
