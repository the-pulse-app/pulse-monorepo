import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    'index': 'src/index.ts',
    'react': 'src/react/index.ts'
  },
  format: ['esm'],
  dts: {
    compilerOptions: {
      moduleResolution: 'bundler',
      module: 'ESNext'
    }
  },
  clean: true,
  sourcemap: true,
  target: 'es2022',
  outDir: 'dist',
  splitting: false,
  minify: false,
  external: ['@tanstack/react-query']
})