import fs from 'node:fs'
import path from 'node:path'

import {
  discoverYamlFiles,
  flattenObject,
  getAppNames,
  getAppStringsDir,
  isWebpackApp,
  parseYamlPath,
  readYamlFile,
  unflattenObject,
  validateYamlContent,
  writeJson,
  WORKSPACE_ROOT
} from './lib/shared.js'

const generateStringKeys = (keys: string[]): string => {
  const unique = [...new Set(keys)].sort()
  const lines = unique.map(key => `  | '${key}'`).join('\n')
  return `export type StringKeys =\n${lines}\n`
}

const generateRegisterCalls = (namespaces: string[]): string =>
  namespaces.map(ns => `registerNamespace('${ns}', { en: ${ns}En as Record<string, unknown> })`).join('\n')

const generateLazyRegistrations = (namespaces: string[]): string =>
  namespaces
    .map(
      ns => `registerLazyNamespace('${ns}', async (language: string) => {
  if (language === 'en') return {}
  return loadLazyNamespace(language, '${ns}')
})`
    )
    .join('\n\n')

// JSON-importing variant (Vite apps). Values come from the generated JSON, so
// value changes require re-running strings:gen (or strings:watch).
const generateAppI18n = (namespaces: string[]): string => {
  return `import { registerNamespace, registerLazyNamespace } from '@poc/strings'

${namespaces.map(ns => `import ${ns}En from './generated/en/${ns}.json'`).join('\n')}

// Lazy (non-English) namespaces are loaded on demand via a dynamic import so
// this works under both webpack and Vite. Only 'fr' and 'es' are known targets;
// missing files resolve to an empty bundle (i18next falls back to English).
const LAZY_LANGUAGES = ['fr', 'es']

const loadLazyNamespace = async (language: string, namespace: string): Promise<Record<string, unknown>> => {
  if (!LAZY_LANGUAGES.includes(language)) return {}
  try {
    const mod = await import(
      /* webpackChunkName: "strings-[request]" */
      \`./generated/\${language}/\${namespace}.json\`
    )
    return (mod.default ?? mod) as Record<string, unknown>
  } catch {
    return {}
  }
}

${generateRegisterCalls(namespaces)}

${generateLazyRegistrations(namespaces)}
`
}

// English (eager) import path for a namespace in a webpack app. The app's own
// namespace lives in the app; `common` lives in the strings-common package
// (resolved via the `@poc/strings-common` webpack alias). No files are copied.
const yamlEnImport = (namespace: string): string =>
  namespace === 'common'
    ? `@poc/strings-common/strings/en/common.yaml`
    : `./en/${namespace}.yaml`

// A lazy dynamic-import case for one namespace. The path keeps `${language}`
// dynamic (so any lazy language resolves) but a static prefix so webpack can
// code-split. common resolves from the package; app namespaces from the app.
const yamlLazyCase = (namespace: string): string => {
  const importExpr =
    namespace === 'common'
      ? '`@poc/strings-common/strings/${language}/common.yaml`'
      : `\`./\${language}/${namespace}.yaml\``
  return `    case '${namespace}': {
      const mod = await import(
        /* webpackChunkName: "strings-${namespace}-[request]" */
        ${importExpr}
      )
      return ((mod as { default?: Record<string, unknown> }).default ?? mod) as Record<string, unknown>
    }`
}

// YAML-importing variant (webpack apps with yaml-loader). YAML is a first-class
// module in the bundler graph, so value edits hot-reload natively with no
// regeneration step. The generated JSON is not used at runtime for these apps.
const generateAppI18nYaml = (namespaces: string[]): string => {
  return `import { registerNamespace, registerLazyNamespace } from '@poc/strings'

${namespaces.map(ns => `import ${ns}En from '${yamlEnImport(ns)}'`).join('\n')}

// Lazy (non-English) namespaces load on demand via dynamic import of YAML,
// which the yaml-loader turns into JSON modules (separate chunks per language).
const LAZY_LANGUAGES = ['fr', 'es']

const loadLazyNamespace = async (language: string, namespace: string): Promise<Record<string, unknown>> => {
  if (!LAZY_LANGUAGES.includes(language)) return {}
  try {
    switch (namespace) {
${namespaces.map(yamlLazyCase).join('\n')}
      default:
        return {}
    }
  } catch {
    return {}
  }
}

${generateRegisterCalls(namespaces)}

${generateLazyRegistrations(namespaces)}
`
}

const generateForApp = (appName: string): void => {
  const stringsDir = getAppStringsDir(appName)
  if (!fs.existsSync(stringsDir)) return

  const yamlFiles = discoverYamlFiles().filter(file => file.includes(`/apps/${appName}/src/strings/`))
  const commonYamlFiles = discoverYamlFiles().filter(file => file.includes('packages/strings-common/strings/'))

  const namespaces = new Set<string>(['common'])
  const allKeys: string[] = []

  // Webpack apps import YAML directly via yaml-loader (no runtime JSON emitted);
  // Vite apps import the generated JSON.
  const webpackApp = isWebpackApp(appName)

  for (const file of [...yamlFiles, ...commonYamlFiles]) {
    const meta = parseYamlPath(file)
    if (!meta) continue
    if (file.includes('packages/strings-common') && meta.namespace !== 'common') continue
    if (file.includes(`/apps/${appName}/`) && meta.namespace !== appName && meta.namespace !== 'common') continue

    if (file.includes(`/apps/${appName}/`)) {
      namespaces.add(meta.namespace)
    }

    const content = readYamlFile(file)
    const flat = flattenObject(content)

    // Webpack apps import YAML directly (own namespace from the app, `common`
    // from the strings-common package via alias), so no runtime JSON is written.
    // Vite apps import the generated JSON.
    if (!webpackApp) {
      const nested = unflattenObject(flat)
      const outputPath = path.join(stringsDir, 'generated', meta.language, `${meta.namespace}.json`)
      writeJson(outputPath, nested)
    }

    if (meta.language === 'en') {
      for (const key of Object.keys(flat)) {
        allKeys.push(`${meta.namespace}.${key}`)
      }
    }
  }

  const appNamespaces = [...namespaces].filter(ns => ns === appName || ns === 'common')
  const appI18nPath = path.join(stringsDir, 'app-i18n.ts')
  const appI18nContent = webpackApp ? generateAppI18nYaml(appNamespaces) : generateAppI18n(appNamespaces)
  fs.writeFileSync(appI18nPath, appI18nContent, 'utf8')

  const typesPath = path.join(stringsDir, 'generated', 'string-keys.ts')
  fs.writeFileSync(typesPath, generateStringKeys(allKeys), 'utf8')
}

const generateCommon = (): void => {
  const commonFiles = discoverYamlFiles().filter(file => file.includes('packages/strings-common/strings/'))
  const outputRoot = path.join(WORKSPACE_ROOT, 'packages/strings-common/generated')
  const keys: string[] = []

  for (const file of commonFiles) {
    const meta = parseYamlPath(file)
    if (!meta) continue

    const content = readYamlFile(file)
    const flat = flattenObject(content)
    writeJson(path.join(outputRoot, meta.language, `${meta.namespace}.json`), unflattenObject(flat))

    if (meta.language === 'en') {
      for (const key of Object.keys(flat)) {
        keys.push(`${meta.namespace}.${key}`)
      }
    }
  }

  writeJson(path.join(outputRoot, 'string-keys.json'), keys)
}

export const runGen = (): void => {
  const errors: string[] = []

  for (const file of discoverYamlFiles()) {
    try {
      const content = readYamlFile(file)
      const validationErrors = validateYamlContent(file, content)
      for (const err of validationErrors) {
        errors.push(`${err.file}: ${err.message}`)
      }
    } catch (error) {
      errors.push(`${file}: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  if (errors.length > 0) {
    console.error('YAML validation failed:')
    for (const err of errors) console.error(`  - ${err}`)
    process.exit(1)
  }

  generateCommon()

  for (const appName of getAppNames()) {
    generateForApp(appName)
  }

  console.log('strings:gen completed successfully')
}

const isMain = import.meta.url === `file://${process.argv[1]}`

if (isMain) {
  const watch = process.argv.includes('--watch')

  if (watch) {
    console.log('Watching YAML files for changes...')
    runGen()
    const watchDirs = [
      path.join(WORKSPACE_ROOT, 'apps'),
      path.join(WORKSPACE_ROOT, 'packages/strings-common/strings')
    ]
    for (const dir of watchDirs) {
      fs.watch(dir, { recursive: true }, (_event, filename) => {
        if (filename && (filename.endsWith('.yaml') || filename.endsWith('.yml'))) {
          console.log(`Regenerating due to change: ${filename}`)
          runGen()
        }
      })
    }
  } else {
    runGen()
  }
}
