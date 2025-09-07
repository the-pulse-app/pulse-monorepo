import axios, { AxiosRequestConfig } from 'axios'

export const http = axios.create()

export function initApi(options: {
    baseURL: string
    getToken?: () => string | null
}) {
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
}