import axios, { AxiosRequestConfig } from 'axios'

// Store global config that can be accessed from anywhere
let globalConfig: { baseURL: string; getToken?: () => string | null } | null = null

export const http = axios.create()

export function initApi(options: {
    baseURL: string
    getToken?: () => string | null
}) {
    globalConfig = options
    http.defaults.baseURL = options.baseURL

    // idempotent interceptor init
    const key = 'pulse-auth-interceptor'
    if (!http.defaults.headers[key]) {
        http.interceptors.request.use((config: any) => {
            const token = options.getToken?.()
            if (token) {
                config.headers = config.headers ?? {}
                config.headers.Authorization = `Bearer ${token}`
            }
            return config
        })
        http.defaults.headers[key] = true
    }
    
    // Force update all existing instances that might exist
    if (typeof window !== 'undefined') {
        (window as any).__PULSE_API_CONFIG__ = options
    }
}

// Get current config, trying multiple sources
export function getConfig() {
    if (globalConfig) return globalConfig
    if (typeof window !== 'undefined' && (window as any).__PULSE_API_CONFIG__) {
        return (window as any).__PULSE_API_CONFIG__
    }
    return null
}