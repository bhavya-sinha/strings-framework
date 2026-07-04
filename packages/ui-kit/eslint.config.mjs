import { defineConfig, globalIgnores } from 'eslint/config'

import baseConfig from '../../eslint.packages.config.mjs'

export default defineConfig([
  ...baseConfig,
  globalIgnores(['eslint.config.mjs', 'tailwind-preset.js', 'tailwind.config.ts'])
])
