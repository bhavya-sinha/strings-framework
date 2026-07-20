import fs from 'node:fs'
import path from 'node:path'

import {
  collectStringEntries,
  discoverYamlFiles,
  flattenObject,
  getAppNames,
  getAppStringsDir,
  isWebpackApp,
  normalizeValue,
  parseYamlPath,
  readYamlFile,
  unflattenObject,
  WORKSPACE_ROOT
} from './lib/shared.js'

interface AllowlistEntry {
  keys: string[]
  reason: string
  owner: string
}

const loadAllowlist = (): AllowlistEntry[] => {
  const allowlistPath = path.join(WORKSPACE_ROOT, 'strings.allowlist.json')
  if (!fs.existsSync(allowlistPath)) return []
  return JSON.parse(fs.readFileSync(allowlistPath, 'utf8')) as AllowlistEntry[]
}

const isAllowlisted = (keyA: string, keyB: string, allowlist: AllowlistEntry[]): boolean => {
  return allowlist.some(entry => entry.keys.includes(keyA) && entry.keys.includes(keyB))
}

const tokenize = (value: string): Set<string> => {
  return new Set(
    normalizeValue(value)
      .split(/\s+/)
      .filter(token => token.length > 2)
  )
}

const jaccardSimilarity = (a: Set<string>, b: Set<string>): number => {
  const intersection = [...a].filter(token => b.has(token)).length
  const union = new Set([...a, ...b]).size
  return union === 0 ? 0 : intersection / union
}

const levenshtein = (a: string, b: string): number => {
  const matrix = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0))
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost)
    }
  }

  return matrix[a.length][b.length]
}

const normalizedSimilarity = (a: string, b: string): number => {
  const normA = normalizeValue(a)
  const normB = normalizeValue(b)
  const maxLen = Math.max(normA.length, normB.length)
  if (maxLen === 0) return 1
  return 1 - levenshtein(normA, normB) / maxLen
}

const checkDuplicates = (entries: ReturnType<typeof collectStringEntries>, allowlist: AllowlistEntry[]) => {
  const errors: string[] = []
  const warnings: string[] = []
  const english = entries.filter(entry => entry.language === 'en')

  for (let i = 0; i < english.length; i++) {
    for (let j = i + 1; j < english.length; j++) {
      const a = english[i]
      const b = english[j]
      if (a.key === b.key) continue
      if (isAllowlisted(a.key, b.key, allowlist)) continue

      const isPluralPair =
        (a.key.endsWith('_one') && b.key === a.key.replace(/_one$/, '_other')) ||
        (b.key.endsWith('_one') && a.key === b.key.replace(/_one$/, '_other'))
      if (isPluralPair) continue

      const exact = a.value === b.value
      const normalizedEqual = normalizeValue(a.value) === normalizeValue(b.value)

      if (exact || normalizedEqual) {
        errors.push(`Duplicate value "${a.value}" in ${a.key} and ${b.key}. Consider common.*`)
        continue
      }

      const lengthDelta = Math.abs(a.value.length - b.value.length)
      if (lengthDelta > Math.max(a.value.length, b.value.length) * 0.5) continue

      const tokenSim = jaccardSimilarity(tokenize(a.value), tokenize(b.value))
      const editSim = normalizedSimilarity(a.value, b.value)
      const score = Math.max(tokenSim, editSim)

      if (score >= 0.9) {
        errors.push(
          `Near-duplicate (${Math.round(score * 100)}%) between ${a.key} and ${b.key}. Consider common.*`
        )
      } else if (score >= 0.75) {
        warnings.push(
          `Possible near-duplicate (${Math.round(score * 100)}%) between ${a.key} and ${b.key}. Consider common.*`
        )
      }
    }
  }

  return { errors, warnings }
}

const checkLanguageCoverage = () => {
  const errors: string[] = []
  const warnings: string[] = []

  for (const appName of getAppNames()) {
    const stringsDir = getAppStringsDir(appName)
    const enDir = path.join(stringsDir, 'en')
    if (!fs.existsSync(enDir)) continue

    const enFiles = fs.readdirSync(enDir).filter(file => file.endsWith('.yaml'))
    for (const enFile of enFiles) {
      const namespace = enFile.replace('.yaml', '')
      const enPath = path.join(enDir, enFile)
      const enFlat = flattenObject(readYamlFile(enPath))

      const langDirs = fs
        .readdirSync(stringsDir, { withFileTypes: true })
        .filter(entry => entry.isDirectory() && entry.name !== 'generated' && entry.name !== 'en')
        .map(entry => entry.name)

      for (const language of langDirs) {
        const langPath = path.join(stringsDir, language, enFile)
        if (!fs.existsSync(langPath)) {
          warnings.push(`Missing ${language}/${enFile} for app ${appName}`)
          continue
        }

        const langFlat = flattenObject(readYamlFile(langPath))
        for (const key of Object.keys(enFlat)) {
          if (!(key in langFlat)) {
            warnings.push(`Missing ${language} translation for ${namespace}.${key} in ${appName}`)
          }
        }

        for (const key of Object.keys(langFlat)) {
          if (!(key in enFlat)) {
            warnings.push(`Orphan ${language} key ${namespace}.${key} in ${appName} (no en counterpart)`)
          }
        }
      }
    }
  }

  return { errors, warnings }
}

const expectedJson = (filePath: string): string => {
  const meta = parseYamlPath(filePath)
  if (!meta) return ''
  const content = readYamlFile(filePath)
  const flat = flattenObject(content)
  return `${JSON.stringify(unflattenObject(flat), null, 2)}\n`
}

const checkStaleGenerated = (ci: boolean): string[] => {
  if (!ci) return []

  const stale: string[] = []

  for (const file of discoverYamlFiles()) {
    const meta = parseYamlPath(file)
    if (!meta) continue
    // Webpack apps import YAML directly and emit no runtime JSON, so there is
    // nothing to compare against for staleness.
    const appMatch = path.relative(WORKSPACE_ROOT, file).replace(/\\/g, '/').match(/^apps\/([^/]+)\//)
    if (appMatch && isWebpackApp(appMatch[1])) continue
    const jsonPath = path.join(meta.outputRoot, meta.language, `${meta.namespace}.json`)
    const expected = expectedJson(file)
    const actual = fs.existsSync(jsonPath) ? fs.readFileSync(jsonPath, 'utf8') : ''
    if (expected !== actual) {
      stale.push(path.relative(WORKSPACE_ROOT, jsonPath))
    }
  }

  return stale
}

export const runLint = (): void => {
  const ci = process.argv.includes('--ci')
  const allowlist = loadAllowlist()
  const entries = collectStringEntries()

  const duplicateResults = checkDuplicates(entries, allowlist)
  const coverageResults = checkLanguageCoverage()
  const stale = checkStaleGenerated(ci)

  const errors = [...duplicateResults.errors, ...coverageResults.errors]
  const warnings = [...duplicateResults.warnings, ...coverageResults.warnings]

  if (stale.length > 0) {
    errors.push(`Stale generated files (run pnpm strings:gen): ${stale.join(', ')}`)
  }

  for (const warning of warnings) console.warn(`WARN: ${warning}`)

  if (errors.length > 0) {
    console.error('strings:lint failed:')
    for (const error of errors) console.error(`  - ${error}`)
    process.exit(1)
  }

  console.log('strings:lint passed')
}

const isMain = import.meta.url === `file://${process.argv[1]}`

if (isMain) {
  runLint()
}
