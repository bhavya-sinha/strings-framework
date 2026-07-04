import fs from 'node:fs'
import path from 'node:path'

import {
  discoverYamlFiles,
  flattenObject,
  getAppNames,
  getAppStringsDir,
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

const generateAppI18n = (namespaces: string[]): string => {
  const registerCalls = namespaces
    .map(ns => `registerNamespace('${ns}', { en: ${ns}En as Record<string, unknown> })`)
    .join('\n')

  const lazyRegistrations = namespaces
    .map(
      ns => `registerLazyNamespace('${ns}', async (language: string) => {
  if (language === 'en') return {}
  const loader = lazyModules[\`./generated/\${language}/${ns}.json\`]
  if (!loader) return {}
  return (await loader()) as Record<string, unknown>
})`
    )
    .join('\n\n')

  return `import { registerNamespace, registerLazyNamespace } from '@poc/strings'

${namespaces.map(ns => `import ${ns}En from './generated/en/${ns}.json'`).join('\n')}

const lazyModules = import.meta.glob(['./generated/fr/*.json', './generated/es/*.json'], { import: 'default' })

${registerCalls}

${lazyRegistrations}
`
}

const generateForApp = (appName: string): void => {
  const stringsDir = getAppStringsDir(appName)
  if (!fs.existsSync(stringsDir)) return

  const yamlFiles = discoverYamlFiles().filter(file => file.includes(`/apps/${appName}/src/strings/`))
  const commonYamlFiles = discoverYamlFiles().filter(file => file.includes('packages/strings-common/strings/'))

  const namespaces = new Set<string>(['common'])
  const allKeys: string[] = []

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
    const nested = unflattenObject(flat)

    const outputPath = path.join(stringsDir, 'generated', meta.language, `${meta.namespace}.json`)
    writeJson(outputPath, nested)

    if (meta.language === 'en') {
      for (const key of Object.keys(flat)) {
        allKeys.push(`${meta.namespace}.${key}`)
      }
    }
  }

  const appNamespaces = [...namespaces].filter(ns => ns === appName || ns === 'common')
  const appI18nPath = path.join(stringsDir, 'app-i18n.ts')
  fs.writeFileSync(appI18nPath, generateAppI18n(appNamespaces), 'utf8')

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
