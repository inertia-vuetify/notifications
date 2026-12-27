import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    vue(),
    dts({
      include: ['src/**/*.ts', 'src/**/*.vue'],
      bundleTypes: true,
      beforeWriteFile: (filePath, content) => ({
        filePath,
        content: content.replace(/\r\n/g, '\n'),
      }),
    }),
  ],
  build: {
    lib: {
      entry: {
        index: 'src/index.ts',
        lang: 'src/lang.ts',
      },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
    },
    rolldownOptions: {
      external: [/^vue$/, /^vuetify(\/.*)?$/, /^@inertiajs\/vue3$/, /^@inertiaui\/notifications-vue$/],
      // Declaration bundling is expected to dominate build time
      checks: { bundlerTimings: false },
    },
  },
})
