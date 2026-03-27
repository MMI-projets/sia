import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
    // Charge les variables d'environnement (ex: VITE_API_PROXY_TARGET)
    const env = loadEnv(mode, process.cwd(), '')
    const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://api.localhost'

    return {
        plugins: [react()],
        server: {
            proxy: {
                "/api": {
                    target: apiProxyTarget,
                    changeOrigin: true,
                    secure: false,
                    rewrite: (path) => {
                        if (path === "/api/auth/login") return "/api/login"
                        if (path === "/api/signup") return "/api/register"
                        if (path === "/api/auth/register") return "/api/register"
                        if (path === "/api/auth/forgot-password") return "/api/forgot-password"
                        if (path === "/api/auth/logout") return "/api/logout"
                        return path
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