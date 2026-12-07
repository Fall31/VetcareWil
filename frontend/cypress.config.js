import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'cypress'
import createBundler from '@bahmutov/cypress-esbuild-preprocessor'
import { addCucumberPreprocessorPlugin } from '@badeball/cypress-cucumber-preprocessor'
import { createEsbuildPlugin } from '@badeball/cypress-cucumber-preprocessor/esbuild'

const configDirectory = dirname(fileURLToPath(import.meta.url))

function readSupabaseUrlFromEnvFile(fileName) {
  try {
    const contents = readFileSync(resolve(configDirectory, fileName), 'utf8')
    const line = contents.split(/\r?\n/).find((item) => item.startsWith('VITE_SUPABASE_URL='))
    return line?.slice('VITE_SUPABASE_URL='.length).trim().replace(/^["']|["']$/g, '') || ''
  } catch (error) {
    if (error.code === 'ENOENT') return ''
    throw error
  }
}

const supabaseUrl = process.env.VITE_SUPABASE_URL
  || readSupabaseUrlFromEnvFile('.env.local')
  || readSupabaseUrlFromEnvFile('.env')

if (!supabaseUrl) {
  throw new Error('Set VITE_SUPABASE_URL in the environment or frontend .env file before running Cypress.')
}

const supabaseHost = new URL(supabaseUrl).hostname
const supabaseProjectRef = supabaseHost.split('.')[0]

export default defineConfig({
  expose: {
    supabaseStorageKey: `sb-${supabaseProjectRef}-auth-token`,
    supabaseHost,
  },
  e2e: {
    baseUrl: 'http://127.0.0.1:5174',
    specPattern: 'cypress/e2e/vetcare.feature',
    supportFile: false,
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config)
      on('file:preprocessor', createBundler({
        plugins: [createEsbuildPlugin(config)],
      }))
      return config
    },
  },
  video: false,
})
