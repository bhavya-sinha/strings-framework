import fs from 'node:fs'
import path from 'node:path'

import yaml from 'js-yaml'

export const WORKSPACE_ROOT = path.resolve(import.meta.dirname, '../../../..')

export const APP_GLOB = 'apps/*/src/strings'
export const COMMON_STRINGS_ROOT = 'packages/strings-common/strings'

export interface StringEntry {
  key: string
  namespace: string
  value: string
  file: string
  language: string
}

export interface YamlValidationError {
  file: string
  message: string
}

const KEY_PATTERN = /^[A-Za-z0-9_]+$/

export const readYamlFile = (filePath: string): Record<string, unknown> => {
  const content = fs.readFileSync(filePath, 'utf8')
  const parsed = yaml.load(content)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`Invalid YAML root in ${filePath}`)
  }
  return parsed as Record<string, unknown>
}

export const flattenObject = (
  obj: Record<string, unknown>,
  prefix = ''
): Record<string, string> => {
  const result: Record<string, string> = {}

  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key

    if (typeof value === 'string') {
      result[fullKey] = value
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value as Record<string, unknown>, fullKey))
    } else if (Array.isArray(value)) {
      throw new Error(`Arrays are not allowed at key "${fullKey}"`)
    } else if (value != null) {
      throw new Error(`Unsupported value type at key "${fullKey}"`)
    }
  }

  return result
}

export const unflattenObject = (flat: Record<string, string>): Record<string, unknown> => {
  const result: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split('.')
    let current = result

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i]
      if (!(part in current)) {
        current[part] = {}
      }
      current = current[part] as Record<string, unknown>
    }

    current[parts[parts.length - 1]] = value
  }

  return result
}

export const validateYamlContent = (filePath: string, content: Record<string, unknown>): YamlValidationError[] => {
  const errors: YamlValidationError[] = []
  const flat = flattenObject(content)

  for (const key of Object.keys(flat)) {
    const segments = key.split('.')
    for (const segment of segments) {
      if (!KEY_PATTERN.test(segment)) {
        errors.push({ file: filePath, message: `Invalid key segment "${segment}" in "${key}"` })
      }
    }

    if (!flat[key]?.trim()) {
      errors.push({ file: filePath, message: `Empty value for key "${key}"` })
    }
  }

  const pluralOnes = Object.keys(flat).filter(k => k.endsWith('_one'))
  for (const oneKey of pluralOnes) {
    const otherKey = oneKey.replace(/_one$/, '_other')
    if (!(otherKey in flat)) {
      errors.push({ file: filePath, message: `Plural key "${oneKey}" requires "${otherKey}"` })
    }
  }

  return errors
}

export const discoverYamlFiles = (): string[] => {
  const files: string[] = []

  const appsDir = path.join(WORKSPACE_ROOT, 'apps')
  if (fs.existsSync(appsDir)) {
    for (const app of fs.readdirSync(appsDir)) {
      const stringsDir = path.join(appsDir, app, 'src', 'strings')
      if (!fs.existsSync(stringsDir)) continue
      collectYamlFiles(stringsDir, files)
    }
  }

  const commonDir = path.join(WORKSPACE_ROOT, COMMON_STRINGS_ROOT)
  if (fs.existsSync(commonDir)) {
    collectYamlFiles(commonDir, files)
  }

  return files.sort()
}

const collectYamlFiles = (dir: string, files: string[]): void => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      collectYamlFiles(fullPath, files)
    } else if (entry.name.endsWith('.yaml') || entry.name.endsWith('.yml')) {
      files.push(fullPath)
    }
  }
}

export const parseYamlPath = (
  filePath: string
): { language: string; namespace: string; projectRoot: string; outputRoot: string } | null => {
  const relative = path.relative(WORKSPACE_ROOT, filePath).replace(/\\/g, '/')

  const appMatch = relative.match(/^apps\/([^/]+)\/src\/strings\/([^/]+)\/([^/]+)\.ya?ml$/)
  if (appMatch) {
    const [, appName, language, namespaceFile] = appMatch
    const namespace = namespaceFile.replace(/\.ya?ml$/, '')
    return {
      language,
      namespace,
      projectRoot: path.join(WORKSPACE_ROOT, 'apps', appName),
      outputRoot: path.join(WORKSPACE_ROOT, 'apps', appName, 'src', 'strings', 'generated')
    }
  }

  const commonMatch = relative.match(/^packages\/strings-common\/strings\/([^/]+)\/([^/]+)\.ya?ml$/)
  if (commonMatch) {
    const [, language, namespaceFile] = commonMatch
    const namespace = namespaceFile.replace(/\.ya?ml$/, '')
    return {
      language,
      namespace,
      projectRoot: path.join(WORKSPACE_ROOT, 'packages/strings-common'),
      outputRoot: path.join(WORKSPACE_ROOT, 'packages/strings-common', 'generated')
    }
  }

  return null
}

export const collectStringEntries = (): StringEntry[] => {
  const entries: StringEntry[] = []

  for (const file of discoverYamlFiles()) {
    const meta = parseYamlPath(file)
    if (!meta) continue

    const content = readYamlFile(file)
    const flat = flattenObject(content)

    for (const [key, value] of Object.entries(flat)) {
      entries.push({
        key: `${meta.namespace}.${key}`,
        namespace: meta.namespace,
        value,
        file,
        language: meta.language
      })
    }
  }

  return entries
}

export const normalizeValue = (value: string): string => {
  return value
    .toLowerCase()
    .replace(/\{\{[^}]+\}\}/g, '{{var}}')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export const writeJson = (filePath: string, data: unknown): void => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
}

export const getAppNames = (): string[] => {
  const appsDir = path.join(WORKSPACE_ROOT, 'apps')
  if (!fs.existsSync(appsDir)) return []
  return fs
    .readdirSync(appsDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort()
}

export const getAppStringsDir = (appName: string): string => {
  return path.join(WORKSPACE_ROOT, 'apps', appName, 'src', 'strings')
}

// Webpack apps import YAML directly via yaml-loader, so they don't emit runtime
// JSON. Detected by the presence of a webpack config in the app root.
export const isWebpackApp = (appName: string): boolean => {
  return fs.existsSync(path.join(WORKSPACE_ROOT, 'apps', appName, 'webpack.config.cjs'))
}
