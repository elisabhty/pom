import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }
export default defineConfig({ base: './', define: { __VERSION__: JSON.stringify(version.replace(/\.0$/, '')) }, plugins: [react(), tailwindcss()], build: { target: 'es2022', chunkSizeWarningLimit: 900 } })
