import tailwindcssLogical from 'tailwindcss-logical'
import type { Config } from 'tailwindcss'
import plugin from 'tailwindcss/plugin'

import tailwindPlugin from './src/@core/tailwind/plugin'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,css}'],
  corePlugins: {
    preflight: false
  },
  important: '#__next',
  plugins: [
    tailwindcssLogical,
    tailwindPlugin,
    plugin(function ({ addComponents }) {
      addComponents({
        '.common-paper': {
          '@apply border border-divider bg-background rounded-lg p-6': {}
        }
      })
    })
  ],
  theme: {
    extend: {
      colors: {
        divider: '#2F2B3D1F',
        background: 'rgb(var(--background-color-rgb) / 0.88)'
      }
    }
  }
}

export default config
