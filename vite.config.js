import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

const isDev = process.env.NODE_ENV !== 'production'

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: isDev
            ? {
                "/api": {
                    target: "http://api.localhost",
                    changeOrigin: true,
                    secure: false,
                    headers: {
                        'host': 'api.localhost',
                    },
                    configure: (proxy) => {
                        proxy.on('proxyReq', (proxyReq, req) => {
                            // Forward le header Authorization s'il est présent
                            const auth = req.headers['authorization'];
                            if (auth) {
                                proxyReq.setHeader('Authorization', auth);
                            }
                            console.log('Proxying:', req.method, req.url, '->', proxyReq.path);
                            console.log('Auth header:', auth ?? 'ABSENT');
                        });
                        proxy.on('error', (err) => console.error('Proxy error:', err));
                    },
                    rewrite: (path) => {
                        if (path === "/api/auth/login") return "/api/login"
                        if (path === "/api/signup") return "/api/register"
                        if (path === "/api/auth/register") return "/api/register"
                        if (path === "/api/auth/forgot-password") return "/api/forgot-password"
                        if (path === "/api/auth/logout") return "/api/logout"
                        return path
                    },
                },
            }
            : undefined,
    },
    build: {
        rollupOptions: {
            input: {
                main: 'index.html',
            },
        },
    },
})