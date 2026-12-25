import { defineConfig } from 'vite'

// Blank consumer: no aliases, no references to the source repository.
export default defineConfig({
  oxc: { jsx: { runtime: 'automatic', importSource: 'react' } },
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2022' },
})
