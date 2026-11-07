import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const require = createRequire(import.meta.url)

// Dictionaries shipped with the app. Each one is exposed as a virtual module
// so it can be lazily imported only when its language is selected.
const BUNDLED_DICTIONARIES: Record<string, string> = {
  en: 'dictionary-en',
  'en-gb': 'dictionary-en-gb',
  fr: 'dictionary-fr',
  de: 'dictionary-de',
  es: 'dictionary-es',
}

const VIRTUAL_PREFIX = 'virtual:dictionary/'

function dictionaryPlugin(): Plugin {
  return {
    name: 'md-notepad-dictionaries',
    resolveId(id) {
      if (id.startsWith(VIRTUAL_PREFIX)) return `\0${id}`
      return null
    },
    async load(id) {
      if (!id.startsWith(`\0${VIRTUAL_PREFIX}`)) return null

      const language = id.slice(`\0${VIRTUAL_PREFIX}`.length)
      const packageName = BUNDLED_DICTIONARIES[language]
      if (!packageName) {
        throw new Error(`No bundled dictionary is configured for "${language}"`)
      }

      // `require.resolve` gives us the package entry point; the Hunspell files
      // live next to it. Resolving the package directory this way also works
      // with npm hoisting and pnpm's symlinked node_modules.
      const entry = require.resolve(packageName)
      const directory = dirname(entry)
      const [aff, dic] = await Promise.all([
        readFile(join(directory, 'index.aff'), 'utf8'),
        readFile(join(directory, 'index.dic'), 'utf8'),
      ])

      return `export default ${JSON.stringify({ aff, dic })}`
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    dictionaryPlugin(),
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
  ],
})
