import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import { http } from './http.js'

// Orval will call this with the prepared Axios config.
export const client = async <T>(config: AxiosRequestConfig): Promise<T> => {
    const res: AxiosResponse<T> = await http.request<T>(config)
    return res.data
}