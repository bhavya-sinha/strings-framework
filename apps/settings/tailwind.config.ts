/** @type {import('tailwindcss').Config} */
import uiKitPreset from '@poc/ui-kit/tailwind-preset'

export default {
  presets: [uiKitPreset],
  content: ['./index.html', './src/**/*.{ts,tsx}', '../../packages/ui-kit/src/**/*.{ts,tsx}']
}
