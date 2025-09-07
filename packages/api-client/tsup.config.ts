import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    'generated/base': 'src/generated/base/pulseAPI.ts',
    'generated/react': 'src/generated/react/pulseAPI.ts'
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
  minify: false
})