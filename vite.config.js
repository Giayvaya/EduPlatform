import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site in a folder. Vercel and this computer do not.
  base: process.env.GITHUB_ACTIONS ? '/EduPlatform/' : '/',
  plugins: [react()],
  // Many learners have an older phone. Safari 15.4 is iOS 15, the last one for the iPhone 7.
  build: { target: ['chrome105', 'safari15.4', 'firefox121'] },
  // During development the API runs separately: npm run api
  // The address must stay the same, because the API refuses requests from other sites.
  // 127.0.0.1 is the address in the admin link. "localhost" can mean only ::1 on Windows.
  server: { host: '127.0.0.1', proxy: { '/api': { target: 'http://127.0.0.1:5210', changeOrigin: false } } },
})
