import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "https://api.sia-exposition.fr",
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
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
      },
    },
  },
}) 