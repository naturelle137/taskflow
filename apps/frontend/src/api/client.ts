import axios, { type AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';
import type { ApiResponse, ApiErrorResponse } from '@taskflow/shared';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: AxiosError<ApiErrorResponse>) => {
        // Extract error message
        const message =
            error.response?.data?.error?.message ||
            error.message ||
            'An unexpected error occurred';

        // Create a more informative error
        const enhancedError = new Error(message) as Error & {
            code?: string;
            status?: number;
            details?: Array<{ field?: string; message: string }>;
        };

        enhancedError.code = error.response?.data?.error?.code || 'NETWORK_ERROR';
        enhancedError.status = error.response?.status;
        enhancedError.details = error.response?.data?.error?.details;

        return Promise.reject(enhancedError);
    }
);

/**
 * Generic GET request
 */
export async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(url, { params });
    return response.data.data;
}

/**
 * Generic POST request
 */
export async function post<T>(url: string, data?: unknown): Promise<T> {
    const response = await apiClient.post<ApiResponse<T>>(url, data);
    return response.data.data;
}

/**
 * Generic PATCH request
 */
export async function patch<T>(url: string, data?: unknown): Promise<T> {
    const response = await apiClient.patch<ApiResponse<T>>(url, data);
    return response.data.data;
}

/**
 * Generic DELETE request
 */
export async function del(url: string): Promise<void> {
    await apiClient.delete(url);
}

export { apiClient };
