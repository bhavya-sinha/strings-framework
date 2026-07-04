import { collectStringEntries } from './lib/shared.js'

export const runStatus = (): void => {
  const entries = collectStringEntries()
  const byNamespace = new Map<string, typeof entries>()

  for (const entry of entries) {
    const bucket = byNamespace.get(entry.namespace) ?? []
    bucket.push(entry)
    byNamespace.set(entry.namespace, bucket)
  }

  console.log('Strings catalog\n')
  console.log(`Total entries: ${entries.length}`)
  console.log(`Namespaces: ${byNamespace.size}\n`)

  for (const [namespace, nsEntries] of [...byNamespace.entries()].sort()) {
    const languages = [...new Set(nsEntries.map(entry => entry.language))].sort()
    console.log(`## ${namespace}`)
    console.log(`Languages: ${languages.join(', ')}`)

    const enKeys = new Set(nsEntries.filter(entry => entry.language === 'en').map(entry => entry.key))
    for (const language of languages) {
      if (language === 'en') continue
      const langKeys = new Set(
        nsEntries.filter(entry => entry.language === language).map(entry => entry.key.replace(`${namespace}.`, ''))
      )
      const covered = [...enKeys].filter(key => {
        const shortKey = key.replace(`${namespace}.`, '')
        return langKeys.has(shortKey)
      }).length
      const pct = enKeys.size === 0 ? 100 : Math.round((covered / enKeys.size) * 100)
      console.log(`  ${language} coverage: ${covered}/${enKeys.size} (${pct}%)`)
    }

    for (const entry of nsEntries.filter(e => e.language === 'en').slice(0, 5)) {
      console.log(`  - ${entry.key}: "${entry.value}"`)
    }
    if (nsEntries.filter(e => e.language === 'en').length > 5) {
      console.log(`  ... and ${nsEntries.filter(e => e.language === 'en').length - 5} more`)
    }
    console.log('')
  }
}

runStatus()
