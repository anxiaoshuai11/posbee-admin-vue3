import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { codeInspectorPlugin } from 'code-inspector-plugin'
import path from 'path'

export default defineConfig({
  plugins: [
    codeInspectorPlugin({
      bundler: 'vite'
    }),

    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => (
            tag.startsWith('u-') ||
            tag.startsWith('u--') ||
            ['scroll-view', 'picker-view', 'picker-view-column'].includes(tag)
          )
        }
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/assets/style/common.scss" as *;`
      }
    }
  },
  server: {
    port: 3000,
    host: true
  }
})
