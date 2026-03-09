import { defineConfig } from 'vite'
import { resolve } from 'path'
import vue from '@vitejs/plugin-vue'
import dts from 'unplugin-dts/vite'

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: resolve(__dirname, 'tsconfig-build.json'),
      processor: 'vue',
    }),
  ],
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: 'src/setupTests.ts',
    include: ['src/**/*.{test,spec}.ts'],
  },
  resolve: {
    alias: {
      '~': resolve(__dirname, 'src'),
    },
  },
  build: {
    lib: {
      entry: {
        'index': resolve(__dirname, 'src/index.ts'),
        'components/Button': resolve(__dirname, 'src/components/Button/Button.vue'),
        'components/Header': resolve(__dirname, 'src/components/Header/Header.vue'),
        'components/Page': resolve(__dirname, 'src/components/Page/Page.vue'),
      },
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      external: ['vue', 'vue/jsx-runtime'],
    },
  },
})
