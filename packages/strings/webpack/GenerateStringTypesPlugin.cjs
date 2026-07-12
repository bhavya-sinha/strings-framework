'use strict'

// Webpack plugin (harness-core-ui analog of GenerateStringTypesPlugin) that
// regenerates an app's typed `generated/string-keys.ts` on every compilation.
// Values reach the bundle via yaml-loader (native HMR); this plugin only keeps
// the TypeScript key union in sync so add/rename-key needs no manual strings:gen.
//
// The write is diff-guarded (see writeIfChanged), so when keys are unchanged no
// file is written and no rebuild loop is triggered.

const { writeIfChanged } = require('./genStringTypes.cjs')

class GenerateStringTypesPlugin {
  /** @param {{ app: string }} options */
  constructor({ app } = {}) {
    if (!app) throw new Error('GenerateStringTypesPlugin requires an { app } name')
    this.app = app
  }

  apply(compiler) {
    compiler.hooks.emit.tapAsync('GenerateStringTypesPlugin', (_compilation, callback) => {
      try {
        writeIfChanged(this.app)
        callback()
      } catch (e) {
        callback(e)
      }
    })
  }
}

module.exports = { GenerateStringTypesPlugin }
