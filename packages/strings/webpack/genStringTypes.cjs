'use strict'

// Self-contained (CJS) generator for an app's typed string keys.
// Mirrors the TypeScript CLI's `generateStringKeys` / key-collection logic in
// packages/strings/cli/gen.ts so the webpack plugin and `strings:gen` emit a
// BYTE-IDENTICAL `generated/string-keys.ts` (they must never fight over the file).
// Kept in .cjs (like harness-core-ui's generateTypes.cjs) so webpack.config.cjs
// can `require` it with no ESM/tsx bridging.

const fs = require('node:fs')
const path = require('node:path')

const yaml = require('js-yaml')

const WORKSPACE_ROOT = path.resolve(__dirname, '../../..')
const COMMON_STRINGS_ROOT = path.join(WORKSPACE_ROOT, 'packages/strings-common/strings')

// Flatten a nested object into dot-notation keys. Arrays are rejected (matches
// the CLI's flattenObject in packages/strings/cli/lib/shared.ts).
const flattenObject = (obj, prefix = '') => {
  const result = {}

  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key

    if (typeof value === 'string') {
      result[fullKey] = value
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, fullKey))
    } else if (Array.isArray(value)) {
      throw new Error(`Arrays are not allowed at key "${fullKey}"`)
    } else if (value != null) {
      throw new Error(`Unsupported value type at key "${fullKey}"`)
    }
  }

  return result
}

const readYaml = filePath => {
  const parsed = yaml.load(fs.readFileSync(filePath, 'utf8'))
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`Invalid YAML root in ${filePath}`)
  }
  return parsed
}

// The English namespace file for a namespace: the app's own namespace lives in
// the app; `common` lives in the strings-common package.
const enFileFor = (appName, namespace) =>
  namespace === 'common'
    ? path.join(COMMON_STRINGS_ROOT, 'en', 'common.yaml')
    : path.join(WORKSPACE_ROOT, 'apps', appName, 'src', 'strings', 'en', `${namespace}.yaml`)

// Discover the app's own namespaces from its en/ folder (every `<ns>.yaml`
// there that isn't a language subfolder). Always include `common`.
const discoverAppNamespaces = appName => {
  const enDir = path.join(WORKSPACE_ROOT, 'apps', appName, 'src', 'strings', 'en')
  const namespaces = new Set(['common'])
  if (fs.existsSync(enDir)) {
    for (const entry of fs.readdirSync(enDir, { withFileTypes: true })) {
      if (entry.isFile() && /\.ya?ml$/.test(entry.name)) {
        namespaces.add(entry.name.replace(/\.ya?ml$/, ''))
      }
    }
  }
  return [...namespaces]
}

// Build the sorted, unique `namespace.key` list for an app (English keys only).
const collectKeys = appName => {
  const keys = []
  for (const namespace of discoverAppNamespaces(appName)) {
    const file = enFileFor(appName, namespace)
    if (!fs.existsSync(file)) continue
    const flat = flattenObject(readYaml(file))
    for (const key of Object.keys(flat)) {
      keys.push(`${namespace}.${key}`)
    }
  }
  return keys
}

// Render the StringKeys union. Must match generateStringKeys in gen.ts exactly.
const renderStringKeys = keys => {
  const unique = [...new Set(keys)].sort()
  const lines = unique.map(key => `  | '${key}'`).join('\n')
  return `export type StringKeys =\n${lines}\n`
}

// Returns { path, content } for the app's generated string-keys.ts.
const genTypes = appName => {
  const target = path.join(WORKSPACE_ROOT, 'apps', appName, 'src', 'strings', 'generated', 'string-keys.ts')
  return { path: target, content: renderStringKeys(collectKeys(appName)) }
}

// Diff-guarded write (only writes if content changed) to avoid rebuild churn.
// Returns true if a write happened.
const writeIfChanged = appName => {
  const { path: target, content } = genTypes(appName)
  const existing = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null
  if (existing === content) return false
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, content, 'utf8')
  return true
}

module.exports = { genTypes, writeIfChanged, WORKSPACE_ROOT }
