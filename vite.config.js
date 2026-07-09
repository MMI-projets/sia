import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { cwd } from 'node:process'

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, cwd(), '')
    const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://api.sia-exposition.fr'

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
                output: {
                    // Three.js et GSAP sont partagés entre le hero et le jeu.
                    // Sans chunk dédié, Rollup les dupliquerait ou les remonterait
                    // dans le chunk d'entrée.
                    manualChunks: {
                        three: ['three'],
                        gsap: ['gsap'],
                    },
                },
            },
        },
    }
})