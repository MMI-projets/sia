/* eslint-env node */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { cwd } from 'node:process'

export default defineConfig(({ mode }) => {
    // Charge les variables d'environnement (ex: VITE_API_PROXY_TARGET)
    const env = loadEnv(mode, cwd(), '')
    const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://api.localhost'

            const forwardAuthHeaders = (proxy) => {
        proxy.on('proxyReq', (proxyReq, req) => {
            const authorization = req.headers['authorization']

            if (authorization) {
                proxyReq.setHeader('Authorization', authorization)
            }
        })
    }

    return {
        plugins: [react()],
        server: {
            proxy: {
                "/api": {
                    target: apiProxyTarget,
                    changeOrigin: true,
                    secure: false,
                    configure: forwardAuthHeaders,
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
                    configure: forwardAuthHeaders,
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