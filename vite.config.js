import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PURCHASE_LOG_PATH = path.resolve(__dirname, 'api-purchase.log')
const API_PROXY_TARGET = process.env.VITE_API_PROXY_TARGET || 'http://api.localhost'

function shouldLogPurchasePath(url = '') {
  return /\/(api\/)?bookings\/(availability|create|my|confirm|delete)/.test(String(url))
}

function appendPurchaseLog(entry) {
  const line = `${JSON.stringify(entry)}\n`
  fs.appendFileSync(PURCHASE_LOG_PATH, line, 'utf8')
}

function attachPurchaseProxyLogger(proxy, proxyName) {
  proxy.on('proxyReq', (proxyReq, req) => {
    const requestUrl = String(req?.url || '')
    if (!shouldLogPurchasePath(requestUrl)) {
      return
    }

    const incomingAuth = req?.headers?.authorization
    if (incomingAuth) {
      proxyReq.setHeader('Authorization', incomingAuth)
    }

    appendPurchaseLog({
      at: new Date().toISOString(),
      proxy: proxyName,
      method: req?.method || 'GET',
      url: requestUrl,
      status: 'proxy_request',
      auth_present: Boolean(incomingAuth),
    })
  })

  proxy.on('proxyRes', (proxyRes, req) => {
    const requestUrl = String(req?.url || '')
    if (!shouldLogPurchasePath(requestUrl)) {
      return
    }

    const chunks = []
    proxyRes.on('data', (chunk) => {
      if (!chunk) return
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
    })

    proxyRes.on('end', () => {
      const responseBody = Buffer.concat(chunks).toString('utf8')
      appendPurchaseLog({
        at: new Date().toISOString(),
        proxy: proxyName,
        method: req?.method || 'GET',
        url: requestUrl,
        status: proxyRes?.statusCode || 0,
        response:
          responseBody.length > 20000
            ? `${responseBody.slice(0, 20000)}...<truncated>`
            : responseBody,
      })
    })
  })

  proxy.on('error', (error, req) => {
    const requestUrl = String(req?.url || '')
    if (!shouldLogPurchasePath(requestUrl)) {
      return
    }

    appendPurchaseLog({
      at: new Date().toISOString(),
      proxy: proxyName,
      method: req?.method || 'GET',
      url: requestUrl,
      status: 'proxy_error',
      error: error?.message || 'Unknown proxy error',
      code: error?.code || '',
      cause: error?.cause?.message || '',
      stack: error?.stack || '',
    })
  })
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: API_PROXY_TARGET,
        changeOrigin: true,
        secure: false,
        configure: (proxy) => {
          attachPurchaseProxyLogger(proxy, 'api')
        },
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
        target: API_PROXY_TARGET,
        changeOrigin: true,
        secure: false,
        configure: (proxy) => {
          attachPurchaseProxyLogger(proxy, 'bookings')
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