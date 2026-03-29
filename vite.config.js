import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, new URL('.', import.meta.url).pathname, '')
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://api.sia-exposition.fr'

  return {
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: apiProxyTarget,
        changeOrigin: true,
        secure: false,
        rewrite: (path) => {
          if (path === "/api/auth/login") {
            return "/api/login";
          }
          if (path === "/api/signup") {
            return "/api/register";
          }
          if (path === "/api/auth/register") {
            return "/api/register";
          }
          if (path === "/api/auth/forgot-password") {
            return "/api/forgot-password";
          }
          return path;
        },
      },
      "/bookings": {
        target: apiProxyTarget,
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
      },
    },
  },
}
})