import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import axios from 'axios'
import { getConfig } from './http.js'

// Orval will call this with the prepared Axios config.
export const client = async <T>(config: AxiosRequestConfig): Promise<T> => {
    const apiConfig = getConfig()
    
    // Ensure we have configuration
    if (!apiConfig) {
        throw new Error('API client not initialized. Call initApi() before making requests.')
    }
    
    // Create a fresh axios instance with the current config
    const httpInstance = axios.create({
        baseURL: apiConfig.baseURL,
        ...config
    })
    
    // Add auth interceptor if getToken is available
    if (apiConfig.getToken) {
        httpInstance.interceptors.request.use((requestConfig: any) => {
            const token = apiConfig.getToken?.()
            if (token) {
                requestConfig.headers = requestConfig.headers ?? {}
                requestConfig.headers.Authorization = `Bearer ${token}`
            }
            return requestConfig
        })
    }
    
    const res: AxiosResponse<T> = await httpInstance.request<T>(config)
    return res.data
}